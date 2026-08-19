import React from 'react';
import { ShieldCheck, Award, Lock, HeartHandshake } from 'lucide-react';
import { GAME_PROVIDERS, RECENT_WINNERS } from '../data/mockData';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#0C1913] border-t border-[#1A2E26] text-[#91A49B] text-xs mt-12 pb-8">
      {/* Live Winners Ticker matching Immersive Theme */}
      <div className="h-12 bg-[#0C1913] border-b border-[#1A2E26] px-4 sm:px-6 flex items-center justify-between overflow-hidden">
        <div className="flex items-center gap-4 sm:gap-6 overflow-hidden">
          <div className="flex items-center gap-2 shrink-0">
            <span className="w-2 h-2 bg-[#00E676] rounded-full animate-pulse shadow-[0_0_6px_#00E676]"></span>
            <span className="text-[10px] font-bold text-[#91A49B] uppercase tracking-wider">
              Recent Winners
            </span>
          </div>

          <div className="flex items-center gap-6 overflow-x-auto no-scrollbar whitespace-nowrap text-[11px]">
            {RECENT_WINNERS.map((w, idx) => (
              <div key={idx} className="flex items-center gap-2 shrink-0">
                <span className="text-white font-medium">{w.user}</span>
                <span className="text-[#00E676] font-bold">+৳{w.amount.toLocaleString()}</span>
                <span className="text-[#91A49B] italic">{w.gameBn}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="hidden md:flex items-center gap-4 text-[10px] text-[#91A49B] font-bold uppercase tracking-widest shrink-0">
          <span>Secure RNG Certified</span>
          <span className="w-1 h-1 bg-[#1A2E26] rounded-full"></span>
          <span>24/7 Support</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8">
        {/* Game Providers Logotypes */}
        <div className="mb-8">
          <h4 className="text-center text-[10px] font-black text-[#00E676] uppercase tracking-widest mb-4">
            অফিশিয়াল গেম পার্টনার ও প্রোভাইডার (Official Partners)
          </h4>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5 sm:gap-3">
            {GAME_PROVIDERS.map((p) => (
              <div
                key={p.name}
                className="bg-[#10221A] border border-[#1A2E26] rounded-xl p-2.5 text-center flex items-center justify-center font-black font-mono text-[#91A49B] hover:text-[#00E676] hover:border-[#00E676] transition-colors shadow-sm"
              >
                {p.logoText}
              </div>
            ))}
          </div>
        </div>

        {/* Regulatory Badges */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 py-6 border-y border-[#1A2E26] text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-2.5">
            <ShieldCheck size={28} className="text-[#00E676] shrink-0" />
            <div>
              <div className="font-bold text-white text-xs">MGA লাইসেন্স</div>
              <div className="text-[10px] text-[#91A49B]">Malta Gaming Authority</div>
            </div>
          </div>

          <div className="flex items-center justify-center md:justify-start gap-2.5">
            <Award size={28} className="text-[#FFC857] shrink-0" />
            <div>
              <div className="font-bold text-white text-xs">BVI ফাইন্যান্সিয়াল কমিশন</div>
              <div className="text-[10px] text-[#91A49B]">British Virgin Islands</div>
            </div>
          </div>

          <div className="flex items-center justify-center md:justify-start gap-2.5">
            <Lock size={28} className="text-[#00E676] shrink-0" />
            <div>
              <div className="font-bold text-white text-xs">SSL ২৫৬-বিট এনক্রিপশন</div>
              <div className="text-[10px] text-[#91A49B]">সম্পূর্ণ নিরাপদ ট্রানজ্যাকশন</div>
            </div>
          </div>

          <div className="flex items-center justify-center md:justify-start gap-2.5">
            <HeartHandshake size={28} className="text-red-400 shrink-0" />
            <div>
              <div className="font-bold text-white text-xs">১৮+ দায়িত্বশীল গেমিং</div>
              <div className="text-[10px] text-[#91A49B]">ভার্চুয়াল প্লে-মানি প্ল্যাটফর্ম</div>
            </div>
          </div>
        </div>

        {/* Legal Disclaimer & Copyright */}
        <div className="mt-6 text-center text-[11px] text-[#91A49B] space-y-2">
          <p>
            কপিরাইট © 2026 Bangla Bet 444 / NURBET. সমস্ত অধিকার সংরক্ষিত।
          </p>
          <p className="max-w-3xl mx-auto text-[10px] text-[#91A49B]/70 leading-relaxed">
            এটি একটি ভার্চুয়াল বিনোদনমূলক সিমুলেশন প্ল্যাটফর্ম। প্ল্যাটফর্মটি সমস্ত খেলোয়াড়ের নিরাপত্তা এবং ক্রিপ্টোগ্রাফিক Provably Fair ফেয়ারনেস ইঞ্জিন নিশ্চিত করে।
          </p>
        </div>
      </div>
    </footer>
  );
};
