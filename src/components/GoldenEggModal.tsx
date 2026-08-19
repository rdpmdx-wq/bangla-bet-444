import React, { useState } from 'react';
import { X, Gift, Sparkles, Trophy } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { sound } from '../utils/audio';
import confetti from 'canvas-confetti';

export const GoldenEggModal: React.FC = () => {
  const { isGoldenEggOpen, setIsGoldenEggOpen, claimReward } = useApp();
  const [eggsSmashed, setEggsSmashed] = useState<boolean[]>([false, false, false]);
  const [eggPrizes, setEggPrizes] = useState<number[]>([0, 0, 0]);
  const [smashedIndex, setSmashedIndex] = useState<number | null>(null);

  if (!isGoldenEggOpen) return null;

  const handleSmashEgg = (index: number) => {
    if (eggsSmashed[index]) return;

    sound.playBigWin();
    const prizes = [50, 100, 250, 500, 777, 1777, 7777];
    const prize = prizes[Math.floor(Math.random() * prizes.length)];

    const newSmashed = [...eggsSmashed];
    newSmashed[index] = true;
    setEggsSmashed(newSmashed);

    const newPrizes = [...eggPrizes];
    newPrizes[index] = prize;
    setEggPrizes(newPrizes);
    setSmashedIndex(index);

    claimReward(prize, 'bonus', `সোনার ডিম ভেঙে বোনাস প্রাপ্ত ৳${prize}`);
    confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#0C1913] border-4 border-amber-500/50 rounded-3xl max-w-xl w-full shadow-2xl p-5 sm:p-7 text-center relative overflow-hidden text-[#F5F7F6]">
        {/* Close */}
        <button
          onClick={() => {
            sound.playClick();
            setIsGoldenEggOpen(false);
          }}
          className="absolute right-4 top-4 p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-emerald-950 transition-colors"
        >
          <X size={20} />
        </button>

        {/* Title */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-[#FFC857] text-xs font-bold border border-amber-500/40 mb-3">
          <Sparkles size={14} />
          <span>দৈনিক লাকি ইভেন্ট</span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#FFC857] via-amber-200 to-[#FFC857] tracking-tight">
          সোনার ডিম ভাঙুন (Golden Egg Smash)
        </h2>

        <p className="text-xs text-slate-300 max-w-md mx-auto my-2">
          যেকোনো একটি সোনার ডিম বেছে নিন এবং হাতুড়ি দিয়ে ভেঙে জিতে নিন সর্বোচ্চ ৳ ৭,৭৭৭ টাকা পর্যন্ত ফ্রি বোনাস!
        </p>

        {/* 3 Golden Eggs Container */}
        <div className="grid grid-cols-3 gap-3 sm:gap-4 my-6">
          {[0, 1, 2].map((idx) => {
            const isSmashed = eggsSmashed[idx];
            const prize = eggPrizes[idx];

            return (
              <div
                key={idx}
                onClick={() => handleSmashEgg(idx)}
                className={`group p-4 sm:p-6 rounded-2xl border-2 transition-all flex flex-col items-center justify-center cursor-pointer min-h-[140px] sm:min-h-[160px] ${
                  isSmashed
                    ? 'bg-gradient-to-b from-[#162E23] to-[#07110D] border-[#00E676] shadow-lg shadow-emerald-500/20'
                    : 'bg-gradient-to-b from-[#10221A] to-[#07110D] border-amber-500/40 hover:border-amber-400 hover:scale-105 shadow-xl'
                }`}
              >
                {isSmashed ? (
                  <div className="animate-bounce">
                    <Trophy size={40} className="text-[#FFC857] mx-auto mb-1" />
                    <span className="text-xs text-emerald-300 font-bold block">অভিনন্দন!</span>
                    <span className="text-base sm:text-lg font-black font-mono text-[#00E676]">
                      +৳{prize}
                    </span>
                  </div>
                ) : (
                  <div>
                    <div className="text-5xl sm:text-6xl filter drop-shadow-xl transform group-hover:scale-110 group-hover:rotate-6 transition-transform">
                      🥚
                    </div>
                    <span className="text-[11px] font-bold text-[#FFC857] mt-2 block group-hover:text-white">
                      ভাঙতে চাপ দিন 🔨
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="text-xs text-slate-400">
          প্রতিদিন বিনামূল্যে ডিম ভাঙার সুযোগ পাওয়া যাবে। বোনাস সরাসরি ওয়ালেট ব্যালেন্সে যোগ হয়।
        </div>
      </div>
    </div>
  );
};
