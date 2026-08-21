import React from 'react';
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
  ArrowLeft,
  LogOut,
  Database
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { sound } from '../../utils/audio';

export const AdminHeader: React.FC = () => {
  const { user, setAdminMode, logout, setIsFirebaseDiagnosticsOpen } = useApp();

  return (
    <header className="sticky top-0 z-50 bg-[#0C1913] border-b border-[#1A2E26] text-[#F5F7F6] shadow-lg">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* Admin Brand Identity */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center text-[#07110D] font-black shadow-[0_0_15px_rgba(255,200,87,0.4)]">
            <Sliders size={22} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg sm:text-xl font-black tracking-tight text-white">
                BANGLA<span className="text-[#FFC857]">BET</span> 444
              </span>
              <span className={`px-2 py-0.5 rounded-md border text-[10px] font-black uppercase tracking-wider ${
                user.role === 'owner' 
                  ? 'bg-amber-400/20 text-amber-300 border-amber-400/50 shadow-[0_0_10px_rgba(251,191,36,0.3)]' 
                  : 'bg-emerald-500/20 text-[#00E676] border-emerald-500/40'
              }`}>
                {user.role === 'owner' ? '👑 Owner Control' : '🛡️ Admin Control'}
              </span>
            </div>
            <div className="text-[11px] text-emerald-400 flex items-center gap-1.5 font-medium">
              <ShieldCheck size={12} className="text-[#00E676]" />
              <span>
                লগইন ইউজার: <b className="text-white">{user.username}</b> ({user.role === 'owner' ? 'ওনার' : 'এডমিন'})
              </span>
            </div>
          </div>
        </div>

        {/* Exit Admin & Return to Lobby */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              sound.playClick();
              setAdminMode(false);
            }}
            className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl bg-[#00E676] text-[#07110D] font-black text-xs sm:text-sm hover:bg-[#00c866] transition-all shadow-[0_0_15px_rgba(0,230,118,0.3)] cursor-pointer active:scale-95"
          >
            <ArrowLeft size={16} className="stroke-[2.5]" />
            <span>লবিতে ফিরে যান (Exit Admin)</span>
          </button>

          <button
            onClick={() => {
              sound.playClick();
              logout();
            }}
            className="p-2 rounded-xl bg-[#10221A] text-red-400 hover:text-white hover:bg-red-950/50 border border-red-900/40 transition-colors cursor-pointer active:scale-95"
            title="লগআউট"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </header>
  );
};
