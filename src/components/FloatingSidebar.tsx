import React from 'react';
import { 
  Headphones, 
  Send, 
  Phone, 
  ArrowUp, 
  Gift, 
  Sparkles,
  Sliders
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { sound } from '../utils/audio';

export const FloatingSidebar: React.FC = () => {
  const { user, setIsSupportOpen, setIsRedEnvelopeOpen, setAdminMode } = useApp();

  const scrollToTop = () => {
    sound.playClick();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRedPacketClick = () => {
    sound.playClick();
    setIsRedEnvelopeOpen(true);
  };

  return (
    <aside aria-label="Customer Support & Quick Actions" className="fixed right-3 bottom-6 z-40 flex flex-col items-center gap-2.5">
      {/* Floating Red Packet / Lucky Envelope */}
      <button
        onClick={handleRedPacketClick}
        className="group relative flex flex-col items-center bg-gradient-to-b from-red-600 to-red-800 text-white p-2.5 rounded-2xl shadow-xl shadow-red-600/30 border-2 border-[#FFC857] hover:scale-110 active:scale-95 transition-transform animate-bounce cursor-pointer"
        title="Claim Lucky Red Packet"
      >
        <span className="text-2xl">🧧</span>
        <span className="text-[10px] font-black text-[#FFC857] uppercase tracking-tighter">
          লাল খাম
        </span>
        <span className="absolute -top-1 -right-1 w-3 h-3 bg-[#00E676] rounded-full border-2 border-black animate-ping" />
      </button>

      {/* 24/7 Live Customer Service */}
      <button
        onClick={() => {
          sound.playClick();
          setIsSupportOpen(true);
        }}
        className="p-3 rounded-2xl bg-[#00E676] text-[#07110D] shadow-[0_0_20px_rgba(0,230,118,0.3)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
        title="24/7 Live Chat Support"
      >
        <Headphones size={20} className="fill-[#07110D]" />
      </button>

      {/* Telegram Channel */}
      <a
        href="https://t.me/banglabet444_official"
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => sound.playClick()}
        className="p-3 rounded-2xl bg-[#0088cc] text-white shadow-lg hover:scale-105 transition-transform border border-white/10"
        title="Official Telegram"
      >
        <Send size={18} />
      </a>

      {/* WhatsApp Agent */}
      <a
        href="https://wa.me/8801741837484"
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => sound.playClick()}
        className="p-3 rounded-2xl bg-[#25D366] text-black shadow-lg hover:scale-105 transition-transform border border-white/10"
        title="Official WhatsApp Support"
      >
        <Phone size={18} className="fill-black" />
      </a>

      {/* Admin Panel Floating Button - Accessible ONLY by admin and owner */}
      {(user.role === 'admin' || user.role === 'owner') && (
        <button
          onClick={() => {
            sound.playClick();
            setAdminMode(true);
          }}
          className="p-3 rounded-2xl bg-amber-500/20 text-[#FFC857] hover:bg-amber-500 hover:text-black border border-amber-500/60 shadow-[0_0_15px_rgba(255,200,87,0.25)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
          title={user.role === 'owner' ? 'Owner Control Panel' : 'Admin Control Panel'}
        >
          <Sliders size={18} />
        </button>
      )}

      {/* Back to Top */}
      <button
        onClick={scrollToTop}
        className="p-2.5 rounded-xl bg-[#0C1913] text-[#91A49B] hover:text-[#00E676] hover:bg-[#10221A] border border-[#1A2E26] shadow-md transition-colors"
        title="Scroll to Top"
      >
        <ArrowUp size={16} />
      </button>
    </aside>
  );
};
