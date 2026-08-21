import React, { useState, useEffect, useRef } from 'react';
import { X, Gift, Sparkles, Clock, ArrowDownCircle, ShieldCheck, Trophy, Play, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { sound } from '../utils/audio';

interface FallingPacket {
  id: number;
  x: number; // percentage across screen 5% to 90%
  speed: number; // duration in seconds
  delay: number; // delay in seconds
  size: number; // scale 0.8 to 1.3
  rotation: number;
  isClicked: boolean;
}

export const RedEnvelopeRainModal: React.FC = () => {
  const { 
    isRedEnvelopeOpen, 
    setIsRedEnvelopeOpen, 
    user, 
    claimRedEnvelopeReward, 
    setIsDepositOpen 
  } = useApp();

  const [phase, setPhase] = useState<'intro' | 'ready' | 'raining' | 'result'>('intro');
  const [countdown, setCountdown] = useState<number>(3);
  const [gameTimer, setGameTimer] = useState<number>(5.0);
  const [caughtCount, setCaughtCount] = useState<number>(0);
  const [rewardAmount, setRewardAmount] = useState<number>(0);
  const [fallingPackets, setFallingPackets] = useState<FallingPacket[]>([]);
  const [cooldownRemaining, setCooldownRemaining] = useState<number>(0);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const COOLDOWN_MS = 2 * 60 * 60 * 1000; // 2 hours in ms
  const MIN_DEPOSIT_REQUIRED = 500; // 500 BDT deposit required

  // Check deposit requirement and 2-hour cooldown
  const totalDeposited = user.totalDeposited || 0;
  const isDepositEligible = totalDeposited >= MIN_DEPOSIT_REQUIRED;

  // Calculate cooldown remaining on mount or when modal opens
  useEffect(() => {
    if (!isRedEnvelopeOpen) {
      setPhase('intro');
      setCountdown(3);
      setGameTimer(5.0);
      setCaughtCount(0);
      setRewardAmount(0);
      return;
    }

    const checkCooldown = () => {
      if (user.lastRedEnvelopeClaimTime) {
        const timePassed = Date.now() - user.lastRedEnvelopeClaimTime;
        if (timePassed < COOLDOWN_MS) {
          setCooldownRemaining(COOLDOWN_MS - timePassed);
        } else {
          setCooldownRemaining(0);
        }
      } else {
        setCooldownRemaining(0);
      }
    };

    checkCooldown();
    const interval = setInterval(checkCooldown, 1000);
    return () => clearInterval(interval);
  }, [isRedEnvelopeOpen, user.lastRedEnvelopeClaimTime]);

  // Format milliseconds to HH:MM:SS
  const formatTime = (ms: number) => {
    const totalSecs = Math.max(0, Math.floor(ms / 1000));
    const hours = Math.floor(totalSecs / 3600);
    const minutes = Math.floor((totalSecs % 3600) / 60);
    const seconds = totalSecs % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  // Start 3-2-1 Ready Countdown
  const handleStartGame = () => {
    sound.playClick();
    setPhase('ready');
    setCountdown(3);

    let count = 3;
    const readyInterval = setInterval(() => {
      count -= 1;
      sound.playClick();
      if (count > 0) {
        setCountdown(count);
      } else {
        clearInterval(readyInterval);
        startRainingPhase();
      }
    }, 1000);
  };

  // Start 5-second Raining Phase
  const startRainingPhase = () => {
    setPhase('raining');
    setGameTimer(5.0);
    setCaughtCount(0);

    // Generate 35 falling red packets with random trajectories
    const packets: FallingPacket[] = Array.from({ length: 35 }).map((_, idx) => ({
      id: idx,
      x: Math.floor(Math.random() * 85) + 5,
      speed: 2.2 + Math.random() * 1.8,
      delay: Math.random() * 3.2,
      size: 0.85 + Math.random() * 0.4,
      rotation: Math.floor(Math.random() * 40) - 20,
      isClicked: false
    }));
    setFallingPackets(packets);

    sound.playCoin();

    // 5 seconds countdown
    const startTime = Date.now();
    const duration = 5000;

    const gameInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, (duration - elapsed) / 1000);
      setGameTimer(parseFloat(remaining.toFixed(1)));

      if (elapsed >= duration) {
        clearInterval(gameInterval);
        finishRain();
      }
    }, 100);

    timerRef.current = gameInterval;
  };

  // Click a falling packet
  const handleCatchPacket = (id: number) => {
    sound.playClick();
    setCaughtCount(prev => prev + 1);
    setFallingPackets(prev => 
      prev.map(p => p.id === id ? { ...p, isClicked: true } : p)
    );
  };

  // Finish game and calculate random reward between 0.10 and 0.50 Taka
  const finishRain = async () => {
    if (timerRef.current) clearInterval(timerRef.current);
    
    // Calculate random amount between ৳0.10 and ৳0.50 (e.g. 0.15, 0.38, 0.50)
    const rawRandom = 0.10 + Math.random() * 0.40;
    const finalAmount = parseFloat(rawRandom.toFixed(2));
    
    setRewardAmount(finalAmount);
    setPhase('result');
    sound.playBigWin();

    // Claim reward in AppContext & save to Firebase
    await claimRedEnvelopeReward(finalAmount);
  };

  if (!isRedEnvelopeOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/90 backdrop-blur-md animate-fade-in select-none">
      <div className="relative bg-gradient-to-b from-[#1A0A0C] via-[#0C1913] to-[#07110D] border-2 border-[#FF3B30] rounded-3xl max-w-lg w-full shadow-[0_0_50px_rgba(255,59,48,0.4)] overflow-hidden text-[#F5F7F6]">
        
        {/* Top Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-[#200A0D] border-b border-red-900/50">
          <div className="flex items-center gap-2">
            <span className="text-2xl animate-bounce">🧧</span>
            <div>
              <h2 className="text-base sm:text-lg font-black text-[#FFC857] flex items-center gap-1.5">
                <span>লাকি লাল খাম বৃষ্টি</span>
                <span className="text-xs bg-red-600/30 text-red-400 border border-red-500/40 px-1.5 py-0.2 rounded uppercase font-bold">
                  2 Hr Bonus
                </span>
              </h2>
              <p className="text-[11px] text-slate-300">প্রতি ২ ঘণ্টা পর পর ০.১০ - ০.৫০ টাকা ক্যাশ প্রাইজ</p>
            </div>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              setIsRedEnvelopeOpen(false);
            }}
            className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-red-950 transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Main Content Body */}
        <div className="p-5 sm:p-6 text-center">

          {/* Condition 1: Must deposit at least ৳500 */}
          {!isDepositEligible ? (
            <div className="space-y-4 py-2">
              <div className="w-16 h-16 mx-auto rounded-full bg-red-500/20 border-2 border-red-500 flex items-center justify-center text-3xl shadow-[0_0_20px_rgba(255,59,48,0.3)]">
                ⚠️
              </div>

              <div>
                <h3 className="text-lg font-black text-red-400 mb-1">
                  সর্বনিম্ন ৫০০ টাকা ডিপোজিট আবশ্যক
                </h3>
                <p className="text-xs text-slate-300 max-w-sm mx-auto leading-relaxed">
                  লাল খাম বৃষ্টি বোনাস আনলক করার জন্য আপনার একাউন্টে অন্তত <strong className="text-[#FFC857]">৳৫০০ ডিপোজিট</strong> সম্পন্ন থাকতে হবে।
                </p>
              </div>

              <div className="bg-[#10221A] p-3.5 rounded-2xl border border-emerald-900 text-xs space-y-1.5">
                <div className="flex justify-between text-slate-400">
                  <span>আপনার মোট ডিপোজিট:</span>
                  <span className="font-mono font-bold text-red-400">৳ {totalDeposited.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>প্রয়োজনীয় ডিপোজিট:</span>
                  <span className="font-mono font-bold text-emerald-400">৳ 500.00</span>
                </div>
                <div className="w-full bg-emerald-950 h-2 rounded-full overflow-hidden mt-2">
                  <div 
                    className="bg-[#00E676] h-full"
                    style={{ width: `${Math.min(100, (totalDeposited / 500) * 100)}%` }}
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => {
                    sound.playClick();
                    setIsRedEnvelopeOpen(false);
                    setIsDepositOpen(true);
                  }}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#00E676] to-emerald-600 text-black font-black text-sm flex items-center justify-center gap-2 shadow-xl shadow-emerald-500/30 hover:scale-[1.02] active:scale-95 transition-all cursor-pointer"
                >
                  <ArrowDownCircle size={18} />
                  <span>এখনই ৳৫০০ ডিপোজিট করুন (Deposit ৳500)</span>
                </button>
              </div>
            </div>
          ) : cooldownRemaining > 0 && phase === 'intro' ? (
            /* Condition 2: 2-Hour Cooldown Timer */
            <div className="space-y-4 py-3">
              <div className="w-16 h-16 mx-auto rounded-full bg-amber-500/20 border-2 border-amber-500 flex items-center justify-center text-[#FFC857] shadow-[0_0_20px_rgba(255,200,87,0.3)]">
                <Clock size={32} className="animate-pulse" />
              </div>

              <div>
                <h3 className="text-lg font-black text-[#FFC857] mb-1">
                  পরবর্তী লাল খাম বৃষ্টির কাউন্টডাউন
                </h3>
                <p className="text-xs text-slate-300 max-w-sm mx-auto leading-relaxed">
                  আপনি ইতিমধ্যে এই সেশনের লাল খাম রিওয়ার্ড সংগ্রহ করেছেন। প্রতি ২ ঘণ্টা পর পর নতুন খাম বৃষ্টি সক্রিয় হয়।
                </p>
              </div>

              {/* Big Digital Countdown */}
              <div className="bg-[#10221A] p-4 rounded-2xl border-2 border-amber-500/40">
                <span className="text-xs text-slate-400 block mb-1">বাকি সময়:</span>
                <div className="text-3xl sm:text-4xl font-mono font-black text-[#FFC857] tracking-wider">
                  {formatTime(cooldownRemaining)}
                </div>
              </div>

              <div className="text-[11px] text-emerald-400 flex items-center justify-center gap-1">
                <ShieldCheck size={14} />
                <span>আপনার VIP স্ট্যাটাস সক্রিয় • পরবর্তী বৃষ্টিতে প্রস্তুত থাকুন</span>
              </div>

              <button
                onClick={() => setIsRedEnvelopeOpen(false)}
                className="w-full py-3 rounded-xl bg-[#10221A] text-slate-300 hover:text-white border border-emerald-900 font-bold text-xs cursor-pointer"
              >
                লবিতে ফিরে যান (Close)
              </button>
            </div>
          ) : phase === 'intro' ? (
            /* Intro / Ready to Play Phase */
            <div className="space-y-4 py-2">
              <div className="relative w-24 h-24 mx-auto flex items-center justify-center">
                <div className="absolute inset-0 bg-red-600/30 rounded-full blur-xl animate-pulse"></div>
                <div className="relative text-6xl animate-bounce">🧧</div>
              </div>

              <div>
                <h3 className="text-xl font-black text-white mb-1">
                  খাম বৃষ্টির জন্য প্রস্তুত?
                </h3>
                <p className="text-xs text-slate-300 max-w-sm mx-auto leading-relaxed">
                  স্টার্ট বাটনে চাপ দিলে আকাশ থেকে <strong className="text-red-400">৫ সেকেন্ড</strong> ধরে অনেকগুলো লাল খাম পড়তে থাকবে। খামগুলোতে স্পর্শ করে জিতে নিন <strong className="text-[#FFC857]">০.১০ থেকে ০.৫০ টাকা</strong> ক্যাশ প্রাইজ!
                </p>
              </div>

              <div className="bg-[#10221A] p-3 rounded-xl border border-emerald-900/80 text-xs flex items-center justify-around text-slate-300">
                <div>
                  <span className="text-slate-400 block text-[10px]">বৃষ্টির সময়</span>
                  <strong className="text-emerald-400 font-mono text-sm">৫ সেকেন্ড</strong>
                </div>
                <div className="w-px h-6 bg-emerald-900"></div>
                <div>
                  <span className="text-slate-400 block text-[10px]">পুরস্কার পরিসীমা</span>
                  <strong className="text-[#FFC857] font-mono text-sm">৳০.১০ - ৳০.৫০</strong>
                </div>
                <div className="w-px h-6 bg-emerald-900"></div>
                <div>
                  <span className="text-slate-400 block text-[10px]">পুনরাবৃত্তি</span>
                  <strong className="text-amber-400 font-mono text-sm">২ ঘণ্টা পর</strong>
                </div>
              </div>

              <button
                onClick={handleStartGame}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-red-600 via-amber-500 to-red-600 text-black font-black text-base flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(255,200,87,0.5)] hover:scale-[1.03] active:scale-95 transition-all cursor-pointer uppercase tracking-wider"
              >
                <Play size={20} className="fill-black" />
                <span>খাম বৃষ্টি শুরু করুন (Start Rain)</span>
              </button>
            </div>
          ) : phase === 'ready' ? (
            /* 3-2-1 Countdown Ready Phase */
            <div className="py-12 space-y-4">
              <div className="text-xs font-bold text-amber-400 uppercase tracking-widest animate-pulse">
                প্রস্তুত হন... (Get Ready!)
              </div>
              <div className="text-7xl font-black font-mono text-[#FFC857] animate-ping scale-125">
                {countdown}
              </div>
              <p className="text-xs text-slate-400">স্ক্রিনের খামগুলোতে দ্রুত ক্লিক করুন!</p>
            </div>
          ) : phase === 'raining' ? (
            /* 5-Second Active Rain Game Phase */
            <div className="relative h-96 w-full overflow-hidden rounded-2xl bg-gradient-to-b from-[#2A080C] via-[#10221A] to-[#07110D] border border-red-500/50">
              {/* Rain Timer & Score Header */}
              <div className="absolute top-2 left-0 right-0 z-20 flex items-center justify-between px-4">
                <div className="bg-black/70 px-3 py-1 rounded-xl border border-red-500 text-xs font-mono font-black text-[#FFC857]">
                  ⏱️ বাকি সময়: <span className="text-white text-sm">{gameTimer.toFixed(1)}s</span>
                </div>
                <div className="bg-black/70 px-3 py-1 rounded-xl border border-emerald-500 text-xs font-mono font-black text-[#00E676]">
                  🧧 সংগৃহীত: <span className="text-white text-sm">{caughtCount}</span>
                </div>
              </div>

              {/* Falling Packets Container */}
              {fallingPackets.map(packet => (
                <button
                  key={packet.id}
                  onClick={() => !packet.isClicked && handleCatchPacket(packet.id)}
                  style={{
                    left: `${packet.x}%`,
                    top: '-60px',
                    animation: `fallDown ${packet.speed}s linear ${packet.delay}s infinite`,
                    transform: `scale(${packet.size}) rotate(${packet.rotation}deg)`,
                  }}
                  className={`absolute z-10 p-1.5 cursor-pointer transition-transform active:scale-150 ${
                    packet.isClicked ? 'opacity-0 scale-150 pointer-events-none' : 'opacity-100 hover:scale-125'
                  }`}
                >
                  <div className="flex flex-col items-center drop-shadow-[0_4px_10px_rgba(255,59,48,0.8)]">
                    <span className="text-3xl select-none">🧧</span>
                    <span className="text-[9px] font-black text-[#FFC857] bg-red-900/80 px-1 rounded-sm border border-amber-500/40">
                      ট্যাপ
                    </span>
                  </div>
                </button>
              ))}

              {/* Catch Tap Ripple Instruction */}
              <div className="absolute bottom-2 left-0 right-0 text-center text-[11px] text-amber-300 font-bold bg-black/60 py-1">
                👆 দ্রুত খামগুলোতে চাপ দিন! (Tap the falling envelopes!)
              </div>
            </div>
          ) : (
            /* Result & Prize Phase */
            <div className="space-y-4 py-2 animate-scale-up">
              <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
                <div className="absolute inset-0 bg-[#00E676]/30 rounded-full blur-xl animate-pulse"></div>
                <Trophy size={48} className="text-[#FFC857] animate-bounce" />
              </div>

              <div>
                <span className="text-xs uppercase tracking-widest text-[#00E676] font-bold">
                  🎉 অভিনন্দন! ক্যাশ রিওয়ার্ড প্রাপ্ত হয়েছে
                </span>
                <div className="text-4xl sm:text-5xl font-black font-mono text-[#FFC857] my-2 drop-shadow-[0_0_15px_rgba(255,200,87,0.6)]">
                  ৳ {rewardAmount.toFixed(2)}
                </div>
                <p className="text-xs text-slate-300">
                  {caughtCount > 0 ? `আপনি ${caughtCount}টি খাম ধরেছেন!` : 'বৃষ্টি সম্পূর্ণ হয়েছে!'} এই টাকা আপনার মূল একাউন্টে জমা হয়েছে।
                </p>
              </div>

              <div className="bg-[#10221A] p-3.5 rounded-2xl border border-emerald-500/40 text-xs text-left space-y-1">
                <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                  <CheckCircle2 size={15} />
                  <span>ফায়ারবেস ক্লাউড লেজারে সংরক্ষিত হয়েছে</span>
                </div>
                <div className="text-slate-400 text-[11px]">
                  বর্তমান মোট একাউন্ট ব্যালেন্স: <strong className="text-white font-mono">৳ {user.balance.toFixed(2)}</strong>
                </div>
                <div className="text-slate-400 text-[11px]">
                  পরবর্তী লাল খাম বৃষ্টি: <strong className="text-[#FFC857]">২ ঘণ্টা পর</strong>
                </div>
              </div>

              <button
                onClick={() => {
                  sound.playClick();
                  setIsRedEnvelopeOpen(false);
                }}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#00E676] to-emerald-600 text-black font-black text-sm shadow-xl shadow-emerald-500/30 hover:scale-[1.02] active:scale-95 transition-all cursor-pointer"
              >
                পুরস্কার গ্রহণ ও লবিতে ফিরুন (Claim & Close)
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Global CSS for Falling Animation */}
      <style>{`
        @keyframes fallDown {
          0% {
            top: -60px;
            opacity: 0.9;
          }
          100% {
            top: 105%;
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
};
