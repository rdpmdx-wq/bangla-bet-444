import React, { useState } from 'react';
import { 
  Lock, 
  Phone, 
  User, 
  Gift, 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  Zap, 
  Sparkles, 
  ArrowRight,
  Globe,
  Headphones,
  CheckCircle2,
  AlertCircle,
  Database
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { translations } from '../../utils/i18n';
import { sound } from '../../utils/audio';

export const AuthScreen: React.FC = () => {
  const { 
    login, 
    signup, 
    quickDemoLogin, 
    language, 
    setLanguage, 
    setIsSupportOpen,
    setIsFirebaseDiagnosticsOpen
  } = useApp();
  const t = translations[language];

  const [activeTab, setActiveTab] = useState<'login' | 'signup'>('login');
  const [phone, setPhone] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsLoading(true);

    sound.playClick();

    if (activeTab === 'login') {
      const res = await login(phone, password);
      setIsLoading(false);
      if (!res.success) {
        setErrorMsg(res.message);
      } else {
        setSuccessMsg(res.message);
      }
    } else {
      if (password !== confirmPassword) {
        setIsLoading(false);
        setErrorMsg('পাসওয়ার্ড দুটি মিলছে না!');
        return;
      }
      if (!agreeTerms) {
        setIsLoading(false);
        setErrorMsg('অনুগ্রহ করে শর্তাবলীতে সম্মতি জানান।');
        return;
      }
      const res = await signup(phone, username, password, referralCode);
      setIsLoading(false);
      if (!res.success) {
        setErrorMsg(res.message);
      } else {
        setSuccessMsg(res.message);
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#07110D] text-[#F5F7F6] font-sans flex flex-col justify-between relative overflow-hidden selection:bg-[#00E676] selection:text-black">
      {/* Background Ambient Glows & Grid */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#00E676]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-[#FFC857]/10 rounded-full blur-3xl pointer-events-none" />
      
      {/* Top Header Bar */}
      <header className="px-4 sm:px-8 py-3.5 flex items-center justify-between border-b border-[#1A2E26] bg-[#0C1913]/90 backdrop-blur-md z-10">
        {/* Brand Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#00E676] rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(0,230,118,0.4)]">
            <div className="w-6 h-6 border-4 border-[#07110D] rotate-45" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-xl sm:text-2xl font-black tracking-tighter text-[#00E676]">
              BANGLA<span className="text-[#FFC857]">BET</span>
            </span>
            <span className="text-xl sm:text-2xl font-black tracking-tighter text-white">
              444
            </span>
          </div>
        </div>

        {/* Right tools */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Firebase Diagnostic Trigger */}
          <button
            onClick={() => {
              sound.playClick();
              setIsFirebaseDiagnosticsOpen(true);
            }}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-950/50 hover:bg-emerald-900/60 border border-emerald-700/60 text-xs font-bold text-emerald-400 hover:text-white transition-colors cursor-pointer"
            title="ফায়ারবেস ক্লাউড স্ট্যাটাস চেক করুন"
          >
            <Database size={13} className="text-[#00E676] animate-pulse" />
            <span className="hidden xs:inline">Firebase Status</span>
          </button>

          {/* Language Selector */}
          <button
            onClick={() => {
              sound.playClick();
              setLanguage(language === 'bn' ? 'en' : 'bn');
            }}
            className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#10221A] hover:bg-[#1A2E26] border border-[#1A2E26] text-xs font-bold text-[#91A49B] hover:text-[#00E676] transition-colors"
          >
            <Globe size={13} />
            <span>{language === 'bn' ? 'বাংলা' : 'English'}</span>
          </button>

          {/* 24/7 Support Trigger */}
          <button
            onClick={() => {
              sound.playClick();
              setIsSupportOpen(true);
            }}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#10221A] hover:bg-[#1A2E26] border border-[#1A2E26] text-xs font-bold text-[#91A49B] hover:text-[#00E676] transition-colors"
          >
            <Headphones size={13} className="text-[#00E676]" />
            <span>24/7 সাপোর্ট</span>
          </button>
        </div>
      </header>

      {/* Main Authentication Container */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 z-10 my-4">
        <div className="w-full max-w-md bg-[#0C1913] border border-[#1A2E26] rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden backdrop-blur-sm">
          {/* Decorative Corner Glow */}
          <div className="absolute -top-16 -right-16 w-32 h-32 bg-[#00E676]/20 rounded-full blur-2xl pointer-events-none" />

          {/* Welcome Intro */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#00E676]/15 text-[#00E676] text-xs font-bold border border-[#00E676]/30 mb-2">
              <Sparkles size={13} />
              <span>🔥 ফায়ারবেস ক্লাউড ডেটাবেস সক্রিয়</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight">
              {activeTab === 'login' ? 'অ্যাকাউন্টে লগইন করুন' : 'নতুন অ্যাকাউন্ট খুলুন'}
            </h1>
            <p className="text-xs text-[#91A49B] mt-1">
              {activeTab === 'login' 
                ? 'আপনার রেজিস্টার্ড মোবাইল নম্বর ও পাসওয়ার্ড দিয়ে প্রবেশ করুন' 
                : 'সহজেই নিবন্ধন করে ইনস্ট্যান্ট গেমিং শুরু করুন (প্রাথমিক ব্যালেন্স ৳০)'}
            </p>
          </div>

          {/* Tabs Selector */}
          <div className="grid grid-cols-2 p-1 bg-[#07110D] border border-[#1A2E26] rounded-2xl mb-6">
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setActiveTab('login');
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className={`py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer ${
                activeTab === 'login'
                  ? 'bg-[#00E676] text-[#07110D] shadow-[0_0_15px_rgba(0,230,118,0.3)]'
                  : 'text-[#91A49B] hover:text-white'
              }`}
            >
              {t.login} (Login)
            </button>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setActiveTab('signup');
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className={`py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer ${
                activeTab === 'signup'
                  ? 'bg-[#00E676] text-[#07110D] shadow-[0_0_15px_rgba(0,230,118,0.3)]'
                  : 'text-[#91A49B] hover:text-white'
              }`}
            >
              {t.register} (Sign Up)
            </button>
          </div>

          {/* Error / Success Alerts */}
          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-red-950/60 border border-red-500/50 text-red-200 text-xs flex items-center gap-2">
              <AlertCircle size={16} className="text-red-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/50 text-emerald-200 text-xs flex items-center gap-2">
              <CheckCircle2 size={16} className="text-[#00E676] shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Auth Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Phone Number Field */}
            <div>
              <label className="block text-xs font-bold text-[#91A49B] mb-1.5">
                মোবাইল নম্বর (Phone Number)
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-3 flex items-center gap-1.5 text-xs font-bold text-[#FFC857] border-r border-[#1A2E26] pr-2 pointer-events-none">
                  <span>🇧🇩 +880</span>
                </div>
                <input
                  type="tel"
                  required
                  placeholder="17XXXXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-24 pr-4 py-2.5 rounded-xl bg-[#07110D] border border-[#1A2E26] text-white text-xs sm:text-sm font-mono placeholder-[#91A49B]/50 focus:outline-none focus:border-[#00E676]"
                />
              </div>
            </div>

            {/* Username Field (Sign Up Only) */}
            {activeTab === 'signup' && (
              <div>
                <label className="block text-xs font-bold text-[#91A49B] mb-1.5">
                  ইউজারনেম (Username)
                </label>
                <div className="relative">
                  <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#91A49B]" />
                  <input
                    type="text"
                    placeholder="e.g. Shakil_Boss444"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-[#07110D] border border-[#1A2E26] text-white text-xs sm:text-sm placeholder-[#91A49B]/50 focus:outline-none focus:border-[#00E676]"
                  />
                </div>
              </div>
            )}

            {/* Password Field */}
            <div>
              <label className="block text-xs font-bold text-[#91A49B] mb-1.5">
                পাসওয়ার্ড (Password)
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#91A49B]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="কমপক্ষে ৬ ডিজিটের পাসওয়ার্ড"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-10 py-2.5 rounded-xl bg-[#07110D] border border-[#1A2E26] text-white text-xs sm:text-sm placeholder-[#91A49B]/50 focus:outline-none focus:border-[#00E676]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#91A49B] hover:text-white"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Confirm Password Field (Sign Up Only) */}
            {activeTab === 'signup' && (
              <div>
                <label className="block text-xs font-bold text-[#91A49B] mb-1.5">
                  পাসওয়ার্ড নিশ্চিত করুন (Confirm Password)
                </label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#91A49B]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="পুনরায় পাসওয়ার্ড লিখুন"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-[#07110D] border border-[#1A2E26] text-white text-xs sm:text-sm placeholder-[#91A49B]/50 focus:outline-none focus:border-[#00E676]"
                  />
                </div>
              </div>
            )}

            {/* Referral / Promo Code (Sign Up Only) */}
            {activeTab === 'signup' && (
              <div>
                <label className="block text-xs font-bold text-[#91A49B] mb-1.5 flex items-center justify-between">
                  <span>রেফারেল কোড (ঐচ্ছিক)</span>
                  <span className="text-[#FFC857] text-[10px]">+ ৳৫০ অতিরিক্ত</span>
                </label>
                <div className="relative">
                  <Gift size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#FFC857]" />
                  <input
                    type="text"
                    placeholder="যেমন: VIP444"
                    value={referralCode}
                    onChange={(e) => setReferralCode(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-[#07110D] border border-[#1A2E26] text-white text-xs sm:text-sm font-mono placeholder-[#91A49B]/50 focus:outline-none focus:border-[#00E676]"
                  />
                </div>
              </div>
            )}

            {/* Terms checkbox for signup */}
            {activeTab === 'signup' && (
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="agree-terms"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="rounded bg-[#07110D] border-[#1A2E26] text-[#00E676] focus:ring-0 w-4 h-4 cursor-pointer"
                />
                <label htmlFor="agree-terms" className="text-xs text-[#91A49B] cursor-pointer">
                  আমি ১৮+ এবং প্ল্যাটফর্মের শর্তাবলীতে সম্মত আছি
                </label>
              </div>
            )}

            {/* Submit CTA Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-xl bg-[#00E676] text-[#07110D] font-black text-sm uppercase tracking-wider shadow-[0_0_25px_rgba(0,230,118,0.35)] hover:bg-[#00c866] active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-[#07110D] border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>{activeTab === 'login' ? 'লগইন করুন (Log In)' : 'নিবন্ধন সম্পন্ন করুন (Create Account)'}</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          {/* Security Guarantee Badges */}
          <div className="mt-5 pt-3 border-t border-[#1A2E26]/60 flex items-center justify-between text-[11px] text-[#91A49B]">
            <div className="flex items-center gap-1 text-emerald-400">
              <ShieldCheck size={14} className="text-[#00E676]" />
              <span>256-Bit SSL এনক্রিপশন</span>
            </div>
            <span>বিকাশ • নগদ • রকেট</span>
          </div>
        </div>
      </main>

      {/* Footer copyright */}
      <footer className="px-4 py-3 text-center text-xs text-[#91A49B] border-t border-[#1A2E26] bg-[#0C1913] z-10">
        <p>কপিরাইট © 2026 Bangla Bet 444. সমস্ত অধিকার সংরক্ষিত। ১৮+ দায়িত্বশীল গেমিং।</p>
      </footer>
    </div>
  );
};
