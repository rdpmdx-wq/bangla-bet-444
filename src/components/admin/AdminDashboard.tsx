import React, { useState } from 'react';
import { 
  Sliders, 
  ShieldCheck, 
  Coins, 
  FileText, 
  Activity, 
  Save, 
  RefreshCw, 
  ToggleLeft, 
  ToggleRight, 
  Search,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { GameEngineConfig } from '../../types';
import { sound } from '../../utils/audio';

export const AdminDashboard: React.FC = () => {
  const { 
    economyConfig, 
    updateEconomyPools, 
    gameEngineConfigs, 
    updateGameConfig, 
    auditLogs, 
    ledger,
    user 
  } = useApp();

  const [activeTab, setActiveTab] = useState<'economy' | 'games' | 'users' | 'audit'>('economy');

  // Economy state
  const [playerPool, setPlayerPool] = useState<number>(economyConfig.playerPoolPercent);
  const operatorPool = 100 - playerPool;

  const [adminName, setAdminName] = useState<string>('SUPER_ADMIN_NUR');
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);

  // Handle Save Economy
  const handleSaveEconomy = () => {
    sound.playClick();
    updateEconomyPools(playerPool, operatorPool, adminName);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  return (
    <div className="max-w-7xl mx-auto px-2 sm:px-4 py-6">
      <div className="rounded-3xl bg-[#0C1913] border-2 border-amber-500/50 p-4 sm:p-7 shadow-2xl text-[#F5F7F6]">
        {/* Admin Header */}
        <div className="flex flex-wrap items-center justify-between border-b border-amber-500/30 pb-4 mb-6 gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/20 text-[#FFC857] border border-amber-500/40">
              <Sliders size={24} />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-[#FFC857] tracking-tight">
                BANGLA BET 444 • MASTER ADMIN CONTROL
              </h2>
              <p className="text-xs text-emerald-300">
                সার্ভার-অথরিটেটিভ গেম ইঞ্জিন, ইকোনমি পুল ও লেজার অডিট কনফিগারেশন
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-[#10221A] px-3 py-1.5 rounded-xl border border-emerald-900 text-xs">
            <span className="text-slate-400">লগইন এডমিন:</span>
            <span className="font-mono font-bold text-amber-400">{adminName}</span>
            <span className="w-2 h-2 rounded-full bg-[#00E676] animate-pulse" />
          </div>
        </div>

        {/* Admin Nav Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-emerald-900/50 pb-3 mb-6">
          {[
            { id: 'economy', label: 'ইকোনমি ও পুল ম্যানেজমেন্ট', icon: <Coins size={16} /> },
            { id: 'games', label: 'গেম ইঞ্জিন ও RTP কনফিগ', icon: <Activity size={16} /> },
            { id: 'users', label: 'প্লেয়ার ও লেজার ইন্সপেক্টর', icon: <Search size={16} /> },
            { id: 'audit', label: 'সিস্টেম অডিট ট্রেইল', icon: <FileText size={16} /> }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => { sound.playClick(); setActiveTab(tab.id as any); }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-amber-400 to-[#FFC857] text-black shadow-lg shadow-amber-500/20 font-extrabold'
                  : 'bg-[#10221A] text-slate-300 hover:text-white border border-emerald-900/60'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Economy & Pools Tab */}
        {activeTab === 'economy' && (
          <div className="space-y-6">
            <div className="bg-[#10221A] p-5 sm:p-6 rounded-2xl border border-emerald-900">
              <h3 className="text-base font-bold text-[#FFC857] mb-2 flex items-center gap-2">
                <Coins size={18} />
                <span>মাস্টার ইকোনমি পুল ডিস্ট্রিবিউশন (Player Pool + Operator Pool = 100%)</span>
              </h3>
              <p className="text-xs text-slate-300 mb-6 leading-relaxed">
                প্লেয়ার পুল এবং অপারেটর পুলের শতকরা অনুপাত কনফিগার করুন। প্লেয়ার পুল বাড়ালে খেলোয়াড়দের গড় জয় এবং জ্যাকপট ফ্রিকোয়েন্সি বৃদ্ধি পায়।
              </p>

              {/* Slider Control */}
              <div className="space-y-4 max-w-xl mb-6">
                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span className="text-[#00E676]">প্লেয়ার পুল (Player Pool): {playerPool}%</span>
                    <span className="text-[#FFC857]">অপারেটর পুল (Operator Pool): {operatorPool}%</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="90"
                    step="1"
                    value={playerPool}
                    onChange={(e) => setPlayerPool(parseInt(e.target.value))}
                    className="w-full h-3 bg-emerald-950 rounded-lg appearance-none cursor-pointer accent-[#00E676]"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="bg-[#07110D] p-3 rounded-xl border border-emerald-900">
                    <span className="text-[10px] text-slate-400 block">প্লেয়ার RTP পুল</span>
                    <span className="text-lg font-mono font-black text-[#00E676]">{playerPool}%</span>
                  </div>
                  <div className="bg-[#07110D] p-3 rounded-xl border border-emerald-900">
                    <span className="text-[10px] text-slate-400 block">হাউস এজ (House Edge)</span>
                    <span className="text-lg font-mono font-black text-amber-400">{(100 - playerPool).toFixed(1)}%</span>
                  </div>
                  <div className="bg-[#07110D] p-3 rounded-xl border border-emerald-900">
                    <span className="text-[10px] text-slate-400 block">কনফিগ ভার্সন</span>
                    <span className="text-lg font-mono font-black text-white">v{economyConfig.version}</span>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={handleSaveEconomy}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#00E676] to-emerald-600 text-black font-extrabold text-xs sm:text-sm hover:brightness-110 active:scale-95 transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/20"
              >
                <Save size={16} />
                <span>কনফিগারেশন সংরক্ষণ করুন (Save Config)</span>
              </button>

              {savedSuccess && (
                <div className="mt-3 text-xs text-[#00E676] font-bold flex items-center gap-1.5">
                  <CheckCircle size={15} />
                  <span>ইকোনমি পুল সফলভাবে আপডেট ও অডিট ট্রেইলে সংরক্ষিত হয়েছে!</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Games Engine Tab */}
        {activeTab === 'games' && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-[#FFC857]">গেম ইঞ্জিন ও গণিত নিয়ন্ত্রণ</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(Object.values(gameEngineConfigs) as GameEngineConfig[]).map(g => (
                <div key={g.gameId} className="bg-[#10221A] p-4 rounded-2xl border border-emerald-900 space-y-3">
                  <div className="flex items-center justify-between border-b border-emerald-900/60 pb-2">
                    <span className="font-bold text-sm text-white">{g.name}</span>
                    <button
                      onClick={() => {
                        sound.playClick();
                        updateGameConfig(g.gameId, { isEnabled: !g.isEnabled });
                      }}
                      className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                        g.isEnabled ? 'bg-emerald-500/20 text-[#00E676] border border-emerald-500/40' : 'bg-red-500/20 text-red-400 border border-red-500/40'
                      }`}
                    >
                      {g.isEnabled ? 'সক্রিয় (Active)' : 'নিষ্ক্রিয় (Disabled)'}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="text-slate-400 block mb-1">RTP শতকরা হার (%):</label>
                      <input
                        type="number"
                        step="0.1"
                        value={g.rtp}
                        onChange={(e) => updateGameConfig(g.gameId, { rtp: parseFloat(e.target.value) || 96 })}
                        className="w-full px-2 py-1.5 bg-[#07110D] border border-emerald-900 rounded font-mono text-white"
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-1">ভোলাটিলিটি (Volatility):</label>
                      <select
                        value={g.volatility}
                        onChange={(e) => updateGameConfig(g.gameId, { volatility: e.target.value as any })}
                        className="w-full px-2 py-1.5 bg-[#07110D] border border-emerald-900 rounded text-white"
                      >
                        <option value="Low">Low (কম ঝুঁকি)</option>
                        <option value="Medium">Medium (মাঝারি)</option>
                        <option value="High">High (উচ্চ ঝুঁকি)</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-1">সর্বনিম্ন বাজি (৳):</label>
                      <input
                        type="number"
                        value={g.minBet}
                        onChange={(e) => updateGameConfig(g.gameId, { minBet: parseInt(e.target.value) || 5 })}
                        className="w-full px-2 py-1.5 bg-[#07110D] border border-emerald-900 rounded font-mono text-white"
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-1">সর্বোচ্চ বাজি (৳):</label>
                      <input
                        type="number"
                        value={g.maxBet}
                        onChange={(e) => updateGameConfig(g.gameId, { maxBet: parseInt(e.target.value) || 50000 })}
                        className="w-full px-2 py-1.5 bg-[#07110D] border border-emerald-900 rounded font-mono text-white"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Users & Ledger Inspector Tab */}
        {activeTab === 'users' && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-[#FFC857]">প্লেয়ার প্রোফাইল ও লেজার ইন্সপেক্টর</h3>
            <div className="bg-[#10221A] p-4 rounded-2xl border border-emerald-900">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs mb-4">
                <div className="bg-[#07110D] p-3 rounded-xl border border-emerald-900">
                  <span className="text-slate-400 block">প্লেয়ার নম্বর:</span>
                  <span className="font-mono font-bold text-white text-sm">{user.phone}</span>
                </div>
                <div className="bg-[#07110D] p-3 rounded-xl border border-emerald-900">
                  <span className="text-slate-400 block">বর্তমান ব্যালেন্স:</span>
                  <span className="font-mono font-bold text-[#FFC857] text-sm">৳ {user.balance.toFixed(2)}</span>
                </div>
                <div className="bg-[#07110D] p-3 rounded-xl border border-emerald-900">
                  <span className="text-slate-400 block">অবশিষ্ট টার্নওভার:</span>
                  <span className="font-mono font-bold text-amber-400 text-sm">৳ {user.turnoverRequired.toFixed(2)}</span>
                </div>
                <div className="bg-[#07110D] p-3 rounded-xl border border-emerald-900">
                  <span className="text-slate-400 block">নিরাপত্তা স্তর:</span>
                  <span className="font-mono font-bold text-[#00E676] text-sm">{user.securityScore}% (OK)</span>
                </div>
              </div>

              <h4 className="text-xs font-bold text-slate-300 mb-2">সাম্প্রতিক লেজার লেনদেন:</h4>
              <div className="space-y-1.5 max-h-60 overflow-y-auto no-scrollbar">
                {ledger.map(entry => (
                  <div key={entry.id} className="p-2.5 rounded-xl bg-[#07110D] border border-emerald-950 flex justify-between items-center text-xs">
                    <div>
                      <span className="font-semibold text-white">{entry.description}</span>
                      <div className="text-[10px] text-slate-400">{entry.timestamp} • Ref: {entry.referenceId}</div>
                    </div>
                    <div className="font-mono font-bold text-right">
                      <div className={entry.amount >= 0 ? 'text-[#00E676]' : 'text-amber-400'}>
                        {entry.amount >= 0 ? `+৳${entry.amount}` : `-৳${Math.abs(entry.amount)}`}
                      </div>
                      <div className="text-[10px] text-slate-500">ব্যালেন্স: ৳{entry.balanceAfter.toFixed(2)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Audit Trail Tab */}
        {activeTab === 'audit' && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-[#FFC857]">সিস্টেম অডিট ট্রেইল ও অ্যাডমিন অ্যাকশন লগ</h3>
            <div className="space-y-2 max-h-96 overflow-y-auto no-scrollbar">
              {auditLogs.map(log => (
                <div key={log.id} className="bg-[#10221A] p-3 rounded-xl border border-emerald-900 text-xs">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-[#00E676]">{log.action}</span>
                    <span className="font-mono text-slate-400 text-[11px]">{log.timestamp}</span>
                  </div>
                  <div className="text-slate-300 text-[11px]">
                    অ্যাডমিন: <span className="font-mono text-amber-400">{log.adminUser}</span> | টার্গেট: <span className="text-white">{log.target}</span>
                  </div>
                  <div className="mt-1 p-1.5 bg-[#07110D] rounded border border-emerald-950 text-[10px] font-mono text-slate-300">
                    পূর্ববর্তী: {log.oldValue} ➔ নতুন: {log.newValue}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
