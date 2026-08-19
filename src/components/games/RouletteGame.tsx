import React, { useState } from 'react';
import { Play, RotateCcw, Volume2, VolumeX, Zap, Trophy } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { sound } from '../../utils/audio';
import confetti from 'canvas-confetti';

const NUMBERS = [
  { num: 0, color: 'green' },
  { num: 32, color: 'red' }, { num: 15, color: 'black' }, { num: 19, color: 'red' },
  { num: 4, color: 'black' }, { num: 21, color: 'red' }, { num: 2, color: 'black' },
  { num: 25, color: 'red' }, { num: 17, color: 'black' }, { num: 34, color: 'red' },
  { num: 6, color: 'black' }, { num: 27, color: 'red' }, { num: 13, color: 'black' },
  { num: 36, color: 'red' }, { num: 11, color: 'black' }, { num: 30, color: 'red' },
  { num: 8, color: 'black' }, { num: 23, color: 'red' }, { num: 10, color: 'black' },
  { num: 5, color: 'red' }, { num: 24, color: 'black' }, { num: 16, color: 'red' },
  { num: 33, color: 'black' }, { num: 1, color: 'red' }, { num: 20, color: 'black' },
  { num: 14, color: 'red' }, { num: 31, color: 'black' }, { num: 9, color: 'red' },
  { num: 22, color: 'black' }, { num: 18, color: 'red' }, { num: 29, color: 'black' },
  { num: 7, color: 'red' }, { num: 28, color: 'black' }, { num: 12, color: 'red' },
  { num: 35, color: 'black' }, { num: 3, color: 'red' }, { num: 26, color: 'black' }
];

