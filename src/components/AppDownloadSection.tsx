import React from 'react';
import { Smartphone, Download, Apple, QrCode, ShieldCheck, Zap } from 'lucide-react';
import { sound } from '../utils/audio';

export const AppDownloadSection: React.FC = () => {
  return (
    <section id="app-download-section" className="max-w-7xl mx-auto px-2 sm:px-4 py-8">
      <div className="rounded-3xl bg-gradient-to-r from-[#10221A] via-[#0C1913] to-[#07110D] border-2 border-emerald-500/30 p-6 sm:p-10 shadow-2xl relative overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Text & Feature Points */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-[#00E676] text-xs font-bold border border-emerald-500/40 mb-3">
              <Smartphone size={14} />
              <span>Bangla Bet 444 Official App</span>
            </div>

            <h2 className="text-2xl sm:text-4xl font-black text-[#F5F7F6] leading-tight mb-3">
              সেরা অভিজ্ঞতা <span className="text-[#00E676]">Bangla Bet 444 APP</span>
            </h2>

            <p className="text-xs sm:text-sm text-slate-300 mb-6 leading-relaxed">
              বিশ্বের সেরা সমন্বিত বিনোদনমূলক গেমিং প্ল্যাটফর্ম। যেকোনো স্থান থেকে কোনো ল্যাগ ছাড়া সুপার ফাস্ট ক্র্যাশ, স্লট ও লাইভ গেম উপভোগ করুন।
            </p>

            <div className="grid grid-cols-2 gap-3 mb-6 text-xs">
              <div className="flex items-center gap-2 text-emerald-300">
                <Zap size={16} className="text-[#FFC857]" />
                <span>সুপার ফাস্ট ট্রানজ্যাকশন</span>
              </div>
              <div className="flex items-center gap-2 text-emerald-300">
                <ShieldCheck size={16} className="text-[#00E676]" />
                <span>বায়োমেট্রিক ফিংগারপ্রিন্ট লগইন</span>
              </div>
              <div className="flex items-center gap-2 text-emerald-300">
                <Smartphone size={16} className="text-[#00E676]" />
                <span>লো-ডাটা সেভিং মোড</span>
              </div>
              <div className="flex items-center gap-2 text-emerald-300">
                <Zap size={16} className="text-[#FFC857]" />
                <span>তাত্ক্ষণিক নোটিফিকেশন অ্যালার্ট</span>
              </div>
            </div>

            {/* Download Buttons */}
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => {
                  sound.playCashout();
                  alert('অ্যান্ড্রয়েড APK ডাউনলোড শুরু হয়েছে (BanglaBet444_v3.2.apk)');
                }}
                className="px-5 py-3 rounded-2xl bg-gradient-to-r from-[#00E676] to-[#00C853] text-black font-extrabold text-xs sm:text-sm flex items-center gap-2.5 shadow-lg shadow-emerald-500/30 hover:brightness-110 active:scale-95 transition-all"
              >
                <Download size={18} />
                <span>অ্যান্ড্রয়েড অ্যাপ (APK)</span>
              </button>

              <button
                onClick={() => {
                  sound.playCashout();
                  alert('iOS ওয়েব অ্যাপ (PWA) প্রোফাইল প্রস্তুত হচ্ছে...');
                }}
                className="px-5 py-3 rounded-2xl bg-[#10221A] text-[#FFC857] font-extrabold text-xs sm:text-sm flex items-center gap-2.5 border border-amber-500/50 hover:bg-[#162E23] transition-all"
              >
                <Apple size={18} />
                <span>আইওএস (iOS) সংস্করণ</span>
              </button>
            </div>
          </div>

          {/* QR Code & Phone Mockup */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="bg-[#07110D] border-2 border-emerald-500/40 p-5 rounded-3xl text-center shadow-2xl">
              <div className="bg-white p-3 rounded-2xl inline-block mb-3 shadow-inner">
                {/* Simulated QR Code SVG */}
                <div className="w-36 h-36 bg-black flex items-center justify-center p-2 rounded-lg">
                  <div className="grid grid-cols-6 gap-1 w-full h-full">
                    {Array.from({ length: 36 }).map((_, i) => (
                      <div
                        key={i}
                        className={`rounded-xs ${i % 2 === 0 || i % 5 === 0 ? 'bg-white' : 'bg-transparent'}`}
                      />
                    ))}
                  </div>
                </div>
              </div>
              <div className="text-xs font-bold text-[#FFC857]">
                ক্যামেরা দিয়ে QR স্ক্যান করুন
              </div>
              <div className="text-[10px] text-slate-400 mt-1">
                Android ও iOS উভয় ডিভাইসে কাজ করে
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
