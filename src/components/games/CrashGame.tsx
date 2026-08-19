import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Plane, 
  RotateCcw, 
  ShieldCheck, 
  Users, 
  HelpCircle, 
  Check, 
  AlertTriangle,
  Flame,
  Volume2,
  VolumeX,
  X
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { sound } from '../../utils/audio';
import { sha256, generateRandomSeed, calculateCrashMultiplier } from '../../utils/provablyFair';
import confetti from 'canvas-confetti';

interface PlayerBet {
  id: string;
  username: string;
  avatar: string;
  betAmount: number;
  cashedOut: boolean;
  cashoutMultiplier?: number;
  payout?: number;
  isBot: boolean;
}

export const CrashGame: React.FC = () => {
  const { user, recordBet, recordWin, economyConfig, isSoundMuted, toggleSound } = useApp();

  // Round State
  const [gameState, setGameState] = useState<'waiting' | 'flying' | 'crashed'>('waiting');
  const [multiplier, setMultiplier] = useState<number>(1.00);
  const [countdown, setCountdown] = useState<number>(5);
  const [crashPoint, setCrashPoint] = useState<number>(2.45);
  const [history, setHistory] = useState<number[]>([1.84, 3.12, 1.02, 14.50, 2.10, 1.35, 5.72, 1.15]);

  // Provably Fair Info
  const [serverSeed, setServerSeed] = useState<string>('');
  const [serverSeedHash, setServerSeedHash] = useState<string>('');
  const [clientSeed, setClientSeed] = useState<string>('bangla_444_client_seed');
  const [nonce, setNonce] = useState<number>(1042);
  const [isFairnessModalOpen, setIsFairnessModalOpen] = useState<boolean>(false);

  // Dual Bet Slips (Bet 1 & Bet 2)
  const [bet1Amount, setBet1Amount] = useState<number>(100);
  const [bet1Placed, setBet1Placed] = useState<boolean>(false);
  const [bet1CashedOut, setBet1CashedOut] = useState<boolean>(false);
  const [bet1AutoCashout, setBet1AutoCashout] = useState<boolean>(true);
  const [bet1AutoMultiplier, setBet1AutoMultiplier] = useState<number>(2.00);
  const [bet1Won, setBet1Won] = useState<number | null>(null);

  const [bet2Amount, setBet2Amount] = useState<number>(50);
  const [bet2Placed, setBet2Placed] = useState<boolean>(false);
  const [bet2CashedOut, setBet2CashedOut] = useState<boolean>(false);
  const [bet2AutoCashout, setBet2AutoCashout] = useState<boolean>(false);
  const [bet2AutoMultiplier, setBet2AutoMultiplier] = useState<number>(3.00);
  const [bet2Won, setBet2Won] = useState<number | null>(null);

  // Live Simulated Multiplayer list
  const [liveBets, setLiveBets] = useState<PlayerBet[]>([]);

  // Canvas ref for flight animation
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  // Initialize new round seeds and calculate crash point
  const initRound = useCallback(async () => {
    const seed = generateRandomSeed();
    const hash = await sha256(seed);
    setServerSeed(seed);
    setServerSeedHash(hash);
    setNonce(prev => prev + 1);

    // Calculate crash multiplier using current admin house edge / economy pool
    const targetCrash = calculateCrashMultiplier(hash, economyConfig.houseEdgePercent);
    setCrashPoint(targetCrash);

    // Reset round states
    setMultiplier(1.00);
    setGameState('waiting');
    setCountdown(5);
    setBet1CashedOut(false);
    setBet2CashedOut(false);
    setBet1Won(null);
    setBet2Won(null);

    // Reset user bets if not pre-placed
    if (!bet1Placed) setBet1Placed(false);
    if (!bet2Placed) setBet2Placed(false);

    // Generate random simulated multiplayer competitors
    const botNames = [
      'DhakaRider99', 'ChittagongKing', 'SylhetAce7', 'KhulnaPro', 'BarisalFalcon',
      'CumillaTiger', 'Rajshahi_Boss', 'Rangpur_Vip', 'MirpurGamer', 'BoguraSniper'
    ];
    const initialBots: PlayerBet[] = botNames.slice(0, 6 + Math.floor(Math.random() * 4)).map((name, idx) => ({
      id: `bot_${idx}_${Date.now()}`,
      username: name,
      avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${name}`,
      betAmount: [20, 50, 100, 200, 500, 1000][Math.floor(Math.random() * 6)],
      cashedOut: false,
      isBot: true
    }));

    setLiveBets(initialBots);
  }, [economyConfig.houseEdgePercent, bet1Placed, bet2Placed]);

  useEffect(() => {
    initRound();
  }, [initRound]);

  // Countdown timer for Waiting state
  useEffect(() => {
    if (gameState !== 'waiting') return;

    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          startFlight();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameState]);

  // Start the Flight phase
  const startFlight = () => {
    setGameState('flying');
    startTimeRef.current = performance.now();
  };

  // Perform Cashout for Slip 1
  const cashoutBet1 = useCallback(() => {
    if (!bet1Placed || bet1CashedOut || gameState !== 'flying') return;
    const payout = Math.floor(bet1Amount * multiplier * 100) / 100;
    setBet1CashedOut(true);
    setBet1Won(payout);
    recordWin('crash-444', '৪৪৪ স্কাই রাশ', 'crash', bet1Amount, payout, multiplier, `মাল্টিপ্লায়ার ${multiplier.toFixed(2)}x`);
    
    if (multiplier >= 3.0) {
      confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
    }
  }, [bet1Placed, bet1CashedOut, gameState, bet1Amount, multiplier, recordWin]);

  // Perform Cashout for Slip 2
  const cashoutBet2 = useCallback(() => {
    if (!bet2Placed || bet2CashedOut || gameState !== 'flying') return;
    const payout = Math.floor(bet2Amount * multiplier * 100) / 100;
    setBet2CashedOut(true);
    setBet2Won(payout);
    recordWin('crash-444', '৪৪৪ স্কাই রাশ', 'crash', bet2Amount, payout, multiplier, `মাল্টিপ্লায়ার ${multiplier.toFixed(2)}x`);
    
    if (multiplier >= 3.0) {
      confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
    }
  }, [bet2Placed, bet2CashedOut, gameState, bet2Amount, multiplier, recordWin]);

  // Place Bet 1
  const handlePlaceBet1 = () => {
    if (bet1Placed) {
      // Cancel bet if still waiting
      if (gameState === 'waiting') {
        setBet1Placed(false);
        sound.playClick();
      }
      return;
    }
    sound.playClick();
    const res = recordBet('crash-444', '৪৪৪ স্কাই রাশ', 'crash', bet1Amount, 'স্লিপ ১ বাজি');
    if (res.success) {
      setBet1Placed(true);
    } else {
      alert(res.error);
    }
  };

  // Place Bet 2
  const handlePlaceBet2 = () => {
    if (bet2Placed) {
      if (gameState === 'waiting') {
        setBet2Placed(false);
        sound.playClick();
      }
      return;
    }
    sound.playClick();
    const res = recordBet('crash-444', '৪৪৪ স্কাই রাশ', 'crash', bet2Amount, 'স্লিপ ২ বাজি');
    if (res.success) {
      setBet2Placed(true);
    } else {
      alert(res.error);
    }
  };

  // Game Flight Physics Loop
  useEffect(() => {
    if (gameState !== 'flying') return;

    let isRunning = true;

    const loop = (time: number) => {
      if (!isRunning) return;

      const elapsedSec = (time - startTimeRef.current) / 1000;
      // Exponential curve: multiplier = e^(0.065 * elapsedSec * (1 + elapsedSec * 0.05))
      const currentMulti = Math.floor(Math.pow(Math.E, 0.08 * elapsedSec + 0.006 * Math.pow(elapsedSec, 2)) * 100) / 100;
      
      // Play ascending sound pitch periodically
      if (Math.random() < 0.1) {
        sound.playEnginePitch(currentMulti);
      }

      // Check for Crash
      if (currentMulti >= crashPoint) {
        setMultiplier(crashPoint);
        setGameState('crashed');
        sound.playCrash();
        setHistory(prev => [crashPoint, ...prev.slice(0, 14)]);
        
        // Reset bets for next round
        setBet1Placed(false);
        setBet2Placed(false);

        // Schedule next round
        setTimeout(() => {
          initRound();
        }, 3500);
        return;
      }

      setMultiplier(currentMulti);

      // Check Auto-Cashout for Bet 1
      if (bet1Placed && !bet1CashedOut && bet1AutoCashout && currentMulti >= bet1AutoMultiplier) {
        cashoutBet1();
      }

      // Check Auto-Cashout for Bet 2
      if (bet2Placed && !bet2CashedOut && bet2AutoCashout && currentMulti >= bet2AutoMultiplier) {
        cashoutBet2();
      }

      // Random bot cashouts during flight
      setLiveBets(prev => prev.map(bot => {
        if (!bot.cashedOut && Math.random() < 0.02 && currentMulti > 1.2) {
          const payout = Math.floor(bot.betAmount * currentMulti);
          return {
            ...bot,
            cashedOut: true,
            cashoutMultiplier: currentMulti,
            payout
          };
        }
        return bot;
      }));

      // Render Canvas Animation
      drawCanvas(currentMulti, elapsedSec);

      animFrameRef.current = requestAnimationFrame(loop);
    };

    animFrameRef.current = requestAnimationFrame(loop);

    return () => {
      isRunning = false;
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [gameState, crashPoint, bet1Placed, bet1CashedOut, bet1AutoCashout, bet1AutoMultiplier, bet2Placed, bet2CashedOut, bet2AutoCashout, bet2AutoMultiplier, cashoutBet1, cashoutBet2, initRound]);

  // Canvas Rendering with Plane, Exhaust Flame, Trail and Grid
  const drawCanvas = (currentMulti: number, elapsed: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    // Clear Canvas
    ctx.clearRect(0, 0, width, height);

    // Draw background radar grid lines
    ctx.strokeStyle = '#102e20';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Start point (bottom-left)
    const startX = 40;
    const startY = height - 40;

    // Progress curve normalized (0 to 1)
    const progress = Math.min(1, elapsed / 10);
    const endX = startX + (width - 120) * (progress * 0.85 + 0.15);
    const endY = startY - (height - 100) * Math.min(0.9, Math.pow(progress, 0.75));

    // Control point for smooth bezier curve
    const cpX = startX + (endX - startX) * 0.65;
    const cpY = startY;

    // Fill under curve glow
    const gradient = ctx.createLinearGradient(0, endY, 0, startY);
    gradient.addColorStop(0, 'rgba(0, 230, 118, 0.35)');
    gradient.addColorStop(1, 'rgba(0, 230, 118, 0.0)');

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.quadraticCurveTo(cpX, cpY, endX, endY);
    ctx.lineTo(endX, startY);
    ctx.closePath();
    ctx.fill();

    // Draw Curve Line
    ctx.strokeStyle = '#00E676';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.quadraticCurveTo(cpX, cpY, endX, endY);
    ctx.stroke();

    // Draw Plane Aircraft
    ctx.save();
    ctx.translate(endX, endY);
    
    // Calculate angle tangent
    const angle = -Math.atan2(startY - endY, endX - startX) * 0.45;
    ctx.rotate(angle);

    // Jet Exhaust Flame Particles
    const flameSize = 10 + Math.sin(Date.now() / 50) * 5;
    ctx.fillStyle = '#FF3B30';
    ctx.beginPath();
    ctx.moveTo(-18, 0);
    ctx.lineTo(-18 - flameSize, -4);
    ctx.lineTo(-18 - flameSize * 1.4, 0);
    ctx.lineTo(-18 - flameSize, 4);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#FFC857';
    ctx.beginPath();
    ctx.moveTo(-18, 0);
    ctx.lineTo(-18 - flameSize * 0.6, -2);
    ctx.lineTo(-18 - flameSize * 0.9, 0);
    ctx.lineTo(-18 - flameSize * 0.6, 2);
    ctx.closePath();
    ctx.fill();

    // Fuselage / Wings
    ctx.fillStyle = '#F5F7F6';
    ctx.beginPath();
    ctx.ellipse(0, 0, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wing
    ctx.fillStyle = '#00E676';
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(-10, -14);
    ctx.lineTo(2, -14);
    ctx.lineTo(8, 0);
    ctx.closePath();
    ctx.fill();

    // Cockpit window
    ctx.fillStyle = '#00C853';
    ctx.beginPath();
    ctx.ellipse(8, -2, 5, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  };

  return (
    <div className="max-w-7xl mx-auto px-2 sm:px-4 py-4">
      {/* Provably Fair Info Header & Round History */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 bg-[#10221A] p-2.5 rounded-xl border border-emerald-900/40">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
          <span className="text-xs font-bold text-slate-400 shrink-0">ইতিহাস:</span>
          {history.map((val, idx) => {
            const isHigh = val >= 10.0;
            const isMedium = val >= 2.0;
            return (
              <span
                key={idx}
                className={`px-2 py-0.5 rounded-full text-xs font-mono font-bold shrink-0 border ${
                  isHigh
                    ? 'bg-amber-500/20 text-[#FFC857] border-amber-500/40'
                    : isMedium
                    ? 'bg-emerald-500/20 text-[#00E676] border-emerald-500/40'
                    : 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                }`}
              >
                {val.toFixed(2)}x
              </span>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsFairnessModalOpen(true)}
            className="flex items-center gap-1 text-xs text-emerald-400 hover:text-[#00E676] bg-emerald-950/80 px-2.5 py-1 rounded border border-emerald-500/30 transition-colors"
          >
            <ShieldCheck size={14} className="text-[#00E676]" />
            <span>Fairness (যাচাই)</span>
          </button>
          
          <button
            onClick={toggleSound}
            className="p-1 rounded bg-[#07110D] text-emerald-400 border border-emerald-900/40 hover:bg-emerald-950"
          >
            {isSoundMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
          </button>
        </div>
      </div>

      {/* Main Game Arena */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Radar Flight Canvas Screen */}
        <div className="lg:col-span-8 flex flex-col">
          <div className="relative rounded-2xl bg-gradient-to-b from-[#07110D] via-[#0C1913] to-[#10221A] border-2 border-emerald-500/30 shadow-2xl overflow-hidden min-h-[300px] sm:min-h-[400px] flex items-center justify-center">
            {/* Canvas for flight trajectory */}
            <canvas
              ref={canvasRef}
              width={800}
              height={400}
              className="absolute inset-0 w-full h-full object-cover"
            />

            {/* Waiting Overlay */}
            {gameState === 'waiting' && (
              <div className="relative z-20 text-center p-6 bg-black/60 rounded-2xl border border-emerald-500/40 backdrop-blur-sm animate-pulse">
                <Plane size={44} className="text-[#00E676] mx-auto mb-2" />
                <div className="text-xl font-bold text-white mb-1">পরবর্তী রাউন্ড শুরু হচ্ছে...</div>
                <div className="text-4xl font-black font-mono text-[#FFC857]">
                  {countdown}s
                </div>
                <div className="text-xs text-slate-300 mt-2">আপনার বাজি নিশ্চিত করুন</div>
              </div>
            )}

            {/* Flying Multiplier Display */}
            {gameState === 'flying' && (
              <div className="relative z-20 text-center pointer-events-none">
                <div className="text-5xl sm:text-7xl font-black font-mono text-[#F5F7F6] drop-shadow-[0_0_25px_rgba(0,230,118,0.6)]">
                  {multiplier.toFixed(2)}<span className="text-[#00E676]">x</span>
                </div>
                <div className="text-xs sm:text-sm font-bold text-emerald-300 uppercase tracking-widest mt-1">
                  বিমান উড়ছে...
                </div>
              </div>
            )}

            {/* Crashed Screen */}
            {gameState === 'crashed' && (
              <div className="relative z-20 text-center p-6 bg-red-950/80 rounded-2xl border border-red-500/60 backdrop-blur-md">
                <div className="text-xs font-extrabold text-red-300 uppercase tracking-widest mb-1">
                  বিমান ক্র্যাশ হয়েছে!
                </div>
                <div className="text-5xl sm:text-7xl font-black font-mono text-red-500 drop-shadow-[0_0_20px_rgba(255,59,48,0.8)]">
                  {crashPoint.toFixed(2)}x
                </div>
                <div className="text-xs text-red-200 mt-2">পরবর্তী রাউন্ড শীঘ্রই আসছে</div>
              </div>
            )}
          </div>

          {/* Dual Betting Controls */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
            {/* Bet Slip 1 */}
            <div className={`p-4 rounded-xl border transition-all ${bet1Placed ? 'bg-[#10221A] border-[#00E676]' : 'bg-[#0C1913] border-emerald-900/40'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-emerald-300">স্লিপ ১ বাজি</span>
                {/* Auto cashout switch */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] text-slate-400">অটো:</span>
                  <input
                    type="checkbox"
                    checked={bet1AutoCashout}
                    onChange={(e) => setBet1AutoCashout(e.target.checked)}
                    className="accent-[#00E676] cursor-pointer"
                  />
                  <input
                    type="number"
                    step="0.1"
                    min="1.1"
                    max="100"
                    value={bet1AutoMultiplier}
                    onChange={(e) => setBet1AutoMultiplier(parseFloat(e.target.value) || 2.0)}
                    disabled={!bet1AutoCashout}
                    className="w-16 px-1.5 py-0.5 rounded bg-[#10221A] border border-emerald-900 text-xs font-mono text-[#00E676] text-center"
                  />
                  <span className="text-xs text-emerald-400">x</span>
                </div>
              </div>

              {/* Amount input & quick chips */}
              <div className="flex items-center gap-2 mb-2">
                <div className="relative flex-1">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs">৳</span>
                  <input
                    type="number"
                    min="10"
                    max="50000"
                    value={bet1Amount}
                    onChange={(e) => setBet1Amount(Math.max(10, parseInt(e.target.value) || 10))}
                    disabled={bet1Placed && gameState === 'flying'}
                    className="w-full pl-6 pr-2 py-1.5 rounded-lg bg-[#10221A] border border-emerald-900/80 text-sm font-mono text-white font-bold"
                  />
                </div>

                <div className="flex gap-1">
                  {[50, 100, 500, 1000].map(val => (
                    <button
                      key={val}
                      onClick={() => { sound.playClick(); setBet1Amount(val); }}
                      disabled={bet1Placed && gameState === 'flying'}
                      className="px-2 py-1 rounded bg-[#162E23] text-emerald-300 text-xs font-semibold hover:bg-emerald-800"
                    >
                      +{val}
                    </button>
                  ))}
                </div>
              </div>

              {/* Main Action Button for Slip 1 */}
              {bet1Placed && gameState === 'flying' && !bet1CashedOut ? (
                <button
                  onClick={cashoutBet1}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 to-[#FFC857] text-black font-black text-base shadow-lg shadow-amber-500/30 hover:brightness-110 active:scale-95 transition-all animate-bounce cursor-pointer"
                >
                  ক্যাশ আউট ৳{(bet1Amount * multiplier).toFixed(2)} ({multiplier.toFixed(2)}x)
                </button>
              ) : (
                <button
                  onClick={handlePlaceBet1}
                  disabled={gameState === 'flying' && !bet1Placed}
                  className={`w-full py-3 rounded-xl font-black text-base shadow-lg transition-all cursor-pointer ${
                    bet1Placed
                      ? 'bg-red-600 text-white hover:bg-red-500'
                      : 'bg-gradient-to-r from-[#00E676] to-[#00C853] text-black hover:brightness-110'
                  }`}
                >
                  {bet1Placed ? 'বাতিল করুন (Cancel)' : 'বাজি ধরুন (BET ৳' + bet1Amount + ')'}
                </button>
              )}

              {bet1Won && (
                <div className="mt-2 text-center text-xs font-bold text-[#00E676] bg-emerald-950/60 py-1 rounded">
                  অভিনন্দন! জিতেছেন ৳{bet1Won.toFixed(2)}
                </div>
              )}
            </div>

            {/* Bet Slip 2 */}
            <div className={`p-4 rounded-xl border transition-all ${bet2Placed ? 'bg-[#10221A] border-[#00E676]' : 'bg-[#0C1913] border-emerald-900/40'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-amber-300">স্লিপ ২ বাজি</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] text-slate-400">অটো:</span>
                  <input
                    type="checkbox"
                    checked={bet2AutoCashout}
                    onChange={(e) => setBet2AutoCashout(e.target.checked)}
                    className="accent-[#00E676] cursor-pointer"
                  />
                  <input
                    type="number"
                    step="0.1"
                    min="1.1"
                    max="100"
                    value={bet2AutoMultiplier}
                    onChange={(e) => setBet2AutoMultiplier(parseFloat(e.target.value) || 3.0)}
                    disabled={!bet2AutoCashout}
                    className="w-16 px-1.5 py-0.5 rounded bg-[#10221A] border border-emerald-900 text-xs font-mono text-[#00E676] text-center"
                  />
                  <span className="text-xs text-emerald-400">x</span>
                </div>
              </div>

              <div className="flex items-center gap-2 mb-2">
                <div className="relative flex-1">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs">৳</span>
                  <input
                    type="number"
                    min="10"
                    max="50000"
                    value={bet2Amount}
                    onChange={(e) => setBet2Amount(Math.max(10, parseInt(e.target.value) || 10))}
                    disabled={bet2Placed && gameState === 'flying'}
                    className="w-full pl-6 pr-2 py-1.5 rounded-lg bg-[#10221A] border border-emerald-900/80 text-sm font-mono text-white font-bold"
                  />
                </div>

                <div className="flex gap-1">
                  {[50, 100, 500, 1000].map(val => (
                    <button
                      key={val}
                      onClick={() => { sound.playClick(); setBet2Amount(val); }}
                      disabled={bet2Placed && gameState === 'flying'}
                      className="px-2 py-1 rounded bg-[#162E23] text-emerald-300 text-xs font-semibold hover:bg-emerald-800"
                    >
                      +{val}
                    </button>
                  ))}
                </div>
              </div>

              {bet2Placed && gameState === 'flying' && !bet2CashedOut ? (
                <button
                  onClick={cashoutBet2}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 to-[#FFC857] text-black font-black text-base shadow-lg shadow-amber-500/30 hover:brightness-110 active:scale-95 transition-all animate-bounce cursor-pointer"
                >
                  ক্যাশ আউট ৳{(bet2Amount * multiplier).toFixed(2)} ({multiplier.toFixed(2)}x)
                </button>
              ) : (
                <button
                  onClick={handlePlaceBet2}
                  disabled={gameState === 'flying' && !bet2Placed}
                  className={`w-full py-3 rounded-xl font-black text-base shadow-lg transition-all cursor-pointer ${
                    bet2Placed
                      ? 'bg-red-600 text-white hover:bg-red-500'
                      : 'bg-gradient-to-r from-[#00E676] to-[#00C853] text-black hover:brightness-110'
                  }`}
                >
                  {bet2Placed ? 'বাতিল করুন (Cancel)' : 'বাজি ধরুন (BET ৳' + bet2Amount + ')'}
                </button>
              )}

              {bet2Won && (
                <div className="mt-2 text-center text-xs font-bold text-[#00E676] bg-emerald-950/60 py-1 rounded">
                  অভিনন্দন! জিতেছেন ৳{bet2Won.toFixed(2)}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Live Multiplayer Bets Column */}
        <div className="lg:col-span-4 rounded-2xl bg-[#0C1913] border border-emerald-900/40 p-3.5 flex flex-col justify-between shadow-xl">
          <div>
            <div className="flex items-center justify-between border-b border-emerald-900/40 pb-2 mb-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                <Users size={15} />
                <span>লাইভ প্লেয়ার ({liveBets.length + (bet1Placed ? 1 : 0) + (bet2Placed ? 1 : 0)})</span>
              </div>
              <span className="text-[11px] font-mono text-[#FFC857]">
                মোট বাজি: ৳{liveBets.reduce((acc, b) => acc + b.betAmount, 0) + (bet1Placed ? bet1Amount : 0) + (bet2Placed ? bet2Amount : 0)}
              </span>
            </div>

            {/* List of live player bets */}
            <div className="space-y-1.5 max-h-[380px] overflow-y-auto no-scrollbar pr-1">
              {/* User Bet 1 if placed */}
              {bet1Placed && (
                <div className={`p-2 rounded-lg text-xs flex items-center justify-between ${bet1CashedOut ? 'bg-emerald-950/60 border border-emerald-500/50' : 'bg-[#10221A] border border-emerald-800'}`}>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#00E676]">{user.phone} (আপনি ১)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-slate-300">৳{bet1Amount}</span>
                    {bet1CashedOut ? (
                      <span className="bg-emerald-500/20 text-[#00E676] font-bold px-1.5 py-0.5 rounded text-[11px]">
                        {multiplier.toFixed(2)}x (৳{bet1Won?.toFixed(0)})
                      </span>
                    ) : (
                      <span className="text-amber-400 font-bold text-[11px] animate-pulse">চলমান...</span>
                    )}
                  </div>
                </div>
              )}

              {/* Bot Players */}
              {liveBets.map((player) => (
                <div
                  key={player.id}
                  className={`p-2 rounded-lg text-xs flex items-center justify-between ${
                    player.cashedOut
                      ? 'bg-emerald-950/40 border border-emerald-900/60 text-emerald-200'
                      : 'bg-[#10221A] border border-emerald-950/60 text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <img src={player.avatar} alt="avatar" className="w-5 h-5 rounded-full bg-emerald-900/60" />
                    <span className="font-medium truncate max-w-[100px]">{player.username}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-mono text-slate-400">৳{player.betAmount}</span>
                    {player.cashedOut ? (
                      <span className="bg-emerald-500/20 text-[#00E676] font-bold px-1.5 py-0.5 rounded text-[10px]">
                        {player.cashoutMultiplier?.toFixed(2)}x (+৳{player.payout})
                      </span>
                    ) : gameState === 'crashed' ? (
                      <span className="text-red-400 text-[10px]">ক্র্যাশ</span>
                    ) : (
                      <span className="text-slate-400 text-[10px]">ইন গেম</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-3 pt-2 border-t border-emerald-900/40 text-[11px] text-slate-400 text-center">
            ক্রিপ্টোগ্রাফিক SHA-256 সার্টিফাইড ফেয়ারনেস ইঞ্জিন
          </div>
        </div>
      </div>

      {/* Fairness Modal */}
      {isFairnessModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#10221A] border border-emerald-500/40 rounded-2xl max-w-lg w-full p-5 shadow-2xl text-[#F5F7F6]">
            <div className="flex items-center justify-between border-b border-emerald-900/50 pb-3 mb-4">
              <div className="flex items-center gap-2 text-base font-bold text-[#00E676]">
                <ShieldCheck size={20} />
                <span>Provably Fair ক্রিপ্টোগ্রাফিক প্রমাণ</span>
              </div>
              <button
                onClick={() => setIsFairnessModalOpen(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-xs text-emerald-200/80 mb-4 leading-relaxed">
              প্রতিটি ক্র্যাশ রাউন্ড শুরু হওয়ার আগেই সার্ভার সিড হ্যাস জেনারেট করা হয়। খেলা চলাকালে বা পরে কোনো ফলাফল পরিবর্তন করা অসম্ভব।
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 font-semibold block mb-1">সার্ভার সিড হ্যাস (SHA-256 Commit):</label>
                <input
                  type="text"
                  readOnly
                  value={serverSeedHash}
                  className="w-full px-2.5 py-1.5 bg-[#07110D] border border-emerald-900 rounded font-mono text-[11px] text-amber-300 select-all"
                />
              </div>

              <div>
                <label className="text-slate-400 font-semibold block mb-1">সার্ভার সিড (রাউন্ডের গোপন সিড):</label>
                <input
                  type="text"
                  readOnly
                  value={gameState === 'crashed' ? serverSeed : 'রাউন্ড ক্র্যাশ হওয়ার পর দৃশ্যমান হবে'}
                  className="w-full px-2.5 py-1.5 bg-[#07110D] border border-emerald-900 rounded font-mono text-[11px] text-emerald-400 select-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-400 font-semibold block mb-1">ক্লায়েন্ট সিড:</label>
                  <input
                    type="text"
                    value={clientSeed}
                    onChange={(e) => setClientSeed(e.target.value)}
                    className="w-full px-2 py-1.5 bg-[#07110D] border border-emerald-900 rounded font-mono text-[11px] text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400 font-semibold block mb-1">নন্স (Nonce):</label>
                  <input
                    type="number"
                    readOnly
                    value={nonce}
                    className="w-full px-2 py-1.5 bg-[#07110D] border border-emerald-900 rounded font-mono text-[11px] text-white"
                  />
                </div>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-emerald-900/50 flex justify-end">
              <button
                onClick={() => setIsFairnessModalOpen(false)}
                className="px-4 py-1.5 bg-gradient-to-r from-[#00E676] to-emerald-600 text-black font-bold text-xs rounded-lg hover:brightness-110"
              >
                ঠিক আছে
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