export const RouletteGame: React.FC = () => {
  const { user, recordBet, recordWin, isSoundMuted, toggleSound } = useApp();

  const [chipValue, setChipValue] = useState<number>(20);
  const [bets, setBets] = useState<Record<string, number>>({});
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [winningNumber, setWinningNumber] = useState<number | null>(null);
  const [lightningLuckyNum, setLightningLuckyNum] = useState<{ num: number; multi: number } | null>(null);
  const [payoutResult, setPayoutResult] = useState<number | null>(null);

  const totalBet: number = (Object.values(bets) as number[]).reduce((acc: number, v: number) => acc + v, 0);

  const placeChip = (key: string) => {
    if (isSpinning) return;
    sound.playClick();
    setBets(prev => ({
      ...prev,
      [key]: (prev[key] || 0) + chipValue
    }));
  };

  const clearBets = () => {
    if (isSpinning) return;
    sound.playClick();
    setBets({});
  };

  const handleSpin = () => {
    if (isSpinning || totalBet <= 0) return;
    if (totalBet > user.balance) {
      alert('অপর্যাপ্ত ব্যালেন্স! অনুগ্রহ করে রিচার্জ করুন।');
      return;
    }

    const betRes = recordBet('roulette-lightning', 'লাইটনিং রুলেট', 'live', totalBet, `মোট বাজি ৳${totalBet}`);
    if (!betRes.success) {
      alert(betRes.error);
      return;
    }

    setIsSpinning(true);
    setPayoutResult(null);
    setWinningNumber(null);

    // Lightning strike random multiplier on 1 number
    const lucky = {
      num: Math.floor(Math.random() * 37),
      multi: [50, 100, 200, 500][Math.floor(Math.random() * 4)]
    };
    setLightningLuckyNum(lucky);

    // Wheel spin duration
    setTimeout(() => {
      const outcome = NUMBERS[Math.floor(Math.random() * NUMBERS.length)];
      setWinningNumber(outcome.num);
      setIsSpinning(false);

      // Evaluate Winnings
      let winTotal = 0;

      // Straight bet match
      if (bets[`num_${outcome.num}`]) {
        const straightStake = bets[`num_${outcome.num}`];
        const isLightningHit = lucky.num === outcome.num;
        const straightPayout = isLightningHit ? straightStake * lucky.multi : straightStake * 36;
        winTotal += straightPayout;
      }

      // Red / Black match
      if (outcome.color === 'red' && bets['red']) winTotal += bets['red'] * 2;
      if (outcome.color === 'black' && bets['black']) winTotal += bets['black'] * 2;

      // Even / Odd match
      if (outcome.num !== 0) {
        if (outcome.num % 2 === 0 && bets['even']) winTotal += bets['even'] * 2;
        if (outcome.num % 2 !== 0 && bets['odd']) winTotal += bets['odd'] * 2;
      }

      if (winTotal > 0) {
        setPayoutResult(winTotal);
        recordWin('roulette-lightning', 'লাইটনিং রুলেট', 'live', totalBet, winTotal, winTotal / totalBet, `নাম্বার ${outcome.num} জয়`);
        confetti({ particleCount: 70, spread: 70 });
      }
    }, 2000);
  };

  return (
    <div className="max-w-5xl mx-auto px-2 sm:px-4 py-4">
      <div className="rounded-3xl bg-[#07110D] border-4 border-amber-500/40 p-4 sm:p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-amber-500/30 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="text-3xl">🎡</span>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-[#FFC857]">
                EUROPEAN LIGHTNING ROULETTE
              </h2>
              <p className="text-xs text-emerald-300">
                লাইটনিং ৫০০x লাকি স্ট্রাইক টেবিল • RTP: 97.3%
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button onClick={toggleSound} className="p-2 rounded-xl bg-[#10221A] text-emerald-400 border border-emerald-900">
              {isSoundMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>
          </div>
        </div>

        {/* Live Wheel & Outcome Display */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-4">
          {/* Wheel visualization */}
          <div className="md:col-span-4 bg-[#10221A] rounded-2xl p-4 border border-emerald-900 flex flex-col items-center justify-center min-h-[180px]">
            <div className={`w-28 h-28 rounded-full border-4 border-amber-400 bg-gradient-to-tr from-[#0C1913] to-[#162E23] flex items-center justify-center shadow-xl ${isSpinning ? 'animate-spin' : ''}`}>
              <span className="text-2xl font-black text-white">
                {winningNumber !== null ? winningNumber : '🎰'}
              </span>
            </div>

            {winningNumber !== null && (
              <div className="mt-2 text-xs font-bold text-emerald-300">
                ফলাফল: <span className="text-[#FFC857] text-sm">{winningNumber}</span> ({NUMBERS.find(n => n.num === winningNumber)?.color.toUpperCase()})
              </div>
            )}
          </div>

          {/* Lightning Lucky numbers banner */}
          <div className="md:col-span-8 bg-gradient-to-r from-[#10221A] to-[#162E23] rounded-2xl p-4 border border-amber-500/40 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-400 mb-1">
                <Zap size={15} className="animate-bounce" />
                <span>LIGHTNING LUCKY MULTIPLIER</span>
              </div>
              <div className="text-sm text-slate-300">
                রাউন্ডে লাকি নাম্বারে বাজি ধরলে পান সর্বোচ্চ ৫০০x পেআউট!
              </div>
            </div>

            {lightningLuckyNum && (
              <div className="bg-[#07110D] border-2 border-amber-400 px-4 py-2 rounded-xl text-center shadow-lg">
                <span className="text-xs text-slate-400 block">লাকি নাম্বার</span>
                <span className="text-xl font-black text-amber-300 font-mono">
                  {lightningLuckyNum.num}
                </span>
                <span className="text-xs font-bold text-[#00E676] block">
                  {lightningLuckyNum.multi}x
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Roulette Betting Grid */}
        <div className="bg-[#0C1913] p-4 rounded-2xl border border-emerald-900/60 overflow-x-auto no-scrollbar mb-4">
          <div className="min-w-[600px]">
            {/* Numbers Grid (0 to 36) */}
            <div className="grid grid-cols-13 gap-1 mb-2">
              <button
                onClick={() => placeChip('num_0')}
                className="row-span-3 bg-emerald-700 hover:bg-emerald-600 rounded text-xs font-bold text-white flex flex-col items-center justify-center p-1 relative"
              >
                <span>0</span>
                {bets['num_0'] && <span className="absolute -top-1 -right-1 bg-amber-400 text-black text-[9px] font-bold px-1 rounded-full">{bets['num_0']}</span>}
              </button>

              {Array.from({ length: 36 }).map((_, i) => {
                const n = i + 1;
                const def = NUMBERS.find(num => num.num === n);
                const isRed = def?.color === 'red';
                return (
                  <button
                    key={n}
                    onClick={() => placeChip(`num_${n}`)}
                    className={`h-10 rounded text-xs font-bold font-mono text-white flex flex-col items-center justify-center relative transition-transform active:scale-95 ${
                      isRed ? 'bg-red-700 hover:bg-red-600' : 'bg-slate-800 hover:bg-slate-700'
                    }`}
                  >
                    <span>{n}</span>
                    {bets[`num_${n}`] && (
                      <span className="absolute -top-1 -right-1 bg-amber-400 text-black text-[9px] font-bold px-1 rounded-full">
                        {bets[`num_${n}`]}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Outside Bets (Red/Black, Even/Odd) */}
            <div className="grid grid-cols-4 gap-2 pt-2 border-t border-emerald-900/40">
              <button
                onClick={() => placeChip('red')}
                className="py-2 rounded bg-red-700 hover:bg-red-600 text-xs font-bold text-white relative"
              >
                RED (২x)
                {bets['red'] && <span className="ml-1 bg-amber-400 text-black px-1 rounded-full text-[10px]">{bets['red']}</span>}
              </button>
              <button
                onClick={() => placeChip('black')}
                className="py-2 rounded bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white relative"
              >
                BLACK (২x)
                {bets['black'] && <span className="ml-1 bg-amber-400 text-black px-1 rounded-full text-[10px]">{bets['black']}</span>}
              </button>
              <button
                onClick={() => placeChip('even')}
                className="py-2 rounded bg-[#10221A] hover:bg-emerald-900 text-xs font-bold text-emerald-300 border border-emerald-800 relative"
              >
                EVEN (২x)
                {bets['even'] && <span className="ml-1 bg-amber-400 text-black px-1 rounded-full text-[10px]">{bets['even']}</span>}
              </button>
              <button
                onClick={() => placeChip('odd')}
                className="py-2 rounded bg-[#10221A] hover:bg-emerald-900 text-xs font-bold text-emerald-300 border border-emerald-800 relative"
              >
                ODD (২x)
                {bets['odd'] && <span className="ml-1 bg-amber-400 text-black px-1 rounded-full text-[10px]">{bets['odd']}</span>}
              </button>
            </div>
          </div>
        </div>

        {/* Chips & Controls */}
        <div className="bg-[#10221A] p-3 rounded-2xl border border-emerald-900 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-300 font-bold">চিপের মান:</span>
            {[10, 20, 50, 100, 500].map(val => (
              <button
                key={val}
                onClick={() => { sound.playClick(); setChipValue(val); }}
                className={`w-9 h-9 rounded-full font-mono text-xs font-bold border-2 transition-transform ${
                  chipValue === val
                    ? 'bg-amber-400 text-black border-white scale-110 shadow-lg'
                    : 'bg-[#07110D] text-slate-300 border-emerald-800 hover:border-amber-400'
                }`}
              >
                ৳{val}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <span className="text-[10px] text-slate-400 block">মোট বাজি:</span>
              <span className="text-sm font-mono font-bold text-white">৳{totalBet}</span>
            </div>

            <button
              onClick={clearBets}
              disabled={isSpinning || totalBet === 0}
              className="px-3 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold hover:bg-slate-700"
            >
              ক্লিয়ার
            </button>

            <button
              onClick={handleSpin}
              disabled={isSpinning || totalBet === 0}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#00E676] to-[#00C853] text-black font-extrabold text-sm hover:brightness-110 active:scale-95 disabled:opacity-50"
            >
              {isSpinning ? 'ঘুরছে...' : 'স্পিন করুন'}
            </button>
          </div>
        </div>

        {payoutResult && (
          <div className="mt-3 p-3 bg-emerald-950/80 border border-[#00E676] rounded-xl text-center text-sm font-bold text-[#00E676]">
            অভিনন্দন! আপনি জিতেছেন ৳{payoutResult.toFixed(2)}!
          </div>
        )}
      </div>
    </div>
  );
};
