import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  UserProfile, 
  LedgerEntry, 
  BettingRecord, 
  GameCategory, 
  AdminEconomyConfig, 
  AuditLog, 
  GameEngineConfig, 
  Language,
  TransactionType
} from '../types';
import { INITIAL_GAMES } from '../data/mockData';
import { sound } from '../utils/audio';

interface AppContextType {
  user: UserProfile;
  language: Language;
  setLanguage: (lang: Language) => void;
  activeCategory: GameCategory;
  setActiveCategory: (cat: GameCategory) => void;
  activeGameId: string | null;
  setActiveGameId: (id: string | null) => void;
  isSoundMuted: boolean;
  toggleSound: () => void;
  
  // Ledger & Betting
  ledger: LedgerEntry[];
  bettingRecords: BettingRecord[];
  
  // Financial Actions
  processDeposit: (amount: number, method: string, trxId: string, senderNumber: string) => Promise<{ success: boolean; message: string }>;
  processWithdraw: (amount: number, method: string, targetAccount: string) => Promise<{ success: boolean; message: string }>;
  recordBet: (gameId: string, gameName: string, category: GameCategory, amount: number, roundDetails: string) => { success: boolean; error?: string };
  recordWin: (gameId: string, gameName: string, category: GameCategory, betAmount: number, payoutAmount: number, multiplier: number, roundDetails: string) => void;
  claimReward: (amount: number, type: TransactionType, desc: string) => void;
  
  // Profile & Security
  updateSecurityTask: (taskKey: keyof UserProfile['securityTasks'], value: boolean) => void;
  bindWallet: (method: 'bkash' | 'nagad' | 'rocket', account: string) => void;
  
  // Admin & Economy
  adminMode: boolean;
  setAdminMode: (open: boolean) => void;
  economyConfig: AdminEconomyConfig;
  gameEngineConfigs: Record<string, GameEngineConfig>;
  auditLogs: AuditLog[];
  updateEconomyPools: (playerPercent: number, operatorPercent: number, adminUser?: string) => void;
  updateGameConfig: (gameId: string, newConfig: Partial<GameEngineConfig>, adminUser?: string) => void;
  
  // Modals
  isPersonalCenterOpen: boolean;
  setIsPersonalCenterOpen: (open: boolean) => void;
  personalCenterActiveTab: string;
  setPersonalCenterActiveTab: (tab: string) => void;
  isDepositOpen: boolean;
  setIsDepositOpen: (open: boolean) => void;
  isWithdrawOpen: boolean;
  setIsWithdrawOpen: (open: boolean) => void;
  isGoldenEggOpen: boolean;
  setIsGoldenEggOpen: (open: boolean) => void;
  isLuckyWheelOpen: boolean;
  setIsLuckyWheelOpen: (open: boolean) => void;
  isSupportOpen: boolean;
  setIsSupportOpen: (open: boolean) => void;
  redPacketPrize: number | null;
  setRedPacketPrize: (prize: number | null) => void;
}

const INITIAL_USER: UserProfile = {
  id: 'usr_741837484',
  phone: '1741837484',
  username: 'BanglaKing444',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
  vipLevel: 2,
  vipPoints: 1450,
  vipNextThreshold: 3000,
  joinDate: '2026-01-21',
  lastLoginTime: '2026-08-19 14:02:25',
  lastLoginIp: '37.111.224.157',
  balance: 537.50,
  turnoverRequired: 4.40,
  turnoverCompleted: 15.60,
  securityScore: 57,
  securityTasks: {
    personalInfo: false,
    loginPassword: true,
    bankAccount: false,
    eWalletBind: true,
    transactionPassword: true
  },
  boundWallets: {
    bkash: '01741837484',
    nagad: '01741837484'
  }
};

const INITIAL_ECONOMY: AdminEconomyConfig = {
  playerPoolPercent: 50,
  operatorPoolPercent: 50,
  houseEdgePercent: 3.0,
  lastUpdated: '2026-08-19 12:00:00',
  updatedBy: 'SUPER_ADMIN_NUR',
  version: 1
};

