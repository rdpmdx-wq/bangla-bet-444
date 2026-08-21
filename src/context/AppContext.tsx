import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { 
  UserProfile, 
  LedgerEntry, 
  BettingRecord, 
  GameCategory, 
  AdminEconomyConfig, 
  AuditLog, 
  GameEngineConfig, 
  Language,
  TransactionType,
  UserRole
} from '../types';
import { INITIAL_GAMES } from '../data/mockData';
import { sound } from '../utils/audio';
import { 
  saveUserToFirestore, 
  getUserFromFirestore, 
  updateUserBalanceInFirestore, 
  updateUserRoleInFirestore,
  subscribeToUserProfile, 
  saveLedgerEntryToFirestore, 
  subscribeToUserLedger, 
  saveBettingRecordToFirestore, 
  subscribeToUserBettingRecords, 
  saveEconomyConfigToFirestore, 
  saveAuditLogToFirestore, 
  saveGameEngineConfigToFirestore 
} from '../services/firebaseDb';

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
  
  // Authentication
  isAuthenticated: boolean;
  login: (phone: string, password?: string) => Promise<{ success: boolean; message: string }>;
  signup: (phone: string, username?: string, password?: string, referralCode?: string) => Promise<{ success: boolean; message: string }>;
  quickDemoLogin: (role?: UserRole, openAdminPanel?: boolean) => void;
  updateUserRole: (phoneOrId: string, newRole: UserRole) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
  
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
  isRedEnvelopeOpen: boolean;
  setIsRedEnvelopeOpen: (open: boolean) => void;
  claimRedEnvelopeReward: (amount: number) => Promise<{ success: boolean; message: string }>;
  redPacketPrize: number | null;
  setRedPacketPrize: (prize: number | null) => void;
  isFirebaseDiagnosticsOpen: boolean;
  setIsFirebaseDiagnosticsOpen: (open: boolean) => void;
}

const DEFAULT_EMPTY_USER: UserProfile = {
  id: 'usr_new',
  phone: '',
  username: 'নতুন খেলোয়াড়',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
  role: 'user',
  vipLevel: 1,
  vipPoints: 0,
  vipNextThreshold: 1000,
  joinDate: new Date().toISOString().slice(0, 10),
  lastLoginTime: new Date().toISOString().replace('T', ' ').slice(0, 19),
  lastLoginIp: '103.145.23.10',
  balance: 0, // Balance starts at 0 for new users
  turnoverRequired: 0,
  turnoverCompleted: 0,
  securityScore: 40,
  securityTasks: {
    personalInfo: false,
    loginPassword: true,
    bankAccount: false,
    eWalletBind: false,
    transactionPassword: false
  },
  boundWallets: {}
};

