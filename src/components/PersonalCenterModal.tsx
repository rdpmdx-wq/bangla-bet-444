import React, { useState } from 'react';
import { 
  X, 
  User, 
  ArrowDownCircle, 
  ArrowUpCircle, 
  History, 
  FileText, 
  TrendingUp, 
  Gift, 
  Users, 
  Target, 
  Mail, 
  ShieldCheck, 
  CheckCircle2, 
  Circle, 
  RefreshCw, 
  Copy, 
  Check,
  AlertTriangle,
  Lock,
  Smartphone,
  CreditCard,
  LogOut,
  Sliders,
  Database
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { translations } from '../utils/i18n';
import { sound } from '../utils/audio';

export const PersonalCenterModal: React.FC = () => {
  const { 
    user, 
    language, 
    isPersonalCenterOpen, 
    setIsPersonalCenterOpen,
    personalCenterActiveTab,
    setPersonalCenterActiveTab,
    setIsDepositOpen,
    setIsWithdrawOpen,
    setAdminMode,
    updateSecurityTask,
    bindWallet,
    ledger,
    bettingRecords,
    claimReward,
    setIsFirebaseDiagnosticsOpen,
    logout
  } = useApp();

  const t = translations[language];
  const [copied, setCopied] = useState(false);
  const [bindWalletInput, setBindWalletInput] = useState('');
  const [selectedWalletType, setSelectedWalletType] = useState<'bkash' | 'nagad' | 'rocket'>('bkash');
  const [isRefreshing, setIsRefreshing] = useState(false);

  if (!isPersonalCenterOpen) return null;

  const handleCopyPhone = () => {
    sound.playClick();
    navigator.clipboard.writeText(user.phone);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRefresh = () => {
    sound.playClick();
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const handleSaveWalletBinding = () => {
    if (!bindWalletInput.trim()) {
      alert('অনুগ্রহ করে সঠিক ওয়ালেট অ্যাকাউন্ট নম্বর দিন।');
      return;
    }
    sound.playCashout();
    bindWallet(selectedWalletType, bindWalletInput);
    setBindWalletInput('');
    alert(`${selectedWalletType.toUpperCase()} অ্যাকাউন্ট সফলভাবে সংযুক্ত হয়েছে!`);
  };

  const navMenuItems = [
    { id: 'account', label: t.myAccount, icon: <User size={17} /> },
    { id: 'vip', label: 'VIP ক্লাব ও স্তর', icon: <ShieldCheck size={17} /> },
    { id: 'deposit', label: t.deposit, icon: <ArrowDownCircle size={17} /> },
    { id: 'withdraw', label: t.withdraw, icon: <ArrowUpCircle size={17} /> },
    { id: 'betting', label: t.bettingRecord, icon: <History size={17} /> },
    { id: 'records', label: t.accountRecord, icon: <FileText size={17} /> },
    { id: 'profitloss', label: t.profitLoss, icon: <TrendingUp size={17} /> },
    { id: 'reward', label: t.rewardCenter, icon: <Gift size={17} /> },
    { id: 'invite', label: t.inviteFriends, icon: <Users size={17} /> },
    { id: 'mission', label: t.mission, icon: <Target size={17} /> },
    { id: 'messages', label: t.messages, icon: <Mail size={17} /> }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#0C1913] border-2 border-emerald-500/40 rounded-3xl max-w-5xl w-full h-[90vh] max-h-[780px] shadow-2xl flex flex-col overflow-hidden text-[#F5F7F6]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 bg-[#10221A] border-b border-emerald-900/60">
          <div className="flex items-center gap-2 text-base sm:text-lg font-black text-[#00E676]">
            <User size={20} />
            <span>{t.personalCenter}</span>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              setIsPersonalCenterOpen(false);
            }}
            className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-emerald-950 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Content Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 flex-1 overflow-hidden">
          {/* Left Navigation Sidebar */}
          <div className="md:col-span-4 lg:col-span-3 bg-[#07110D] border-r border-emerald-900/50 p-2 sm:p-3 overflow-y-auto no-scrollbar">
            <div className="space-y-1">
              {navMenuItems.map((item) => {
                const isActive = personalCenterActiveTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      sound.playClick();
                      if (item.id === 'deposit') {
                        setIsDepositOpen(true);
                      } else if (item.id === 'withdraw') {
                        setIsWithdrawOpen(true);
                      } else {
                        setPersonalCenterActiveTab(item.id);
                      }
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all text-left ${
                      isActive
                        ? 'bg-gradient-to-r from-emerald-600 to-[#00E676] text-black shadow-md shadow-emerald-500/20'
                        : 'text-slate-300 hover:text-white hover:bg-[#10221A]'
                    }`}
                  >
                    <span>{item.icon}</span>
                    <span>{item.label}</span>
                  </button>
                );
              })}

              <div className="pt-2 mt-2 border-t border-[#1A2E26] space-y-1">
                <button
                  onClick={() => {
                    sound.playClick();
                    setIsFirebaseDiagnosticsOpen(true);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-emerald-400 hover:text-white bg-emerald-950/30 hover:bg-emerald-900/40 border border-emerald-700/40 transition-all text-left cursor-pointer"
                >
                  <Database size={17} className="text-[#00E676] animate-pulse" />
                  <span>ফায়ারবেস ডাটাবেস স্ট্যাটাস</span>
                </button>

                {(user.role === 'admin' || user.role === 'owner') && (
                  <button
                    onClick={() => {
                      sound.playClick();
                      setIsPersonalCenterOpen(false);
                      setAdminMode(true);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-[#FFC857] hover:text-white bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 transition-all text-left cursor-pointer"
                  >
                    <Sliders size={17} className="text-[#FFC857]" />
                    <span>{user.role === 'owner' ? '👑 ওনার প্যানেল (Owner)' : '🛡️ এডমিন প্যানেল (Admin)'}</span>
                  </button>
                )}

                <button
                  onClick={() => {
                    sound.playClick();
                    logout();
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-red-400 hover:text-white hover:bg-red-950/40 border border-red-900/30 transition-all text-left cursor-pointer active:scale-95"
                >
                  <LogOut size={17} />
                  <span>{t.logout} (লগআউট)</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Main Body View */}
          <div className="md:col-span-8 lg:col-span-9 p-4 sm:p-6 overflow-y-auto no-scrollbar bg-[#0C1913]">
            {/* Account Overview Tab */}
            {personalCenterActiveTab === 'account' && (
              <div className="space-y-4">
                {/* User Card matching screenshot 1 */}
                <div className="rounded-2xl bg-gradient-to-r from-[#10221A] to-[#162E23] border border-emerald-500/30 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <img
                      src={user.avatar}
                      alt="Avatar"
                      className="w-14 h-14 rounded-full border-2 border-[#00E676] object-cover shadow-lg"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-base sm:text-lg font-bold font-mono text-white">
                          {user.phone}
                        </span>
                        <button
                          onClick={handleCopyPhone}
                          className="text-emerald-400 hover:text-[#00E676] p-1"
                          title="Copy Phone"
                        >
                          {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                        </button>
                        <span className="bg-amber-500/20 text-[#FFC857] text-xs font-black px-2 py-0.5 rounded border border-amber-500/50">
                          VIP{user.vipLevel}
                        </span>
                        {user.role === 'owner' && (
                          <span className="bg-amber-400/25 text-amber-300 text-xs font-black px-2.5 py-0.5 rounded-full border border-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.3)]">
                            👑 ওনার (Owner)
                          </span>
                        )}
                        {user.role === 'admin' && (
                          <span className="bg-emerald-500/25 text-[#00E676] text-xs font-black px-2.5 py-0.5 rounded-full border border-emerald-500/50">
                            🛡️ এডমিন (Admin)
                          </span>
                        )}
                        {user.role === 'user' && (
                          <span className="bg-slate-800 text-slate-300 text-xs font-bold px-2 py-0.5 rounded border border-slate-700">
                            👤 প্লেয়ার (User)
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-400 mt-1">
                        আইডি: <span className="font-mono text-emerald-300">{user.id}</span>
                      </div>
                    </div>
                  </div>

                  {/* VIP Progress */}
                  <div className="bg-[#07110D]/80 p-3 rounded-xl border border-emerald-900 min-w-[180px]">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-400">VIP পয়েন্ট:</span>
                      <span className="font-mono font-bold text-[#FFC857]">{user.vipPoints}/{user.vipNextThreshold}</span>
                    </div>
                    <div className="w-full bg-emerald-950 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-amber-400 to-[#FFC857] h-full"
                        style={{ width: `${(user.vipPoints / user.vipNextThreshold) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Security Score Gauge matching screenshot 1 */}
                <div className="rounded-2xl bg-[#10221A] border border-emerald-900/60 p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <ShieldCheck size={20} className="text-[#00E676]" />
                      <span className="font-bold text-sm text-white">
                        আপনার ব্যক্তিগত তথ্য রক্ষা করুন
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-400">নিরাপত্তা স্কোর:</span>
                      <span className="font-mono font-black text-sm text-amber-400">
                        {user.securityScore}% ({user.securityScore < 60 ? 'নিম্ন' : 'উচ্চ'})
                      </span>
                    </div>
                  </div>

                  {/* Recommendation Checklist */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 text-xs">
                    <div 
                      onClick={() => updateSecurityTask('personalInfo', !user.securityTasks.personalInfo)}
                      className="p-2.5 rounded-xl bg-[#07110D] border border-emerald-900/60 flex items-center justify-between cursor-pointer hover:border-emerald-500/50"
                    >
                      <span>ব্যক্তিগত তথ্য</span>
                      {user.securityTasks.personalInfo ? <CheckCircle2 size={16} className="text-[#00E676]" /> : <Circle size={16} className="text-slate-500" />}
                    </div>

                    <div 
                      onClick={() => updateSecurityTask('loginPassword', !user.securityTasks.loginPassword)}
                      className="p-2.5 rounded-xl bg-[#07110D] border border-emerald-900/60 flex items-center justify-between cursor-pointer hover:border-emerald-500/50"
                    >
                      <span>লগইন পাসওয়ার্ড</span>
                      {user.securityTasks.loginPassword ? <CheckCircle2 size={16} className="text-[#00E676]" /> : <Circle size={16} className="text-slate-500" />}
                    </div>

                    <div 
                      onClick={() => updateSecurityTask('bankAccount', !user.securityTasks.bankAccount)}
                      className="p-2.5 rounded-xl bg-[#07110D] border border-emerald-900/60 flex items-center justify-between cursor-pointer hover:border-emerald-500/50"
                    >
                      <span>ব্যাংক হিসাব</span>
                      {user.securityTasks.bankAccount ? <CheckCircle2 size={16} className="text-[#00E676]" /> : <Circle size={16} className="text-slate-500" />}
                    </div>

                    <div 
                      onClick={() => updateSecurityTask('eWalletBind', !user.securityTasks.eWalletBind)}
                      className="p-2.5 rounded-xl bg-[#07110D] border border-emerald-900/60 flex items-center justify-between cursor-pointer hover:border-emerald-500/50"
                    >
                      <span>ই-ওয়ালেট বাঁধুন</span>
                      {user.securityTasks.eWalletBind ? <CheckCircle2 size={16} className="text-[#00E676]" /> : <Circle size={16} className="text-slate-500" />}
                    </div>

                    <div 
                      onClick={() => updateSecurityTask('transactionPassword', !user.securityTasks.transactionPassword)}
                      className="p-2.5 rounded-xl bg-[#07110D] border border-emerald-900/60 flex items-center justify-between cursor-pointer hover:border-emerald-500/50"
                    >
                      <span>লেনদেন পাসওয়ার্ড</span>
                      {user.securityTasks.transactionPassword ? <CheckCircle2 size={16} className="text-[#00E676]" /> : <Circle size={16} className="text-slate-500" />}
                    </div>
                  </div>
                </div>

                {/* Financial Summary & Actions matching screenshot 1 */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Balance Card */}
                  <div className="bg-[#10221A] p-4 rounded-2xl border border-emerald-500/30">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-slate-400">মোট ব্যালেন্স</span>
                      <button onClick={handleRefresh} className={`text-emerald-400 ${isRefreshing ? 'animate-spin' : ''}`}>
                        <RefreshCw size={14} />
                      </button>
                    </div>
                    <div className="text-2xl sm:text-3xl font-mono font-black text-[#FFC857] mb-3">
                      ৳ {user.balance.toFixed(2)}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setIsDepositOpen(true)}
                        className="flex-1 py-2 rounded-xl bg-gradient-to-r from-[#00E676] to-emerald-600 text-black font-bold text-xs hover:brightness-110"
                      >
                        ডিপোজিট
                      </button>
                      <button
                        onClick={() => setIsWithdrawOpen(true)}
                        className="flex-1 py-2 rounded-xl bg-[#FFC857] text-black font-bold text-xs hover:brightness-110"
                      >
                        উত্তোলন
                      </button>
                    </div>
                  </div>

                  {/* Turnover Card */}
                  <div className="bg-[#10221A] p-4 rounded-2xl border border-emerald-900/60 flex flex-col justify-between">
                    <div>
                      <span className="text-xs text-slate-400 block mb-1">প্রয়োজনীয় টার্নওভার</span>
                      <div className="text-xl sm:text-2xl font-mono font-bold text-amber-400">
                        ৳ {user.turnoverRequired.toFixed(2)}
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1">
                        উত্তোলনের জন্য অবশিষ্ট বাজি খেলা প্রয়োজন।
                      </p>
                    </div>
                    <div className="text-[11px] text-emerald-400">
                      সম্পন্ন টার্নওভার: ৳ {user.turnoverCompleted.toFixed(2)}
                    </div>
                  </div>
                </div>

                {/* Bind E-Wallet Section */}
                <div className="bg-[#10221A] p-4 rounded-2xl border border-emerald-900/60">
                  <h4 className="text-xs font-bold text-emerald-300 mb-2">
                    ই-ওয়ালেট বাঁধাই (bKash / Nagad / Rocket)
                  </h4>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {(['bkash', 'nagad', 'rocket'] as const).map(w => (
                      <button
                        key={w}
                        onClick={() => setSelectedWalletType(w)}
                        className={`px-3 py-1 rounded-lg text-xs font-bold uppercase ${
                          selectedWalletType === w ? 'bg-[#00E676] text-black' : 'bg-[#07110D] text-slate-300'
                        }`}
                      >
                        {w} ({user.boundWallets[w] || 'বাঁধানো হয়নি'})
                      </button>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="১১ ডিজিট মোবাইল ওয়ালেট নম্বর দিন (e.g. 01741837484)"
                      value={bindWalletInput}
                      onChange={(e) => setBindWalletInput(e.target.value)}
                      className="flex-1 px-3 py-2 rounded-xl bg-[#07110D] border border-emerald-900 text-xs text-white"
                    />
                    <button
                      onClick={handleSaveWalletBinding}
                      className="px-4 py-2 rounded-xl bg-[#00E676] text-black font-bold text-xs hover:brightness-110"
                    >
                      সংরক্ষণ
                    </button>
                  </div>
                </div>

                {/* Recent Login Info matching screenshot 1 */}
                <div className="bg-[#07110D] p-3 rounded-xl border border-emerald-950 text-xs text-slate-400 flex flex-wrap justify-between gap-2">
                  <div>শেষ লগইন সময়: <span className="text-white font-mono">{user.lastLoginTime}</span></div>
                  <div>শেষ লগইন আইপি: <span className="text-white font-mono">{user.lastLoginIp}</span></div>
                </div>
              </div>
            )}

            {/* VIP Club Tab */}
            {personalCenterActiveTab === 'vip' && (
              <div className="space-y-4">
                <div className="bg-gradient-to-r from-amber-500/20 via-[#10221A] to-emerald-500/20 p-4 sm:p-5 rounded-2xl border border-amber-500/40 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="text-xs uppercase tracking-widest text-[#FFC857] font-bold">আপনার বর্তমান স্ট্যাটাস</span>
                    <h3 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2 mt-1">
                      <span className="bg-gradient-to-r from-amber-400 to-[#FFC857] text-black px-2.5 py-0.5 rounded-lg text-sm font-black">
                        VIP {user.vipLevel}
                      </span>
                      <span>{user.vipLevel === 10 ? 'সুপ্রিম ভিআইপি গড' : user.vipLevel >= 1 ? `লেভেল ${user.vipLevel} মেম্বার` : 'সাধারণ সদস্য'}</span>
                    </h3>
                    <p className="text-xs text-slate-300 mt-1">
                      মোট ডিপোজিট: <strong className="font-mono text-emerald-400">৳ {(user.totalDeposited || 0).toLocaleString()}</strong> / পরবর্তী লক্ষ্য: <strong className="font-mono text-[#FFC857]">৳ {user.vipNextThreshold.toLocaleString()}</strong>
                    </p>
                  </div>

                  <button
                    onClick={() => setIsDepositOpen(true)}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00E676] to-emerald-600 text-black font-black text-xs shadow-lg shadow-emerald-500/30 hover:brightness-110 cursor-pointer"
                  >
                    ডিপোজিট করে VIP আপগ্রেড করুন
                  </button>
                </div>

                <div className="bg-[#10221A] rounded-2xl border border-emerald-900/80 overflow-hidden">
                  <div className="p-3 bg-[#07110D] border-b border-emerald-900 text-xs font-bold text-slate-300 flex justify-between">
                    <span>VIP স্তর ও ডিপোজিট তালিকা (Deposit Thresholds)</span>
                    <span className="text-emerald-400">সর্বনিম্ন ৳৫০০ - সর্বোচ্চ ৳৫০০,০০০</span>
                  </div>

                  <div className="overflow-x-auto no-scrollbar">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#0c1913] text-slate-400 border-b border-emerald-900/60 font-mono text-[11px]">
                        <tr>
                          <th className="py-2.5 px-3">লেভেল</th>
                          <th className="py-2.5 px-3">প্রয়োজনীয় ডিপোজিট</th>
                          <th className="py-2.5 px-3">দৈনিক রিবেট</th>
                          <th className="py-2.5 px-3">লাল খাম বৃষ্টি সুবিধা</th>
                          <th className="py-2.5 px-3">স্ট্যাটাস</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-emerald-900/40">
                        {[
                          { lvl: 'VIP 0', deposit: '৳ 0 - ৳ 499', rebate: '0.5%', perk: 'লকড (৳৫০০ ডিপোজিট প্রয়োজন)', active: user.vipLevel === 0, req: 0 },
                          { lvl: 'VIP 1', deposit: '৳ 500+', rebate: '1.0%', perk: '🧧 প্রতি ২ ঘণ্টায় লাল খাম আনলক', active: user.vipLevel === 1, req: 500 },
                          { lvl: 'VIP 2', deposit: '৳ 2,000+', rebate: '1.5%', perk: '🧧 ২ ঘণ্টা লাল খাম + দ্রুত উইথড্র', active: user.vipLevel === 2, req: 2000 },
                          { lvl: 'VIP 3', deposit: '৳ 5,000+', rebate: '2.0%', perk: '🧧 ২ ঘণ্টা লাল খাম + সাপ্তাহিক বোনাস', active: user.vipLevel === 3, req: 5000 },
                          { lvl: 'VIP 4', deposit: '৳ 15,000+', rebate: '2.5%', perk: '🧧 ২ ঘণ্টা লাল খাম + মান্থলি বোনাস', active: user.vipLevel === 4, req: 15000 },
                          { lvl: 'VIP 5', deposit: '৳ 50,000+', rebate: '3.0%', perk: '🧧 ২ ঘণ্টা লাল খাম + গোল্ডেন এগ প্রাইজ', active: user.vipLevel === 5, req: 50000 },
                          { lvl: 'VIP 6', deposit: '৳ 100,000+', rebate: '3.5%', perk: '🧧 ২ ঘণ্টা লাল খাম + বিশেষ ক্যাশব্যাক', active: user.vipLevel === 6, req: 100000 },
                          { lvl: 'VIP 7', deposit: '৳ 200,000+', rebate: '4.0%', perk: '🧧 ২ ঘণ্টা লাল খাম + ডেডিকেটেড এজেন্ট', active: user.vipLevel === 7, req: 200000 },
                          { lvl: 'VIP 8', deposit: '৳ 300,000+', rebate: '4.5%', perk: '🧧 ২ ঘণ্টা লাল খাম + সীমাহীন উইথড্র', active: user.vipLevel === 8, req: 300000 },
                          { lvl: 'VIP 9', deposit: '৳ 400,000+', rebate: '5.0%', perk: '🧧 ২ ঘণ্টা লাল খাম + ভিআইপি উপহার', active: user.vipLevel === 9, req: 400000 },
                          { lvl: 'VIP 10', deposit: '৳ 500,000+', rebate: '6.0%', perk: '👑 সুপ্রিম অল-অ্যাক্সেস ও সর্বোচ্চ রিওয়ার্ড', active: user.vipLevel === 10, req: 500000 }
                        ].map((row, idx) => (
                          <tr 
                            key={idx} 
                            className={`transition-colors ${row.active ? 'bg-amber-500/15 font-bold text-[#FFC857]' : 'hover:bg-[#10221A]/60 text-slate-300'}`}
                          >
                            <td className="py-2.5 px-3 font-mono font-bold">{row.lvl}</td>
                            <td className="py-2.5 px-3 font-mono text-emerald-400">{row.deposit}</td>
                            <td className="py-2.5 px-3 font-mono">{row.rebate}</td>
                            <td className="py-2.5 px-3 text-[11px]">{row.perk}</td>
                            <td className="py-2.5 px-3">
                              {row.active ? (
                                <span className="bg-[#00E676] text-black text-[10px] font-black px-2 py-0.5 rounded-full">
                                  বর্তমান স্তর
                                </span>
                              ) : (user.totalDeposited || 0) >= row.req ? (
                                <span className="text-emerald-400 text-[10px]">আনলকড ✓</span>
                              ) : (
                                <span className="text-slate-500 text-[10px]">লকড</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Betting Record Tab */}
            {personalCenterActiveTab === 'betting' && (
              <div>
                <h3 className="text-base font-bold text-[#00E676] mb-3">বেটিং রেকর্ড ইতিহাস</h3>
                {bettingRecords.length === 0 ? (
                  <div className="text-center py-10 text-slate-500 text-xs">
                    এখনও কোনো বেটিং রেকর্ড তৈরি হয়নি। খেলা শুরু করুন!
                  </div>
                ) : (
                  <div className="space-y-2">
                    {bettingRecords.map(rec => (
                      <div key={rec.id} className="p-3 rounded-xl bg-[#10221A] border border-emerald-900 flex items-center justify-between text-xs">
                        <div>
                          <div className="font-bold text-white">{rec.gameName}</div>
                          <div className="text-[11px] text-slate-400">{rec.timestamp} • {rec.roundDetails}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-mono text-slate-300">বাজি: ৳{rec.betAmount}</div>
                          <div className={`font-mono font-bold ${rec.profit > 0 ? 'text-[#00E676]' : 'text-red-400'}`}>
                            {rec.profit > 0 ? `+৳${rec.payoutAmount}` : `-৳${rec.betAmount}`}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Account Records / Double Entry Ledger */}
            {personalCenterActiveTab === 'records' && (
              <div>
                <h3 className="text-base font-bold text-[#00E676] mb-3">অ্যাকাউন্ট ট্রানজ্যাকশন লেজার (Double Entry)</h3>
                <div className="space-y-2">
                  {ledger.map(entry => (
                    <div key={entry.id} className="p-3 rounded-xl bg-[#10221A] border border-emerald-900 flex items-center justify-between text-xs">
                      <div>
                        <div className="font-bold text-white">{entry.description}</div>
                        <div className="text-[11px] text-slate-400">{entry.timestamp} • Ref: {entry.referenceId}</div>
                      </div>
                      <div className="text-right">
                        <div className={`font-mono font-bold ${entry.amount >= 0 ? 'text-[#00E676]' : 'text-amber-400'}`}>
                          {entry.amount >= 0 ? `+৳${entry.amount}` : `-৳${Math.abs(entry.amount)}`}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          ব্যালেন্স: ৳{entry.balanceAfter.toFixed(2)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Reward Center */}
            {personalCenterActiveTab === 'reward' && (
              <div className="space-y-4">
                <h3 className="text-base font-bold text-[#FFC857]">পুরস্কার ও রিওয়ার্ড কেন্দ্র</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-[#10221A] p-4 rounded-2xl border border-amber-500/40">
                    <Gift size={24} className="text-[#FFC857] mb-2" />
                    <h4 className="font-bold text-sm text-white">দৈনিক সাইন-ইন উপহার</h4>
                    <p className="text-xs text-slate-400 my-1">আজকের সাইন-ইন সম্পন্ন করে ৫০ টাকা বোনাস নিন!</p>
                    <button
                      onClick={() => claimReward(50, 'bonus', 'দৈনিক সাইন-ইন বোনাস গৃহীত')}
                      className="mt-2 w-full py-2 bg-gradient-to-r from-amber-400 to-[#FFC857] text-black font-bold text-xs rounded-xl"
                    >
                      ৳ ৫০ বোনাস গ্রহণ করুন
                    </button>
                  </div>

                  <div className="bg-[#10221A] p-4 rounded-2xl border border-emerald-500/40">
                    <Target size={24} className="text-[#00E676] mb-2" />
                    <h4 className="font-bold text-sm text-white">VIP লেভেল আপ প্রাইজ</h4>
                    <p className="text-xs text-slate-400 my-1">VIP2 অর্জনের জন্য বিশেষ উপহার!</p>
                    <button
                      onClick={() => claimReward(200, 'bonus', 'VIP2 লেভেল আপ রিওয়ার্ড')}
                      className="mt-2 w-full py-2 bg-gradient-to-r from-[#00E676] to-emerald-600 text-black font-bold text-xs rounded-xl"
                    >
                      ৳ ২০০ রিওয়ার্ড নিন
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Invite Friends */}
            {personalCenterActiveTab === 'invite' && (
              <div className="space-y-4">
                <h3 className="text-base font-bold text-[#00E676]">বন্ধুদের আমন্ত্রণ জানান ও উপার্জন করুন</h3>
                <div className="bg-[#10221A] p-4 rounded-2xl border border-emerald-900">
                  <p className="text-xs text-slate-300 mb-3">
                    আপনার রেফারেল লিংক বন্ধুদের সাথে শেয়ার করুন। প্রতিটি সক্রিয় রেফারেলে পান সর্বোচ্চ ১৭৭৭ টাকা বোনাস!
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      readOnly
                      value={`https://banglabet444.com/register?ref=${user.phone}`}
                      className="flex-1 px-3 py-2 bg-[#07110D] border border-emerald-900 rounded-xl text-xs font-mono text-emerald-300"
                    />
                    <button
                      onClick={() => {
                        sound.playClick();
                        navigator.clipboard.writeText(`https://banglabet444.com/register?ref=${user.phone}`);
                        alert('রেফারেল লিংক কপি হয়েছে!');
                      }}
                      className="px-4 py-2 bg-[#00E676] text-black font-bold text-xs rounded-xl"
                    >
                      কপি করুন
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Messages Inbox */}
            {personalCenterActiveTab === 'messages' && (
              <div className="space-y-3">
                <h3 className="text-base font-bold text-[#00E676]">অভ্যন্তরীণ বার্তা ও নোটিশ</h3>
                {[
                  { title: 'সিস্টেম মেইনটেন্যান্স সম্পন্ন', date: '2026-08-19 10:00', desc: 'Bangla Bet 444 প্ল্যাটফর্মের সার্ভার আপডেট ও অপ্টিমাইজেশন সফলভাবে সম্পন্ন হয়েছে।' },
                  { title: 'স্বাগতম বোনাস যোগ হয়েছে', date: '2026-08-18 18:30', desc: 'আপনার একাউন্টে স্বাগতম বোনাস যোগ করা হয়েছে। গেম খেলে উপভোগ করুন!' },
                  { title: 'নিরাপত্তা সতর্কতা', date: '2026-08-17 14:15', desc: 'কখনই কারো সাথে আপনার ট্রানজ্যাকশন পিন বা পাসওয়ার্ড শেয়ার করবেন না।' }
                ].map((msg, i) => (
                  <div key={i} className="p-3.5 rounded-xl bg-[#10221A] border border-emerald-900">
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-bold text-sm text-white">{msg.title}</span>
                      <span className="text-[11px] text-slate-400 font-mono">{msg.date}</span>
                    </div>
                    <p className="text-xs text-slate-300">{msg.desc}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