const AppContext = createContext<AppContextType | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('bn');
  const [activeCategory, setActiveCategory] = useState<GameCategory>('hot');
  const [activeGameId, setActiveGameId] = useState<string | null>(null);
  const [isSoundMuted, setIsSoundMuted] = useState<boolean>(false);
  const [adminMode, setAdminMode] = useState<boolean>(false);

  // Modals state
  const [isPersonalCenterOpen, setIsPersonalCenterOpen] = useState(false);
  const [personalCenterActiveTab, setPersonalCenterActiveTab] = useState('account');
  const [isDepositOpen, setIsDepositOpen] = useState(false);
  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
  const [isGoldenEggOpen, setIsGoldenEggOpen] = useState(false);
  const [isLuckyWheelOpen, setIsLuckyWheelOpen] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [redPacketPrize, setRedPacketPrize] = useState<number | null>(null);

  // User profile
  const [user, setUser] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem('nurbet_user_state');
      return saved ? JSON.parse(saved) : INITIAL_USER;
    } catch {
      return INITIAL_USER;
    }
  });

  // Double entry ledger
  const [ledger, setLedger] = useState<LedgerEntry[]>(() => {
    try {
      const saved = localStorage.getItem('nurbet_ledger_state');
      if (saved) return JSON.parse(saved);
      return [
        {
          id: 'TXN-9021',
          timestamp: '2026-08-19 13:45:10',
          type: 'deposit',
          amount: 500,
          balanceBefore: 37.50,
          balanceAfter: 537.50,
          description: 'বিকাশ ডিপোজিট সফল (TrxID: 9X2901LA)',
          referenceId: 'DEP-89012',
          status: 'completed'
        }
      ];
    } catch {
      return [];
    }
  });

  // Betting Records
  const [bettingRecords, setBettingRecords] = useState<BettingRecord[]>(() => {
    try {
      const saved = localStorage.getItem('nurbet_betting_records');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Economy Config
  const [economyConfig, setEconomyConfig] = useState<AdminEconomyConfig>(() => {
    try {
      const saved = localStorage.getItem('nurbet_economy_config');
      return saved ? JSON.parse(saved) : INITIAL_ECONOMY;
    } catch {
      return INITIAL_ECONOMY;
    }
  });

  // Game Engine Configs
  const [gameEngineConfigs, setGameEngineConfigs] = useState<Record<string, GameEngineConfig>>(() => {
    const initialMap: Record<string, GameEngineConfig> = {};
    INITIAL_GAMES.forEach(g => {
      initialMap[g.id] = {
        gameId: g.id,
        name: g.name,
        rtp: g.rtp,
        volatility: g.volatility as 'Low' | 'Medium' | 'High',
        minBet: g.minBet,
        maxBet: g.maxBet,
        isEnabled: true,
        isDemoMode: false,
        maxMultiplier: 10000
      };
    });
    try {
      const saved = localStorage.getItem('nurbet_game_engine_configs');
      return saved ? JSON.parse(saved) : initialMap;
    } catch {
      return initialMap;
    }
  });

  // Audit Logs
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    try {
      const saved = localStorage.getItem('nurbet_audit_logs');
      if (saved) return JSON.parse(saved);
      return [
        {
          id: 'AUD-001',
          timestamp: '2026-08-19 12:00:00',
          adminUser: 'SUPER_ADMIN_NUR',
          action: 'POOL_DISTRIBUTION_UPDATE',
          target: 'ECONOMY_CORE',
          oldValue: 'Player 40% / Operator 60%',
          newValue: 'Player 50% / Operator 50%',
          ipAddress: '103.145.23.8'
        }
      ];
    } catch {
      return [];
    }
  });

  // Auto-sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('nurbet_user_state', JSON.stringify(user));
      localStorage.setItem('nurbet_ledger_state', JSON.stringify(ledger));
      localStorage.setItem('nurbet_betting_records', JSON.stringify(bettingRecords));
      localStorage.setItem('nurbet_economy_config', JSON.stringify(economyConfig));
      localStorage.setItem('nurbet_game_engine_configs', JSON.stringify(gameEngineConfigs));
      localStorage.setItem('nurbet_audit_logs', JSON.stringify(auditLogs));
    } catch {
      // Storage error ignored
    }
  }, [user, ledger, bettingRecords, economyConfig, gameEngineConfigs, auditLogs]);

  const toggleSound = () => {
    const isNowMuted = sound.toggleMute();
    setIsSoundMuted(isNowMuted);
  };

  // Deposit Process (Double Entry Ledger)
  const processDeposit = async (amount: number, method: string, trxId: string, senderNumber: string) => {
    if (amount <= 0) {
      return { success: false, message: 'Invalid deposit amount.' };
    }
    const before = user.balance;
    const after = before + amount;

    const entry: LedgerEntry = {
      id: `TXN-${Date.now()}`,
      timestamp: new Date().toLocaleString(),
      type: 'deposit',
      amount: amount,
      balanceBefore: before,
      balanceAfter: after,
      description: `${method.toUpperCase()} ডিপোজিট সফল (TrxID: ${trxId}, প্রেরক: ${senderNumber})`,
      referenceId: `DEP-${Math.floor(10000 + Math.random() * 90000)}`,
      status: 'completed'
    };

    setUser(prev => ({
      ...prev,
      balance: after,
      turnoverRequired: prev.turnoverRequired + (amount * 1.0) // 1x turnover requirement on deposits
    }));

    setLedger(prev => [entry, ...prev]);
    sound.playCashout();
    return { success: true, message: `৳ ${amount} সফলভাবে অ্যাকাউন্টে জমা হয়েছে!` };
  };

  // Withdrawal Process with Turnover Validation
  const processWithdraw = async (amount: number, method: string, targetAccount: string) => {
    if (amount <= 0) {
      return { success: false, message: 'সঠিক উত্তোলনের পরিমাণ উল্লেখ করুন।' };
    }
    if (amount > user.balance) {
      return { success: false, message: 'অপর্যাপ্ত ব্যালেন্স।' };
    }
    if (user.turnoverRequired > 0.01) {
      return { 
        success: false, 
        message: `উত্তোলন ব্যর্থ: আপনার এখনও ৳ ${user.turnoverRequired.toFixed(2)} অপূর্ণ টার্নওভার বাকি আছে। বাজি খেলে টার্নওভার সম্পন্ন করুন।` 
      };
    }

    const before = user.balance;
    const after = before - amount;

    const entry: LedgerEntry = {
      id: `TXN-${Date.now()}`,
      timestamp: new Date().toLocaleString(),
      type: 'withdrawal',
      amount: -amount,
      balanceBefore: before,
      balanceAfter: after,
      description: `${method.toUpperCase()} উত্তোলন অনুরোধ গৃহীত (প্রাপক: ${targetAccount})`,
      referenceId: `WTH-${Math.floor(10000 + Math.random() * 90000)}`,
      status: 'completed'
    };

    setUser(prev => ({
      ...prev,
      balance: after
    }));

    setLedger(prev => [entry, ...prev]);
    return { success: true, message: `৳ ${amount} সফলভাবে উত্তোলিত হয়েছে! গড় প্রক্রিয়াকরণ সময় ৯০ সেকেন্ড।` };
  };

  // Record a Bet (Debits balance, updates turnover)
  const recordBet = (gameId: string, gameName: string, category: GameCategory, amount: number, roundDetails: string): { success: boolean; error?: string } => {
    if (amount > user.balance) {
      return { success: false, error: 'অপর্যাপ্ত ব্যালেন্স! অনুগ্রহ করে রিচার্জ করুন।' };
    }

    const before = user.balance;
    const after = before - amount;

    const entry: LedgerEntry = {
      id: `TXN-${Date.now()}`,
      timestamp: new Date().toLocaleString(),
      type: 'bet',
      gameId,
      gameName,
      amount: -amount,
      balanceBefore: before,
      balanceAfter: after,
      description: `${gameName} বাজি (${roundDetails})`,
      referenceId: `BET-${Math.floor(100000 + Math.random() * 900000)}`,
      status: 'completed'
    };

    const newTurnoverRemaining = Math.max(0, user.turnoverRequired - amount);
    const newTurnoverCompleted = user.turnoverCompleted + amount;
    const newVipPoints = user.vipPoints + Math.floor(amount / 10);
    const newVipLevel = Math.min(10, Math.floor(newVipPoints / 1000) + 1);

    setUser(prev => ({
      ...prev,
      balance: after,
      turnoverRequired: newTurnoverRemaining,
      turnoverCompleted: newTurnoverCompleted,
      vipPoints: newVipPoints,
      vipLevel: newVipLevel
    }));

    setLedger(prev => [entry, ...prev]);
    return { success: true };
  };

  // Record a Win/Payout
  const recordWin = (
    gameId: string, 
    gameName: string, 
    category: GameCategory, 
    betAmount: number, 
    payoutAmount: number, 
    multiplier: number, 
    roundDetails: string
  ) => {
    const profit = payoutAmount - betAmount;
    const before = user.balance;
    const after = before + payoutAmount;

    const entry: LedgerEntry = {
      id: `TXN-${Date.now()}`,
      timestamp: new Date().toLocaleString(),
      type: 'win',
      gameId,
      gameName,
      amount: payoutAmount,
      balanceBefore: before,
      balanceAfter: after,
      description: `${gameName} জয় ${multiplier.toFixed(2)}x (${roundDetails})`,
      referenceId: `WIN-${Math.floor(100000 + Math.random() * 900000)}`,
      status: 'completed'
    };

    const record: BettingRecord = {
      id: `REC-${Date.now()}`,
      gameId,
      gameName,
      category,
      betAmount,
      payoutAmount,
      profit,
      multiplier,
      timestamp: new Date().toLocaleString(),
      roundDetails,
      status: profit > 0 ? 'win' : profit === 0 ? 'refund' : 'loss'
    };

    setUser(prev => ({
      ...prev,
      balance: after
    }));

    setLedger(prev => [entry, ...prev]);
    setBettingRecords(prev => [record, ...prev]);

    if (multiplier >= 5) {
      sound.playBigWin();
    } else {
      sound.playCashout();
    }
  };

  // Claim Bonus/Reward (Egg, Red packet, etc)
  const claimReward = (amount: number, type: TransactionType, desc: string) => {
    const before = user.balance;
    const after = before + amount;

    const entry: LedgerEntry = {
      id: `TXN-${Date.now()}`,
      timestamp: new Date().toLocaleString(),
      type: type,
      amount: amount,
      balanceBefore: before,
      balanceAfter: after,
      description: desc,
      referenceId: `REW-${Math.floor(10000 + Math.random() * 90000)}`,
      status: 'completed'
    };

    setUser(prev => ({
      ...prev,
      balance: after
    }));

    setLedger(prev => [entry, ...prev]);
    sound.playCashout();
  };

  // Update Security Task
  const updateSecurityTask = (taskKey: keyof UserProfile['securityTasks'], value: boolean) => {
    setUser(prev => {
      const updatedTasks = { ...prev.securityTasks, [taskKey]: value };
      const trueCount = Object.values(updatedTasks).filter(Boolean).length;
      const totalTasks = Object.keys(updatedTasks).length;
      const score = Math.round((trueCount / totalTasks) * 100);

      return {
        ...prev,
        securityTasks: updatedTasks,
        securityScore: score
      };
    });
  };

  // Bind E-wallet
  const bindWallet = (method: 'bkash' | 'nagad' | 'rocket', account: string) => {
    setUser(prev => ({
      ...prev,
      boundWallets: {
        ...prev.boundWallets,
        [method]: account
      }
    }));
    updateSecurityTask('eWalletBind', true);
  };

  // Admin: Update Pool Distribution with Versioned Audit Log
  const updateEconomyPools = (playerPercent: number, operatorPercent: number, adminUser = 'SUPER_ADMIN_NUR') => {
    if (playerPercent + operatorPercent !== 100) {
      alert('প্লেয়ার পুল এবং অপারেটর পুলের যোগফল অবশ্যই ১০০% হতে হবে!');
      return;
    }

    const oldVal = `Player ${economyConfig.playerPoolPercent}% / Operator ${economyConfig.operatorPoolPercent}%`;
    const newVal = `Player ${playerPercent}% / Operator ${operatorPercent}%`;

    const newLog: AuditLog = {
      id: `AUD-${Date.now()}`,
      timestamp: new Date().toLocaleString(),
      adminUser,
      action: 'UPDATE_POOL_DISTRIBUTION',
      target: 'ECONOMY_CONFIG',
      oldValue: oldVal,
      newValue: newVal,
      ipAddress: '103.145.23.8'
    };

    setEconomyConfig({
      playerPoolPercent: playerPercent,
      operatorPoolPercent: operatorPercent,
      houseEdgePercent: 100 - playerPercent,
      lastUpdated: new Date().toLocaleString(),
      updatedBy: adminUser,
      version: economyConfig.version + 1
    });

    setAuditLogs(prev => [newLog, ...prev]);
  };

  // Admin: Update Game Engine Config
  const updateGameConfig = (gameId: string, newConfig: Partial<GameEngineConfig>, adminUser = 'SUPER_ADMIN_NUR') => {
    setGameEngineConfigs(prev => {
      const current = prev[gameId];
      if (!current) return prev;

      const updated = { ...current, ...newConfig };
      const log: AuditLog = {
        id: `AUD-${Date.now()}`,
        timestamp: new Date().toLocaleString(),
        adminUser,
        action: 'UPDATE_GAME_ENGINE_CONFIG',
        target: `GAME_${gameId.toUpperCase()}`,
        oldValue: JSON.stringify(current),
        newValue: JSON.stringify(updated),
        ipAddress: '103.145.23.8'
      };

      setAuditLogs(l => [log, ...l]);
      return { ...prev, [gameId]: updated };
    });
  };

  return (
    <AppContext.Provider
      value={{
        user,
        language,
        setLanguage,
        activeCategory,
        setActiveCategory,
        activeGameId,
        setActiveGameId,
        isSoundMuted,
        toggleSound,
        ledger,
        bettingRecords,
        processDeposit,
        processWithdraw,
        recordBet,
        recordWin,
        claimReward,
        updateSecurityTask,
        bindWallet,
        adminMode,
        setAdminMode,
        economyConfig,
        gameEngineConfigs,
        auditLogs,
        updateEconomyPools,
        updateGameConfig,
        isPersonalCenterOpen,
        setIsPersonalCenterOpen,
        personalCenterActiveTab,
        setPersonalCenterActiveTab,
        isDepositOpen,
        setIsDepositOpen,
        isWithdrawOpen,
        setIsWithdrawOpen,
        isGoldenEggOpen,
        setIsGoldenEggOpen,
        isLuckyWheelOpen,
        setIsLuckyWheelOpen,
        isSupportOpen,
        setIsSupportOpen,
        redPacketPrize,
        setRedPacketPrize
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