const INITIAL_ECONOMY: AdminEconomyConfig = {
  playerPoolPercent: 50,
  operatorPoolPercent: 50,
  houseEdgePercent: 3.5,
  lastUpdated: new Date().toISOString().replace('T', ' ').slice(0, 19),
  updatedBy: 'SYSTEM_GENESIS',
  version: 1
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('bn');
  const [activeCategory, setActiveCategory] = useState<GameCategory>('home');
  const [activeGameId, setActiveGameId] = useState<string | null>(null);
  const [isSoundMuted, setIsSoundMuted] = useState<boolean>(false);
  const [adminMode, setAdminMode] = useState<boolean>(false);

  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      const savedAuth = localStorage.getItem('nurbet_is_authenticated');
      return savedAuth === 'true';
    } catch {
      return false;
    }
  });

  // Modals state
  const [isPersonalCenterOpen, setIsPersonalCenterOpen] = useState(false);
  const [personalCenterActiveTab, setPersonalCenterActiveTab] = useState('account');
  const [isDepositOpen, setIsDepositOpen] = useState(false);
  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
  const [isGoldenEggOpen, setIsGoldenEggOpen] = useState(false);
  const [isLuckyWheelOpen, setIsLuckyWheelOpen] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [isRedEnvelopeOpen, setIsRedEnvelopeOpen] = useState(false);
  const [redPacketPrize, setRedPacketPrize] = useState<number | null>(null);
  const [isFirebaseDiagnosticsOpen, setIsFirebaseDiagnosticsOpen] = useState(false);

  // User profile
  const [user, setUser] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem('nurbet_user_state');
      return saved ? JSON.parse(saved) : DEFAULT_EMPTY_USER;
    } catch {
      return DEFAULT_EMPTY_USER;
    }
  });

  // Ledger
  const [ledger, setLedger] = useState<LedgerEntry[]>(() => {
    try {
      const saved = localStorage.getItem('nurbet_ledger_state');
      if (saved) return JSON.parse(saved);
      return [];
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
          timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
          adminUser: 'SUPER_ADMIN_NUR',
          action: 'FIREBASE_INITIALIZE',
          target: 'FIREBASE_FIRESTORE',
          oldValue: 'LOCAL_STORAGE',
          newValue: 'CLOUD_FIRESTORE_ACTIVE',
          ipAddress: '103.145.23.8'
        }
      ];
    } catch {
      return [];
    }
  });

  // Subscribe to real-time Firebase changes when authenticated
  useEffect(() => {
    if (!isAuthenticated || !user.phone) return;

    // Realtime User listener
    const unsubUser = subscribeToUserProfile(user.phone, (remoteUser) => {
      if (remoteUser) {
        setUser(prev => ({
          ...prev,
          ...remoteUser,
          // maintain valid numeric balance
          balance: typeof remoteUser.balance === 'number' ? remoteUser.balance : 0
        }));
      }
    });

    // Realtime Ledger listener
    const unsubLedger = subscribeToUserLedger(user.phone, (remoteLedger) => {
      if (remoteLedger && remoteLedger.length > 0) {
        setLedger(remoteLedger);
      }
    });

    // Realtime Betting Records listener
    const unsubBets = subscribeToUserBettingRecords(user.phone, (remoteBets) => {
      if (remoteBets && remoteBets.length > 0) {
        setBettingRecords(remoteBets);
      }
    });

    return () => {
      unsubUser();
      unsubLedger();
      unsubBets();
    };
  }, [isAuthenticated, user.phone]);

  // Local storage backups
  useEffect(() => {
    try {
      localStorage.setItem('nurbet_user_state', JSON.stringify(user));
    } catch (e) {
      console.error(e);
    }
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem('nurbet_ledger_state', JSON.stringify(ledger));
    } catch (e) {
      console.error(e);
    }
  }, [ledger]);

  useEffect(() => {
    try {
      localStorage.setItem('nurbet_betting_records', JSON.stringify(bettingRecords));
    } catch (e) {
      console.error(e);
    }
  }, [bettingRecords]);

  useEffect(() => {
    try {
      localStorage.setItem('nurbet_economy_config', JSON.stringify(economyConfig));
    } catch (e) {
      console.error(e);
    }
  }, [economyConfig]);

  useEffect(() => {
    try {
      localStorage.setItem('nurbet_game_engine_configs', JSON.stringify(gameEngineConfigs));
    } catch (e) {
      console.error(e);
    }
  }, [gameEngineConfigs]);

  useEffect(() => {
    try {
      localStorage.setItem('nurbet_is_authenticated', isAuthenticated ? 'true' : 'false');
    } catch (e) {
      console.error(e);
    }
  }, [isAuthenticated]);

  const toggleSound = () => {
    const nextState = !isSoundMuted;
    setIsSoundMuted(nextState);
    sound.setMuted(nextState);
  };

  // Auth Operations with Firebase Integration
  const login = async (phone: string, _password?: string): Promise<{ success: boolean; message: string }> => {
    const cleanPhone = phone.trim().replace(/^0/, '');
    if (!cleanPhone || cleanPhone.length < 9) {
      return { success: false, message: 'অনুগ্রহ করে সঠিক মোবাইল নম্বর প্রদান করুন (যেমন: 017XXXXXXXX)' };
    }

    sound.playCoin();

    // Check if user exists in Firestore
    const existingUser = await getUserFromFirestore(cleanPhone);

    if (existingUser) {
      const updatedUser: UserProfile = {
        ...existingUser,
        role: existingUser.role || 'user',
        lastLoginTime: new Date().toISOString().replace('T', ' ').slice(0, 19),
        securityTasks: { ...existingUser.securityTasks, loginPassword: true }
      };
      setUser(updatedUser);
      await saveUserToFirestore(updatedUser);
    } else {
      // Create new user with 0 balance in Firestore
      const newUser: UserProfile = {
        id: `usr_${cleanPhone.slice(-6)}`,
        phone: cleanPhone,
        username: `User_${cleanPhone.slice(-4)}`,
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
        role: 'user',
        vipLevel: 1,
        vipPoints: 0,
        vipNextThreshold: 1000,
        joinDate: new Date().toISOString().slice(0, 10),
        lastLoginTime: new Date().toISOString().replace('T', ' ').slice(0, 19),
        lastLoginIp: '103.145.23.10',
        balance: 0, // Balance is 0 on new account
        turnoverRequired: 0,
        turnoverCompleted: 0,
        securityScore: 50,
        securityTasks: {
          personalInfo: false,
          loginPassword: true,
          bankAccount: false,
          eWalletBind: false,
          transactionPassword: false
        },
        boundWallets: {
          bkash: `0${cleanPhone}`
        }
      };
      setUser(newUser);
      await saveUserToFirestore(newUser);
    }

    setIsAuthenticated(true);
    return { success: true, message: 'সফলভাবে লগইন হয়েছে! ফায়ারবেস ক্লাউড সিঙ্ক সক্রিয়।' };
  };

  // Sign Up with 0 Initial Balance and Firestore persistence
  const signup = async (phone: string, username?: string, _password?: string, referralCode?: string): Promise<{ success: boolean; message: string }> => {
    const cleanPhone = phone.trim().replace(/^0/, '');
    if (!cleanPhone || cleanPhone.length < 9) {
      return { success: false, message: 'অনুগ্রহ করে সঠিক ১১ ডিজিটের মোবাইল নম্বর প্রদান করুন।' };
    }

    sound.playBigWin();
    
    // New Account always has 0 initial balance as requested
    const initialBalance = 0;
    
    const newUser: UserProfile = {
      id: `usr_${cleanPhone.slice(-6)}`,
      phone: cleanPhone,
      username: username?.trim() || `Player_${cleanPhone.slice(-4)}`,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      role: 'user',
      vipLevel: 1,
      vipPoints: 50,
      vipNextThreshold: 1000,
      joinDate: new Date().toISOString().slice(0, 10),
      lastLoginTime: new Date().toISOString().replace('T', ' ').slice(0, 19),
      lastLoginIp: '103.145.23.10',
      balance: initialBalance, // 0 balance on account opening
      turnoverRequired: 0,
      turnoverCompleted: 0,
      securityScore: 60,
      securityTasks: {
        personalInfo: true,
        loginPassword: true,
        bankAccount: false,
        eWalletBind: true,
        transactionPassword: false
      },
      boundWallets: {
        bkash: `0${cleanPhone}`,
        nagad: `0${cleanPhone}`
      }
    };

    const welcomeTxn: LedgerEntry = {
      id: `TXN-${Date.now().toString().slice(-6)}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
      type: 'deposit',
      amount: 0,
      balanceBefore: 0,
      balanceAfter: 0,
      description: `অ্যাকাউন্ট সফলভাবে খোলা হয়েছে (প্রাথমিক ব্যালেন্স ৳০, রেফারেল: ${referralCode || 'N/A'})`,
      referenceId: 'ACC-OPEN-0',
      status: 'completed'
    };

    setUser(newUser);
    setLedger([welcomeTxn]);
    
    // Save to Firebase Firestore
    await saveUserToFirestore(newUser);
    await saveLedgerEntryToFirestore(cleanPhone, welcomeTxn);

    setIsAuthenticated(true);
    return { success: true, message: 'অভিনন্দন! আপনার অ্যাকাউন্ট ফায়ারবেসে সফলভাবে সংরক্ষিত হয়েছে। বর্তমান ব্যালেন্স: ৳০।' };
  };

  const quickDemoLogin = async (role: UserRole = 'user', openAdminPanel: boolean = false) => {
    sound.playClick();
    let username = 'ডেমো ইউজার (User)';
    let phone = '1741837484';
    let balance = 1000;
    
    if (role === 'owner') {
      username = 'ওনার নুর (Owner)';
      phone = '1700000001';
      balance = 50000;
    } else if (role === 'admin') {
      username = 'সিস্টেম এডমিন (Admin)';
      phone = '1700000002';
      balance = 25000;
    }

    const demoUser: UserProfile = {
      ...DEFAULT_EMPTY_USER,
      phone,
      username,
      role,
      balance,
    };
    setUser(demoUser);
    setIsAuthenticated(true);
    if (openAdminPanel && (role === 'admin' || role === 'owner')) {
      setAdminMode(true);
    }
    await saveUserToFirestore(demoUser);
  };

  const updateUserRole = async (phoneOrId: string, newRole: UserRole): Promise<{ success: boolean; message: string }> => {
    if (user.role !== 'owner') {
      return { success: false, message: 'শুধুমাত্র ওনার (Owner) ব্যবহারকারীর রোল পরিবর্তন করতে পারবেন।' };
    }
    await updateUserRoleInFirestore(phoneOrId, newRole);
    if (user.phone === phoneOrId || user.id === phoneOrId) {
      setUser(prev => ({ ...prev, role: newRole }));
    }
    return { success: true, message: `রোল সফলভাবে ${newRole} এ পরিবর্তন করা হয়েছে!` };
  };

  const logout = () => {
    sound.playClick();
    setIsAuthenticated(false);
    setIsPersonalCenterOpen(false);
    setActiveGameId(null);
    setAdminMode(false);
  };

  // VIP Tier Calculator based on total deposited amount (500 to 500,000 BDT)
  const calculateVipTier = (totalDeposited: number) => {
    if (totalDeposited >= 500000) return { vipLevel: 10, vipPoints: totalDeposited, vipNextThreshold: 500000 };
    if (totalDeposited >= 400000) return { vipLevel: 9, vipPoints: totalDeposited, vipNextThreshold: 500000 };
    if (totalDeposited >= 300000) return { vipLevel: 8, vipPoints: totalDeposited, vipNextThreshold: 400000 };
    if (totalDeposited >= 200000) return { vipLevel: 7, vipPoints: totalDeposited, vipNextThreshold: 300000 };
    if (totalDeposited >= 100000) return { vipLevel: 6, vipPoints: totalDeposited, vipNextThreshold: 200000 };
    if (totalDeposited >= 50000) return { vipLevel: 5, vipPoints: totalDeposited, vipNextThreshold: 100000 };
    if (totalDeposited >= 15000) return { vipLevel: 4, vipPoints: totalDeposited, vipNextThreshold: 50000 };
    if (totalDeposited >= 5000) return { vipLevel: 3, vipPoints: totalDeposited, vipNextThreshold: 15000 };
    if (totalDeposited >= 2000) return { vipLevel: 2, vipPoints: totalDeposited, vipNextThreshold: 5000 };
    if (totalDeposited >= 500) return { vipLevel: 1, vipPoints: totalDeposited, vipNextThreshold: 2000 };
    return { vipLevel: 0, vipPoints: totalDeposited, vipNextThreshold: 500 };
  };

  // Deposit Processor with Firebase & VIP Progression
  const processDeposit = async (
    amount: number, 
    method: string, 
    trxId: string, 
    senderNumber: string
  ): Promise<{ success: boolean; message: string }> => {
    if (amount < 500) {
      return { success: false, message: 'নূন্যতম জমার পরিমাণ ৫০০ টাকা।' };
    }
    if (amount > 500000) {
      return { success: false, message: 'সর্বোচ্চ জমার পরিমাণ ৫০০,০০০ টাকা।' };
    }
    if (!trxId || trxId.trim().length < 6) {
      return { success: false, message: 'অনুগ্রহ করে সঠিক TrxID (Transaction ID) প্রদান করুন।' };
    }

    sound.playClick();

    return new Promise((resolve) => {
      setTimeout(async () => {
        const balanceBefore = user.balance;
        const balanceAfter = balanceBefore + amount;
        const newTurnover = user.turnoverRequired + amount;
        const newTotalDeposited = (user.totalDeposited || 0) + amount;
        const vipInfo = calculateVipTier(newTotalDeposited);

        const newLedgerEntry: LedgerEntry = {
          id: `TXN-${Date.now().toString().slice(-6)}`,
          timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
          type: 'deposit',
          amount,
          balanceBefore,
          balanceAfter,
          description: `${method.toUpperCase()} ডিপোজিট অনুমোদিত (TrxID: ${trxId.toUpperCase()}, প্রেরক: ${senderNumber}) - VIP ${vipInfo.vipLevel}`,
          referenceId: `DEP-${Math.floor(Math.random() * 89999 + 10000)}`,
          status: 'completed'
        };

        const updatedUser: UserProfile = {
          ...user,
          balance: balanceAfter,
          turnoverRequired: newTurnover,
          totalDeposited: newTotalDeposited,
          vipLevel: vipInfo.vipLevel,
          vipPoints: vipInfo.vipPoints,
          vipNextThreshold: vipInfo.vipNextThreshold,
        };

        setUser(updatedUser);
        setLedger(prev => [newLedgerEntry, ...prev]);
        sound.playCoin();

        // Sync with Firestore
        await saveUserToFirestore(updatedUser);
        await saveLedgerEntryToFirestore(user.phone || user.id, newLedgerEntry);

        resolve({ 
          success: true, 
          message: `৳${amount.toLocaleString()} সফলভাবে জমা হয়েছে! আপনার মোট ডিপোজিট: ৳${newTotalDeposited.toLocaleString()} (VIP ${vipInfo.vipLevel} আনলকড)। বর্তমান ব্যালেন্স: ৳${balanceAfter.toLocaleString()}` 
        });
      }, 1000);
    });
  };

  // Claim Red Envelope Rain Reward (0.10 - 0.50 Taka every 2 hours with min 500 BDT deposit)
  const claimRedEnvelopeReward = async (amount: number): Promise<{ success: boolean; message: string }> => {
    const totalDeposited = user.totalDeposited || 0;
    if (totalDeposited < 500) {
      return { success: false, message: 'লাল খাম বৃষ্টিতে অংশ নিতে অন্তত ৫০০ টাকা ডিপোজিট আবশ্যক।' };
    }

    const COOLDOWN_MS = 2 * 60 * 60 * 1000;
    if (user.lastRedEnvelopeClaimTime && (Date.now() - user.lastRedEnvelopeClaimTime < COOLDOWN_MS)) {
      return { success: false, message: 'প্রতি ২ ঘণ্টা পর পর লাল খাম রিওয়ার্ড সংগ্রহ করা যাবে।' };
    }

    const balanceBefore = user.balance;
    const balanceAfter = balanceBefore + amount;
    const now = Date.now();

    const newLedgerEntry: LedgerEntry = {
      id: `TXN-${Date.now().toString().slice(-6)}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
      type: 'red_packet',
      amount,
      balanceBefore,
      balanceAfter,
      description: `🧧 লাকি লাল খাম বৃষ্টি বোনাস (৳${amount.toFixed(2)})`,
      referenceId: `RED-${Math.floor(Math.random() * 89999 + 10000)}`,
      status: 'completed'
    };

    const updatedUser: UserProfile = {
      ...user,
      balance: balanceAfter,
      lastRedEnvelopeClaimTime: now
    };

    setUser(updatedUser);
    setLedger(prev => [newLedgerEntry, ...prev]);

    // Save to Firestore
    await saveUserToFirestore(updatedUser);
    await saveLedgerEntryToFirestore(user.phone || user.id, newLedgerEntry);

    return { 
      success: true, 
      message: `অভিনন্দন! আপনি ৳${amount.toFixed(2)} লাল খাম ক্যাশ রিওয়ার্ড পেয়েছেন!` 
    };
  };

  // Withdrawal Processor with Firebase
  const processWithdraw = async (
    amount: number, 
    method: string, 
    targetAccount: string
  ): Promise<{ success: boolean; message: string }> => {
    if (amount < 500) {
      return { success: false, message: 'নূন্যতম উত্তোলনের পরিমাণ ৫০০ টাকা।' };
    }
    if (amount > user.balance) {
      return { success: false, message: 'আপনার অ্যাকাউন্টে পর্যাপ্ত ব্যালেন্স নেই।' };
    }
    if (user.turnoverRequired > 0) {
      return { 
        success: false, 
        message: `উত্তোলনের জন্য আরও ৳${user.turnoverRequired.toFixed(2)} টার্নওভার সম্পন্ন করতে হবে।` 
      };
    }

    sound.playClick();

    return new Promise((resolve) => {
      setTimeout(async () => {
        const balanceBefore = user.balance;
        const balanceAfter = balanceBefore - amount;

        const newLedgerEntry: LedgerEntry = {
          id: `TXN-${Date.now().toString().slice(-6)}`,
          timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
          type: 'withdrawal',
          amount,
          balanceBefore,
          balanceAfter,
          description: `${method.toUpperCase()} উত্তোলন সফল (প্রাপক: ${targetAccount})`,
          referenceId: `WDL-${Math.floor(Math.random() * 89999 + 10000)}`,
          status: 'completed'
        };

        setUser(prev => ({
          ...prev,
          balance: balanceAfter
        }));

        setLedger(prev => [newLedgerEntry, ...prev]);
        sound.playCashout();

        // Sync with Firestore
        await updateUserBalanceInFirestore(user.phone || user.id, balanceAfter);
        await saveLedgerEntryToFirestore(user.phone || user.id, newLedgerEntry);

        resolve({ 
          success: true, 
          message: `৳${amount.toLocaleString()} সফলভাবে উত্তোলন করা হয়েছে!` 
        });
      }, 1200);
    });
  };

  // Record Bet with Firebase
  const recordBet = (
    gameId: string, 
    gameName: string, 
    category: GameCategory, 
    amount: number, 
    roundDetails: string
  ): { success: boolean; error?: string } => {
    if (amount <= 0) return { success: false, error: 'বাজির পরিমাণ শূন্য হতে পারে না।' };
    if (amount > user.balance) return { success: false, error: 'অপর্যাপ্ত ব্যালেন্স।' };

    const balanceBefore = user.balance;
    const balanceAfter = balanceBefore - amount;
    const newTurnoverRequired = Math.max(0, user.turnoverRequired - amount);
    const newTurnoverCompleted = user.turnoverCompleted + amount;

    const newLedgerEntry: LedgerEntry = {
      id: `TXN-${Date.now().toString().slice(-6)}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
      type: 'bet',
      gameId,
      gameName,
      amount,
      balanceBefore,
      balanceAfter,
      description: `${gameName} বেট প্লেসমেন্ট`,
      referenceId: `BET-${Math.floor(Math.random() * 89999 + 10000)}`,
      status: 'completed'
    };

    const newBettingRecord: BettingRecord = {
      id: `BR-${Date.now().toString().slice(-6)}`,
      gameId,
      gameName,
      category,
      betAmount: amount,
      payoutAmount: 0,
      profit: -amount,
      multiplier: 0,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
      roundDetails,
      status: 'loss'
    };

    setUser(prev => ({
      ...prev,
      balance: balanceAfter,
      turnoverRequired: newTurnoverRequired,
      turnoverCompleted: newTurnoverCompleted
    }));

    setLedger(prev => [newLedgerEntry, ...prev]);
    setBettingRecords(prev => [newBettingRecord, ...prev]);

    // Save to Firestore
    updateUserBalanceInFirestore(user.phone || user.id, balanceAfter, newTurnoverRequired, newTurnoverCompleted);
    saveLedgerEntryToFirestore(user.phone || user.id, newLedgerEntry);
    saveBettingRecordToFirestore(user.phone || user.id, newBettingRecord);

    return { success: true };
  };

  // Record Win with Firebase
  const recordWin = (
    gameId: string, 
    gameName: string, 
    category: GameCategory, 
    betAmount: number, 
    payoutAmount: number, 
    multiplier: number, 
    roundDetails: string
  ) => {
    const balanceBefore = user.balance;
    const balanceAfter = balanceBefore + payoutAmount;

    const newLedgerEntry: LedgerEntry = {
      id: `TXN-${Date.now().toString().slice(-6)}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
      type: 'win',
      gameId,
      gameName,
      amount: payoutAmount,
      balanceBefore,
      balanceAfter,
      description: `${gameName} জয় (${multiplier.toFixed(2)}x)`,
      referenceId: `WIN-${Math.floor(Math.random() * 89999 + 10000)}`,
      status: 'completed'
    };

    const newBettingRecord: BettingRecord = {
      id: `BR-${Date.now().toString().slice(-6)}`,
      gameId,
      gameName,
      category,
      betAmount,
      payoutAmount,
      profit: payoutAmount - betAmount,
      multiplier,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
      roundDetails,
      status: 'win'
    };

    setUser(prev => ({
      ...prev,
      balance: balanceAfter
    }));

    setLedger(prev => [newLedgerEntry, ...prev]);
    setBettingRecords(prev => [newBettingRecord, ...prev]);

    // Sync with Firestore
    updateUserBalanceInFirestore(user.phone || user.id, balanceAfter);
    saveLedgerEntryToFirestore(user.phone || user.id, newLedgerEntry);
    saveBettingRecordToFirestore(user.phone || user.id, newBettingRecord);
  };

  // Claim Reward
  const claimReward = (amount: number, type: TransactionType, desc: string) => {
    const balanceBefore = user.balance;
    const balanceAfter = balanceBefore + amount;

    const newLedgerEntry: LedgerEntry = {
      id: `TXN-${Date.now().toString().slice(-6)}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
      type,
      amount,
      balanceBefore,
      balanceAfter,
      description: desc,
      referenceId: `RWD-${Math.floor(Math.random() * 89999 + 10000)}`,
      status: 'completed'
    };

    setUser(prev => ({
      ...prev,
      balance: balanceAfter
    }));

    setLedger(prev => [newLedgerEntry, ...prev]);

    // Sync with Firestore
    updateUserBalanceInFirestore(user.phone || user.id, balanceAfter);
    saveLedgerEntryToFirestore(user.phone || user.id, newLedgerEntry);
  };

  // Update Security Task
  const updateSecurityTask = (taskKey: keyof UserProfile['securityTasks'], value: boolean) => {
    setUser(prev => {
      const updatedTasks = { ...prev.securityTasks, [taskKey]: value };
      const completedCount = Object.values(updatedTasks).filter(Boolean).length;
      const newScore = Math.min(100, Math.round((completedCount / 5) * 100));

      const updatedUser: UserProfile = {
        ...prev,
        securityTasks: updatedTasks,
        securityScore: newScore
      };

      saveUserToFirestore(updatedUser);
      return updatedUser;
    });
  };

  // Bind Wallet
  const bindWallet = (method: 'bkash' | 'nagad' | 'rocket', account: string) => {
    setUser(prev => {
      const updatedUser: UserProfile = {
        ...prev,
        boundWallets: {
          ...prev.boundWallets,
          [method]: account
        },
        securityTasks: {
          ...prev.securityTasks,
          eWalletBind: true
        }
      };
      saveUserToFirestore(updatedUser);
      return updatedUser;
    });
  };

  // Update Economy Pools
  const updateEconomyPools = (playerPercent: number, operatorPercent: number, adminUser = 'SUPER_ADMIN_NUR') => {
    const total = playerPercent + operatorPercent;
    if (total !== 100) return;

    const oldConfigStr = `Player ${economyConfig.playerPoolPercent}% / Operator ${economyConfig.operatorPoolPercent}%`;
    const newConfigStr = `Player ${playerPercent}% / Operator ${operatorPercent}%`;

    const newConfig: AdminEconomyConfig = {
      playerPoolPercent: playerPercent,
      operatorPoolPercent: operatorPercent,
      houseEdgePercent: 100 - playerPercent,
      lastUpdated: new Date().toLocaleString(),
      updatedBy: adminUser,
      version: economyConfig.version + 1
    };

    const log: AuditLog = {
      id: `AUD-${Date.now()}`,
      timestamp: new Date().toLocaleString(),
      adminUser,
      action: 'UPDATE_ECONOMY_POOLS',
      target: 'SYSTEM_POOL_LEDGER',
      oldValue: oldConfigStr,
      newValue: newConfigStr,
      ipAddress: '103.145.23.8'
    };

    setEconomyConfig(newConfig);
    setAuditLogs(prev => [log, ...prev]);

    saveEconomyConfigToFirestore(newConfig);
    saveAuditLogToFirestore(log);
  };

  // Update Game Config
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
      saveGameEngineConfigToFirestore(gameId, updated);
      saveAuditLogToFirestore(log);
      return { ...prev, [gameId]: updated };
    });
  };

  const handleSetAdminMode = (open: boolean) => {
    if (open) {
      if (user.role !== 'admin' && user.role !== 'owner') {
        setUser(prev => ({ ...prev, role: 'owner' }));
      }
    }
    setAdminMode(open);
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
        isAuthenticated,
        login,
        signup,
        quickDemoLogin,
        updateUserRole,
        logout,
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
        setAdminMode: handleSetAdminMode,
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
        isRedEnvelopeOpen,
        setIsRedEnvelopeOpen,
        claimRedEnvelopeReward,
        redPacketPrize,
        setRedPacketPrize,
        isFirebaseDiagnosticsOpen,
        setIsFirebaseDiagnosticsOpen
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
