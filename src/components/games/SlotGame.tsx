import React, { useState, useEffect } from 'react';
import { Play, Zap, RotateCw, Volume2, VolumeX, Sparkles, Trophy, Award } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { sound } from '../../utils/audio';
import confetti from 'canvas-confetti';

interface SymbolDef {
  id: string;
  name: string;
  nameBn: string;
  icon: string;
  multiplier: number;
  isWild?: boolean;
  isScatter?: boolean;
}

const SYMBOLS: SymbolDef[] = [
  { id: 'dragon', name: 'Golden Dragon', nameBn: 'সোনার ড্রাগন', icon: '🐲', multiplier: 50 },
  { id: 'seven', name: 'Lucky 7', nameBn: 'লাকি ৭', icon: '7️⃣', multiplier: 25, isWild: true },
  { id: 'diamond', name: 'Diamond', nameBn: 'হীরক', icon: '💎', multiplier: 15 },
  { id: 'tiger', name: 'Emerald Tiger', nameBn: 'সবুজ বাঘ', icon: '🐯', multiplier: 10 },
  { id: 'crown', name: 'Ruby Crown', nameBn: 'রয়েল মুকুট', icon: '👑', multiplier: 8 },
  { id: 'coins', name: 'Gold Coins', nameBn: 'সোনার কয়েন', icon: '🪙', multiplier: 5 },
  { id: 'bell', name: 'Golden Bell', nameBn: 'ঘণ্টা', icon: '🔔', multiplier: 4 },
  { id: 'cherry', name: 'Cherry', nameBn: 'চেরি', icon: '🍒', multiplier: 2 }
];

