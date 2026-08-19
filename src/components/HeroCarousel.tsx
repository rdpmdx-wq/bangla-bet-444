import React, { useState, useEffect } from 'react';
import { Sparkles, ChevronLeft, ChevronRight, Gift, Trophy, ArrowRight, ShieldCheck, Zap } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { INITIAL_PROMOTIONS } from '../data/mockData';
import { sound } from '../utils/audio';

export const HeroCarousel: React.FC = () => {
  const { setIsDepositOpen, setIsGoldenEggOpen, setActiveGameId, user } = useApp();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [jackpot, setJackpot] = useState(421112419);

  // Auto-increment jackpot dynamically
  useEffect(() => {
    const timer = setInterval(() => {
      setJackpot(prev => prev + Math.floor(Math.random() * 45) + 10);
    }, 1500);
    return () => clearInterval(timer);
  }, []);

  // Slide autoplay
  useEffect(() => {
    const slideTimer = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % INITIAL_PROMOTIONS.length);
    }, 5000);
    return () => clearInterval(slideTimer);
  }, []);

  const promo = INITIAL_PROMOTIONS[currentSlide];

  return (
    <div className="max-w-7xl mx-auto px-2 sm:px-4 py-4">
      {/* Hero Banner Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Main Banner Slider with Immersive UI styling */}
        <section className="lg:col-span-8 relative overflow-hidden rounded-3xl group shadow-2xl min-h-[260px] sm:min-h-[300px] flex items-center border border-[#1A2E26]">
          {/* Immersive Theme Gradient Background */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#008F4C] via-[#0C1913] to-[#07110D]" />
          
          {/* Geometric Pattern Overlay from Immersive Theme */}
          <div className="absolute right-0 top-0 w-1/2 h-full opacity-20 pointer-events-none">
            <svg className="w-full h-full text-[#00E676]" viewBox="0 0 100 100" fill="currentColor">
              <path d="M10 10L90 90M90 10L10 90" stroke="currentColor" strokeWidth="2" />
            </svg>
          </div>

          <div 
            className="absolute inset-0 bg-cover bg-center transition-all duration-700 opacity-20"
            style={{ backgroundImage: `url(${promo.bannerUrl})` }}
          />

          {/* Banner Content */}
          <div className="relative z-10 p-6 sm:p-10 max-w-xl">
            <div className="bg-[#FFC857] text-[#07110D] text-[10px] font-black px-2.5 py-1 rounded w-fit mb-3 uppercase tracking-tighter shadow-sm flex items-center gap-1">
              <Sparkles size={12} />
              <span>{promo.badge}</span>
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white leading-tight mb-2 uppercase tracking-tighter italic">
              {promo.titleBn}
            </h1>

            <p className="text-[#91A49B] text-xs sm:text-sm mb-6 line-clamp-2">
              {promo.subtitleBn}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => {
                  sound.playClick();
                  setIsDepositOpen(true);
                }}
                className="bg-[#00E676] text-[#07110D] px-6 sm:px-8 py-3 rounded-xl font-black text-xs sm:text-sm uppercase tracking-wide shadow-[0_0_30px_rgba(0,230,118,0.4)] hover:bg-[#00c866] active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
              >
                <span>ডিপোজিট করুন</span>
                <ArrowRight size={16} />
              </button>

              <button
                onClick={() => {
                  sound.playClick();
                  setIsGoldenEggOpen(true);
                }}
                className="bg-white/10 backdrop-blur-md text-white border border-white/20 px-5 sm:px-6 py-3 rounded-xl font-bold text-xs sm:text-sm uppercase hover:bg-white/20 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
              >
                <Gift size={16} className="text-[#FFC857]" />
                <span>সোনার ডিম ভাঙুন</span>
              </button>
            </div>
          </div>

          {/* Navigation Arrows */}
          <button
            onClick={() => {
              sound.playClick();
              setCurrentSlide(prev => (prev - 1 + INITIAL_PROMOTIONS.length) % INITIAL_PROMOTIONS.length);
            }}
            className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-[#07110D]/80 text-[#91A49B] hover:text-[#00E676] hover:bg-[#0C1913] border border-[#1A2E26] transition-colors"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            onClick={() => {
              sound.playClick();
              setCurrentSlide(prev => (prev + 1) % INITIAL_PROMOTIONS.length);
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-[#07110D]/80 text-[#91A49B] hover:text-[#00E676] hover:bg-[#0C1913] border border-[#1A2E26] transition-colors"
          >
            <ChevronRight size={18} />
          </button>

          {/* Slide Dots */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
            {INITIAL_PROMOTIONS.map((_, idx) => (
              <button
                key={idx}
                onClick={() => { sound.playClick(); setCurrentSlide(idx); }}
                className={`h-1.5 rounded-full transition-all ${currentSlide === idx ? 'w-6 bg-[#00E676] shadow-[0_0_8px_#00E676]' : 'w-2 bg-[#1A2E26]'}`}
              />
            ))}
          </div>
        </section>

        {/* Live Mega Jackpot Box & VIP Status Card */}
        <div className="lg:col-span-4 flex flex-col gap-3">
          {/* Mega Jackpot Card */}
          <div className="rounded-3xl bg-[#0C1913] border border-[#1A2E26] p-5 flex flex-col justify-between shadow-xl relative overflow-hidden flex-1">
            <div className="absolute -right-6 -bottom-6 opacity-10">
              <Trophy size={140} className="text-[#FFC857]" />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#FFC857]">
                  <Trophy size={15} />
                  <span>মেগা জ্যাকপট পুল (RNG)</span>
                </div>
                <span className="text-[10px] bg-red-600 text-white font-bold px-2 py-0.5 rounded-full animate-pulse">
                  LIVE
                </span>
              </div>

              <div className="text-2xl sm:text-3xl font-mono font-black text-transparent bg-clip-text bg-gradient-to-r from-[#FFC857] via-amber-200 to-[#FFC857] tracking-tight mb-1">
                ৳ {jackpot.toLocaleString('en-US')}
              </div>
              <p className="text-[11px] text-[#91A49B] mb-3">
                রিয়েল-টাইম জ্যাকপট সমস্ত প্লেয়ার বেটের সাথে বৃদ্ধি পায়।
              </p>
            </div>

            <div className="bg-[#10221A] rounded-2xl p-3 border border-[#1A2E26]">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="text-[#91A49B]">জনপ্রিয় খেলা:</span>
                <span className="text-[#00E676] font-bold">৪৪৪ স্কাই রাশ</span>
              </div>
              <button
                onClick={() => {
                  sound.playClick();
                  setActiveGameId('crash-444');
                }}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-[#FFC857] text-[#07110D] font-black text-xs hover:brightness-105 active:scale-95 transition-all shadow-md cursor-pointer"
              >
                এখনই খেলুন (Play Demo)
              </button>
            </div>
          </div>

          {/* Immersive Theme VIP Status Card */}
          <div className="px-4 py-3.5 rounded-2xl bg-gradient-to-br from-[#008F4C]/20 to-transparent border border-[#008F4C]/30 shadow-md">
            <div className="text-[10px] text-[#00E676] mb-1 font-bold uppercase tracking-wider">
              বর্তমান VIP স্তর (Current Level)
            </div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-sm font-bold text-white">VIP {user.vipLevel} Elite Member</span>
              <span className="text-xs font-mono font-bold text-[#91A49B]">{user.securityScore}%</span>
            </div>
            <div className="w-full bg-[#1A2E26] h-2 rounded-full overflow-hidden">
              <div 
                className="bg-[#00E676] h-full shadow-[0_0_8px_#00E676] transition-all duration-500"
                style={{ width: `${user.securityScore}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
