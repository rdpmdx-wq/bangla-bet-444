import React, { useState } from 'react';
import { 
  Wallet, 
  ArrowDownCircle, 
  ArrowUpCircle, 
  Mail, 
  ShieldCheck, 
  Volume2, 
  VolumeX, 
  Sliders, 
  Globe, 
  ChevronDown, 
  RefreshCw,
  Eye,
  EyeOff,
  Plus,
  LogOut,
  Database
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { translations } from '../utils/i18n';
import { sound } from '../utils/audio';

export const Header: React.FC = () => {
  const { 
    user, 
    language, 
    setLanguage, 
    isSoundMuted, 
    toggleSound, 
    adminMode, 
    setAdminMode,
    setIsDepositOpen,
    setIsWithdrawOpen,
    setIsPersonalCenterOpen,
    setPersonalCenterActiveTab,
    isFirebaseDiagnosticsOpen,
    setIsFirebaseDiagnosticsOpen,
    logout
  } = useApp();

  const t = translations[language];
  const [showBalance, setShowBalance] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);

  const handleRefreshBalance = () => {
    sound.playClick();
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 600);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#0C1913] border-b border-[#1A2E26] text-[#F5F7F6]">
      {/* Top micro bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-1.5 flex items-center justify-between text-xs border-b border-[#1A2E26]/60">
        {/* Language selector & sound toggle */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <button 
              onClick={() => setShowLangMenu(!showLangMenu)}
              className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-[#07110D] hover:bg-[#10221A] text-[#91A49B] hover:text-[#F5F7F6] transition-colors border border-[#1A2E26]"
            >
              <span className="w-2 h-2 rounded-full bg-[#00E676] inline-block animate-pulse"></span>
              <span className="font-semibold text-[11px]">{language === 'bn' ? 'বাংলা' : 'English'}</span>
              <ChevronDown size={12} />
            </button>

            {showLangMenu && (
              <div className="absolute left-0 mt-1 w-28 bg-[#0C1913] border border-[#1A2E26] rounded-xl shadow-2xl z-50 overflow-hidden">
                <button
                  onClick={() => { setLanguage('bn'); setShowLangMenu(false); sound.playClick(); }}
                  className={`w-full text-left px-3 py-1.5 hover:bg-[#10221A] flex items-center gap-2 text-xs ${language === 'bn' ? 'text-[#00E676] font-bold' : 'text-[#91A49B]'}`}
                >
                  <span className="w-2 h-2 rounded-full bg-[#00E676]"></span> বাংলা
                </button>
                <button
                  onClick={() => { setLanguage('en'); setShowLangMenu(false); sound.playClick(); }}
                  className={`w-full text-left px-3 py-1.5 hover:bg-[#10221A] flex items-center gap-2 text-xs ${language === 'en' ? 'text-[#00E676] font-bold' : 'text-[#91A49B]'}`}
                >
                  <Globe size={12} /> English
                </button>
              </div>
            )}
          </div>

          <button 
            onClick={toggleSound}
            title="Audio On/Off"
            className="p-1 rounded-lg bg-[#07110D] text-[#91A49B] hover:text-[#00E676] hover:bg-[#10221A] transition-colors border border-[#1A2E26]"
          >
            {isSoundMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
          </button>
        </div>

        {/* Security badge */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-[#91A49B] font-mono text-[11px]">
            <ShieldCheck size={13} className="text-[#00E676]" />
            <span className="hidden sm:inline">256-BIT SSL ENCRYPTED</span>
          </div>
        </div>
      </div>

      {/* Main branding & User actions bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-3">
        {/* Brand Logo with Immersive UI Neon Badge */}
        <div className="flex items-center gap-4">
          <a href="#" className="flex items-center gap-2.5 group">
            {/* Neon Diamond Icon from Immersive Theme */}
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-[#00E676] rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(0,230,118,0.4)] group-hover:scale-105 transition-transform shrink-0">
              <div className="w-5 h-5 sm:w-6 sm:h-6 border-4 border-[#07110D] rotate-45"></div>
            </div>
            
            <div className="flex items-baseline gap-1">
              <span className="text-xl sm:text-2xl font-black tracking-tighter text-[#00E676]">
                BANGLA<span className="text-[#FFC857]">BET</span>
              </span>
              <span className="text-xl sm:text-2xl font-black tracking-tighter text-white">
                444
              </span>
            </div>
          </a>
        </div>

        {/* User wallet balance & Financial buttons matching Immersive UI */}
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Balance Pill with Rounded-full from Immersive Theme */}
          <div className="flex items-center bg-[#07110D] border border-[#1A2E26] rounded-full px-3 sm:px-4 py-1.5 text-xs sm:text-sm shadow-inner gap-2 sm:gap-3">
            <div className="flex items-center gap-1.5">
              <span className="text-[#FFC857] text-xs sm:text-sm font-black">৳</span>
              <span className="font-mono font-bold tracking-wider text-white text-xs sm:text-sm">
                {showBalance ? user.balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '******'}
              </span>
            </div>

            <button 
              onClick={() => setShowBalance(!showBalance)} 
              className="text-[#91A49B] hover:text-[#00E676] transition-colors p-0.5"
              title="Toggle Balance Visibility"
            >
              {showBalance ? <Eye size={14} /> : <EyeOff size={14} />}
            </button>

            <button 
              onClick={handleRefreshBalance}
              className={`text-[#91A49B] hover:text-[#00E676] transition-colors p-0.5 ${isRefreshing ? 'animate-spin text-[#00E676]' : ''}`}
              title="Refresh Balance"
            >
              <RefreshCw size={14} />
            </button>

            <button
              onClick={() => { sound.playClick(); setIsDepositOpen(true); }}
              className="text-[#00E676] hover:scale-110 transition-transform ml-0.5"
              title="Quick Deposit"
            >
              <Plus size={16} className="stroke-[3]" />
            </button>
          </div>

          {/* Immersive Theme Glowing Green Deposit Button */}
          <button
            onClick={() => { sound.playClick(); setIsDepositOpen(true); }}
            className="hidden xs:flex items-center gap-1.5 bg-[#00E676] text-[#07110D] px-4 sm:px-6 py-2 rounded-xl font-black text-xs sm:text-sm shadow-[0_0_20px_rgba(0,230,118,0.3)] hover:bg-[#00c866] transition-all uppercase tracking-wide cursor-pointer active:scale-95"
          >
            <ArrowDownCircle size={16} className="text-[#07110D] stroke-[2.5]" />
            <span>{t.deposit}</span>
          </button>

          {/* Withdraw Button */}
          <button
            onClick={() => { sound.playClick(); setIsWithdrawOpen(true); }}
            className="flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-[#10221A] text-[#FFC857] hover:bg-[#1A2E26] border border-[#1A2E26] font-bold text-xs sm:text-sm active:scale-95 shadow-sm transition-all cursor-pointer"
          >
            <ArrowUpCircle size={15} />
            <span>{t.withdraw}</span>
          </button>

          {/* Mail / Notifications */}
          <button
            onClick={() => {
              sound.playClick();
              setPersonalCenterActiveTab('messages');
              setIsPersonalCenterOpen(true);
            }}
            className="relative p-2 rounded-xl bg-[#07110D] text-[#91A49B] hover:text-[#F5F7F6] hover:bg-[#10221A] border border-[#1A2E26] transition-colors"
            title="Messages"
          >
            <Mail size={16} />
            <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-sm">
              5
            </span>
          </button>

          {/* Admin Panel Access Button - Only visible if role is admin or owner */}
          {(user.role === 'admin' || user.role === 'owner') && (
            <button
              onClick={() => {
                sound.playClick();
                setAdminMode(true);
              }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-amber-500/20 to-amber-600/20 hover:from-amber-500/30 hover:to-amber-600/30 text-[#FFC857] hover:text-white border border-amber-500/50 font-bold text-xs sm:text-sm active:scale-95 shadow-[0_0_12px_rgba(255,200,87,0.15)] transition-all cursor-pointer"
              title="অ্যাডমিন প্যানেল (Admin Panel)"
            >
              <Sliders size={15} className="text-[#FFC857]" />
              <span className="font-extrabold tracking-wide">
                {user.role === 'owner' ? '👑 ওনার প্যানেল' : '🛡️ অ্যাডমিন প্যানেল'}
              </span>
            </button>
          )}

          {/* User Profile Avatar Circle matching Immersive UI */}
          <button
            onClick={() => {
              sound.playClick();
              setIsPersonalCenterOpen(true);
            }}
            className="w-9 h-9 sm:w-10 sm:h-10 bg-[#1A2E26] rounded-full border border-[#00E676] flex items-center justify-center cursor-pointer hover:scale-105 transition-transform overflow-hidden relative shadow-[0_0_10px_rgba(0,230,118,0.2)]"
            title="Personal Center"
          >
            <img 
              src={user.avatar} 
              alt="Avatar" 
              className="w-full h-full object-cover" 
            />
          </button>

          {/* Logout Button */}
          <button
            onClick={() => {
              sound.playClick();
              logout();
            }}
            className="p-2 rounded-xl bg-[#07110D] text-[#91A49B] hover:text-red-400 hover:bg-[#10221A] border border-[#1A2E26] transition-colors cursor-pointer active:scale-95"
            title="লগআউট (Logout)"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </header>
  );
};