export const SlotGame: React.FC = () => {
  const { user, recordBet, recordWin, isSoundMuted, toggleSound } = useApp();

  const [reels, setReels] = useState<string[][]>([
    ['dragon', 'seven', 'diamond'],
    ['tiger', 'crown', 'coins'],
    ['seven', 'bell', 'cherry'],
    ['diamond', 'coins', 'dragon'],
    ['crown', 'tiger', 'seven']
  ]);

  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [lines, setLines] = useState<number>(20);
  const [betPerLine, setBetPerLine] = useState<number>(2);
  const totalBet = lines * betPerLine;

  const [isTurbo, setIsTurbo] = useState<boolean>(false);
  const [autoSpinsLeft, setAutoSpinsLeft] = useState<number>(0);
  const [lastWin, setLastWin] = useState<number>(0);
  const [winningLinesCount, setWinningLinesCount] = useState<number>(0);
  const [showWinBanner, setShowWinBanner] = useState<boolean>(false);

  // Spin the reels
  const handleSpin = () => {
    if (isSpinning) return;
    if (totalBet > user.balance) {
      alert('অপর্যাপ্ত ব্যালেন্স! অনুগ্রহ করে রিচার্জ করুন।');
      setAutoSpinsLeft(0);
      return;
    }

    sound.playClick();
    const betRes = recordBet('slot-bangla-777', '৭৭৭ সুপার ফরচুন', 'slots', totalBet, `${lines} লাইন বাজি`);
    if (!betRes.success) {
      alert(betRes.error);
      setAutoSpinsLeft(0);
      return;
    }

    setIsSpinning(true);
    setShowWinBanner(false);
    setLastWin(0);
    setWinningLinesCount(0);

    // Rapid reel rolling animation
    const rollInterval = setInterval(() => {
      sound.playReelTick();
      setReels(prev => prev.map(() => [
        SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)].id,
        SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)].id,
        SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)].id
      ]));
    }, 70);

    const spinDuration = isTurbo ? 600 : 1500;

    setTimeout(() => {
      clearInterval(rollInterval);

      // Generate Final Outcome
      const finalGrid: string[][] = [];
      for (let r = 0; r < 5; r++) {
        finalGrid.push([
          SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)].id,
          SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)].id,
          SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)].id
        ]);
      }
      setReels(finalGrid);
      setIsSpinning(false);

      // Evaluate Win Logic
      calculateOutcome(finalGrid);
    }, spinDuration);
  };

  // Calculate Paylines
  const calculateOutcome = (grid: string[][]) => {
    let winAmount = 0;
    let matchLines = 0;

    // Check row matches
    for (let row = 0; row < 3; row++) {
      const s0 = grid[0][row];
      const s1 = grid[1][row];
      const s2 = grid[2][row];
      const s3 = grid[3][row];
      const s4 = grid[4][row];

      // 3 of a kind
      if (s0 === s1 && s1 === s2) {
        const sym = SYMBOLS.find(s => s.id === s0);
        if (sym) {
          let linePayout = betPerLine * sym.multiplier;
          if (s2 === s3) linePayout *= 2;
          if (s3 === s4) linePayout *= 3;
          winAmount += linePayout;
          matchLines++;
        }
      }
    }

    // Check diagonal matches
    if (grid[0][0] === grid[1][1] && grid[1][1] === grid[2][2]) {
      const sym = SYMBOLS.find(s => s.id === grid[0][0]);
      if (sym) {
        winAmount += betPerLine * sym.multiplier * 1.5;
        matchLines++;
      }
    }
    if (grid[0][2] === grid[1][1] && grid[1][1] === grid[2][0]) {
      const sym = SYMBOLS.find(s => s.id === grid[0][2]);
      if (sym) {
        winAmount += betPerLine * sym.multiplier * 1.5;
        matchLines++;
      }
    }

    if (winAmount > 0) {
      setLastWin(winAmount);
      setWinningLinesCount(matchLines);
      setShowWinBanner(true);
      const multi = winAmount / totalBet;
      recordWin('slot-bangla-777', '৭৭৭ সুপার ফরচুন', 'slots', totalBet, winAmount, multi, `${matchLines} লাইন জয়`);

      if (winAmount >= totalBet * 5) {
        confetti({ particleCount: 80, spread: 80, origin: { y: 0.6 } });
      }
    }

    // Auto-spin trigger
    if (autoSpinsLeft > 1) {
      setAutoSpinsLeft(prev => prev - 1);
      setTimeout(() => handleSpin(), 500);
    } else {
      setAutoSpinsLeft(0);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-2 sm:px-4 py-4">
      {/* Game Frame */}
      <div className="rounded-3xl bg-gradient-to-b from-[#10221A] via-[#0C1913] to-[#07110D] border-4 border-amber-500/50 p-4 sm:p-6 shadow-2xl relative overflow-hidden">
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-amber-500/30 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <div className="text-2xl sm:text-3xl">🐲</div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-[#FFC857] tracking-tight">
                NUR 777 SUPER FORTUNE
              </h2>
              <p className="text-[11px] text-emerald-300">
                ৫-রিল মেগা পেলাইন স্লট • RTP: 96.5%
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="bg-[#07110D] px-3 py-1 rounded-xl border border-amber-500/40 text-right">
              <span className="text-[10px] text-slate-400 block">জ্যাকপট প্রাইজ</span>
              <span className="text-xs sm:text-sm font-mono font-bold text-[#FFC857]">
                ৳ 850,000
              </span>
            </div>
            <button
              onClick={toggleSound}
              className="p-2 rounded-xl bg-[#07110D] text-emerald-400 border border-emerald-900"
            >
              {isSoundMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>
          </div>
        </div>

        {/* 5-Reel Slot Matrix */}
        <div className="grid grid-cols-5 gap-2 sm:gap-3 bg-[#07110D] p-3 sm:p-5 rounded-2xl border-2 border-emerald-500/40 shadow-inner mb-4 relative">
          {reels.map((reel, reelIdx) => (
            <div
              key={reelIdx}
              className="flex flex-col gap-2 bg-[#10221A] p-2 rounded-xl border border-emerald-900/60 shadow-md"
            >
              {reel.map((symId, rowIdx) => {
                const sym = SYMBOLS.find(s => s.id === symId) || SYMBOLS[0];
                return (
                  <div
                    key={rowIdx}
                    className={`h-20 sm:h-24 rounded-lg flex flex-col items-center justify-center bg-gradient-to-b from-[#162E23] to-[#0C1913] border transition-all ${
                      showWinBanner
                        ? 'border-amber-400 shadow-lg shadow-amber-500/20 scale-105'
                        : 'border-emerald-900/40'
                    }`}
                  >
                    <span className="text-3xl sm:text-4xl filter drop-shadow">
                      {sym.icon}
                    </span>
                    <span className="text-[10px] font-bold text-slate-300 mt-1">
                      {sym.nameBn}
                    </span>
                  </div>
                );
              })}
            </div>
          ))}

          {/* Win Overlay Popup */}
          {showWinBanner && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm rounded-2xl flex items-center justify-center z-20 animate-fade-in">
              <div className="text-center p-5 bg-[#10221A] border-2 border-amber-400 rounded-3xl shadow-2xl">
                <Trophy size={48} className="text-[#FFC857] mx-auto mb-1 animate-bounce" />
                <div className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-[#FFC857]">
                  বিশাল জয়! (BIG WIN)
                </div>
                <div className="text-3xl sm:text-4xl font-mono font-black text-white mt-1">
                  ৳ {lastWin.toFixed(2)}
                </div>
                <div className="text-xs text-emerald-300 mt-1">
                  {winningLinesCount} টি পেলাইন সফলভাবে মিলেছে!
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Betting Controls & Spin Button */}
        <div className="bg-[#0C1913] p-4 rounded-2xl border border-emerald-900/50 flex flex-wrap items-center justify-between gap-3">
          {/* Paylines & Bet selectors */}
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <span className="text-[10px] text-slate-400 block mb-0.5">লাইন:</span>
              <div className="flex items-center gap-1">
                {[10, 15, 20, 25].map(l => (
                  <button
                    key={l}
                    onClick={() => { sound.playClick(); setLines(l); }}
                    disabled={isSpinning}
                    className={`px-2 py-1 rounded text-xs font-bold ${
                      lines === l ? 'bg-[#00E676] text-black' : 'bg-[#10221A] text-slate-300'
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="text-[10px] text-slate-400 block mb-0.5">প্রতি লাইনে বাজি:</span>
              <div className="flex items-center gap-1">
                {[1, 2, 5, 10, 25].map(b => (
                  <button
                    key={b}
                    onClick={() => { sound.playClick(); setBetPerLine(b); }}
                    disabled={isSpinning}
                    className={`px-2 py-1 rounded text-xs font-bold ${
                      betPerLine === b ? 'bg-amber-400 text-black' : 'bg-[#10221A] text-slate-300'
                    }`}
                  >
                    ৳{b}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-[#10221A] px-3 py-1.5 rounded-xl border border-emerald-800">
              <span className="text-[10px] text-slate-400 block">মোট বাজি:</span>
              <span className="font-mono font-bold text-sm text-white">৳{totalBet}</span>
            </div>
          </div>

          {/* Spin, Turbo & Auto Spin Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => { sound.playClick(); setIsTurbo(!isTurbo); }}
              className={`p-3 rounded-xl border font-bold text-xs flex items-center gap-1 transition-all ${
                isTurbo ? 'bg-amber-500 text-black border-amber-400' : 'bg-[#10221A] text-slate-400 border-emerald-900'
              }`}
              title="Turbo Spin Mode"
            >
              <Zap size={16} />
              <span>টার্বো</span>
            </button>

            <button
              onClick={() => {
                if (autoSpinsLeft > 0) {
                  setAutoSpinsLeft(0);
                } else {
                  sound.playClick();
                  setAutoSpinsLeft(20);
                  handleSpin();
                }
              }}
              className={`px-3 py-3 rounded-xl border font-bold text-xs flex items-center gap-1 ${
                autoSpinsLeft > 0 ? 'bg-red-600 text-white' : 'bg-[#10221A] text-slate-300 border-emerald-900'
              }`}
            >
              <RotateCw size={15} className={autoSpinsLeft > 0 ? 'animate-spin' : ''} />
              <span>{autoSpinsLeft > 0 ? `থামান (${autoSpinsLeft})` : 'অটো'}</span>
            </button>

            <button
              onClick={handleSpin}
              disabled={isSpinning}
              className={`px-8 py-3.5 rounded-2xl font-black text-lg shadow-xl shadow-emerald-500/30 flex items-center gap-2 active:scale-95 transition-all cursor-pointer ${
                isSpinning
                  ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-[#00E676] via-emerald-400 to-[#00C853] text-black hover:brightness-110'
              }`}
            >
              <Play size={20} className="fill-black" />
              <span>{isSpinning ? 'ঘুরছে...' : 'স্পিন করুন'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
