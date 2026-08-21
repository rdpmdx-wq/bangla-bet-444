import React, { useState, useEffect } from 'react';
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
  AlertCircle,
  Crown,
  UserCheck,
  User,
  ShieldAlert
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { GameEngineConfig, UserRole, UserProfile } from '../../types';
import { sound } from '../../utils/audio';
import { 
  getAllUsersFromFirestore
} from '../../services/firebaseDb';

export const AdminDashboard: React.FC = () => {
  const { 
    economyConfig, 
    updateEconomyPools, 
    gameEngineConfigs, 
    updateGameConfig, 
    auditLogs, 
    ledger,
    user,
    updateUserRole
  } = useApp();

  const [activeTab, setActiveTab] = useState<'economy' | 'games' | 'users' | 'audit'>('economy');
  
  // User list state
  const [cloudUsers, setCloudUsers] = useState<UserProfile[]>([]);
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [roleUpdateMsg, setRoleUpdateMsg] = useState<{ text: string; success: boolean } | null>(null);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);

  const fetchUsers = async () => {
    setIsLoadingUsers(true);
    const users = await getAllUsersFromFirestore();
    // make sure current user is in list if not returned
    const list = [...users];
    if (!list.some(u => u.phone === user.phone || u.id === user.id)) {
      list.unshift(user);
    }
    setCloudUsers(list);
    setIsLoadingUsers(false);
  };

  useEffect(() => {
    if (activeTab === 'users') {
      fetchUsers();
    }
  }, [activeTab]);

  const handleRoleChange = async (targetPhoneOrId: string, newRole: UserRole) => {
    sound.playClick();
    if (user.role !== 'owner') {
      sound.playError();
      setRoleUpdateMsg({ text: '⚠️ শুধুমাত্র ওনার (Owner) ব্যবহারকারীর রোল পরিবর্তন করতে পারবেন।', success: false });
      setTimeout(() => setRoleUpdateMsg(null), 3000);
      return;
    }

    const res = await updateUserRole(targetPhoneOrId, newRole);
    setRoleUpdateMsg({ text: res.message, success: res.success });
    setTimeout(() => setRoleUpdateMsg(null), 3000);
    
    // Update local cloudUsers list
    setCloudUsers(prev => prev.map(u => (u.phone === targetPhoneOrId || u.id === targetPhoneOrId) ? { ...u, role: newRole } : u));
  };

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
            { id: 'users', label: 'প্লেয়ার ও রোল ম্যানেজমেন্ট (RBAC)', icon: <Search size={16} /> },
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

        {/* Users & Role Management (RBAC) Tab */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            {/* Header & Role Guidelines */}
            <div className="bg-[#10221A] p-4 sm:p-5 rounded-2xl border border-emerald-900 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-[#FFC857] flex items-center gap-2">
                  <Crown size={18} className="text-amber-400" />
                  <span>রোল-ভিত্তিক এক্সেস কন্ট্রোল (RBAC & User Management)</span>
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  রোলসমূহ: <b className="text-amber-400">👑 ওনার (Owner)</b>, <b className="text-emerald-400">🛡️ এডমিন (Admin)</b>, <b className="text-slate-300">👤 ইউজার (User)</b>। সাধারণ ইউজাররা এডমিন প্যানেল এক্সেস করতে পারে না।
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={fetchUsers}
                  disabled={isLoadingUsers}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-400 border border-emerald-700/50 text-xs font-bold transition-all cursor-pointer"
                  title="রিফ্রেশ ইউজার লিস্ট"
                >
                  <RefreshCw size={13} className={isLoadingUsers ? 'animate-spin' : ''} />
                  <span>রিফ্রেশ</span>
                </button>
              </div>
            </div>

            {/* Notification alert */}
            {roleUpdateMsg && (
              <div className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 border ${
                roleUpdateMsg.success 
                  ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/50' 
                  : 'bg-red-950/60 text-red-300 border-red-500/50'
              }`}>
                {roleUpdateMsg.success ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                <span>{roleUpdateMsg.text}</span>
              </div>
            )}

            {/* User Search & Table */}
            <div className="bg-[#10221A] p-4 sm:p-5 rounded-2xl border border-emerald-900 space-y-4">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="relative w-full sm:w-72">
                  <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="ইউজার ফোন বা নাম খুঁজুন..."
                    value={userSearchQuery}
                    onChange={(e) => setUserSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-[#07110D] border border-emerald-900 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="text-xs text-slate-400 flex items-center gap-3">
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-400"></span> ওনার: পূর্ণ নিয়ন্ত্রণ</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-400"></span> এডমিন: ম্যানেজমেন্ট</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-slate-500"></span> ইউজার: প্লেয়ার অনলি</span>
                </div>
              </div>

              {/* Users List Grid */}
              <div className="space-y-2 max-h-72 overflow-y-auto no-scrollbar">
                {cloudUsers
                  .filter(u => 
                    u.phone.toLowerCase().includes(userSearchQuery.toLowerCase()) || 
                    u.username.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
                    u.id.toLowerCase().includes(userSearchQuery.toLowerCase())
                  )
                  .map(u => {
                    const isSelf = u.phone === user.phone || u.id === user.id;
                    return (
                      <div 
                        key={u.id || u.phone} 
                        className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${
                          isSelf 
                            ? 'bg-[#07110D] border-emerald-500/50' 
                            : 'bg-[#07110D]/70 border-emerald-950 hover:border-emerald-900'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <img 
                            src={u.avatar || user.avatar} 
                            alt="User Avatar" 
                            className="w-9 h-9 rounded-full object-cover border border-emerald-800" 
                          />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-white font-mono">{u.phone}</span>
                              {isSelf && (
                                <span className="bg-emerald-950 text-emerald-400 border border-emerald-700/60 text-[10px] font-bold px-1.5 py-0.2 rounded">
                                  আপনি (Current)
                                </span>
                              )}
                              <span className="text-slate-400 text-[11px]">({u.username})</span>
                            </div>
                            <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                              <span>ব্যালেন্স: <b className="text-[#FFC857]">৳{(u.balance || 0).toFixed(2)}</b></span>
                              <span>• VIP: <b className="text-amber-400">Lv{u.vipLevel || 1}</b></span>
                              <span>• ID: <span className="font-mono text-emerald-300">{u.id}</span></span>
                            </div>
                          </div>
                        </div>

                        {/* Role Badge and Control */}
                        <div className="flex items-center gap-2 self-end sm:self-center">
                          {/* Current Role Indicator */}
                          <div className={`px-2.5 py-1 rounded-lg border font-bold text-xs flex items-center gap-1.5 ${
                            u.role === 'owner'
                              ? 'bg-amber-400/20 text-amber-300 border-amber-400/50 shadow-[0_0_10px_rgba(251,191,36,0.2)]'
                              : u.role === 'admin'
                              ? 'bg-emerald-500/20 text-[#00E676] border-emerald-500/40'
                              : 'bg-slate-800/80 text-slate-300 border-slate-700'
                          }`}>
                            {u.role === 'owner' && <Crown size={13} className="text-amber-400" />}
                            {u.role === 'admin' && <ShieldCheck size={13} className="text-emerald-400" />}
                            {(!u.role || u.role === 'user') && <User size={13} className="text-slate-400" />}
                            <span>
                              {u.role === 'owner' ? 'ওনার (Owner)' : u.role === 'admin' ? 'এডমিন (Admin)' : 'ইউজার (User)'}
                            </span>
                          </div>

                          {/* Role Changer Dropdown (Only Owner Can Change Roles) */}
                          {user.role === 'owner' ? (
                            <select
                              value={u.role || 'user'}
                              onChange={(e) => handleRoleChange(u.phone || u.id, e.target.value as UserRole)}
                              className="bg-[#10221A] border border-emerald-700/60 rounded-lg px-2 py-1 text-xs text-white font-medium focus:outline-none focus:border-amber-400 cursor-pointer"
                            >
                              <option value="user">👤 ইউজার (User)</option>
                              <option value="admin">🛡️ এডমিন (Admin)</option>
                              <option value="owner">👑 ওনার (Owner)</option>
                            </select>
                          ) : (
                            <span className="text-[10px] text-slate-500 italic hidden sm:inline">
                              (শুধুমাত্র Owner পরিবর্তন করতে পারেন)
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>

            {/* Active User Live Ledger Inspector */}
            <div className="bg-[#10221A] p-4 sm:p-5 rounded-2xl border border-emerald-900">
              <h4 className="text-sm font-bold text-[#FFC857] mb-3 flex items-center gap-2">
                <FileText size={16} />
                <span>বর্তমান সেশনের লাইভ লেজার রেকর্ড ও ট্রানজাকশন হিস্ট্রি ({user.phone})</span>
              </h4>
              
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
                  <span className="text-slate-400 block">নিরাপত্তা স্কোর:</span>
                  <span className="font-mono font-bold text-[#00E676] text-sm">{user.securityScore}% (OK)</span>
                </div>
              </div>

              <div className="space-y-1.5 max-h-52 overflow-y-auto no-scrollbar">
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
