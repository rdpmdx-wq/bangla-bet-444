export type Language = 'bn' | 'en';
export type UserRole = 'user' | 'admin' | 'owner';

export interface UserProfile {
  id: string;
  phone: string;
  username: string;
  avatar: string;
  role: UserRole;
  vipLevel: number;
  vipPoints: number;
  vipNextThreshold: number;
  joinDate: string;
  lastLoginTime: string;
  lastLoginIp: string;
  balance: number;
  totalDeposited?: number;
  lastRedEnvelopeClaimTime?: number;
  turnoverRequired: number;
  turnoverCompleted: number;
  securityScore: number;
  securityTasks: {
    personalInfo: boolean;
    loginPassword: boolean;
    bankAccount: boolean;
    eWalletBind: boolean;
    transactionPassword: boolean;
  };
  boundWallets: {
    bkash?: string;
    nagad?: string;
    rocket?: string;
    bankAccount?: {
      bankName: string;
      accountNumber: string;
      holderName: string;
    };
  };
}

export type TransactionType = 'deposit' | 'withdrawal' | 'bet' | 'win' | 'bonus' | 'red_packet' | 'golden_egg';

export interface LedgerEntry {
  id: string;
  timestamp: string;
  type: TransactionType;
  gameId?: string;
  gameName?: string;
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  description: string;
  referenceId: string;
  status: 'completed' | 'pending' | 'failed';
}

export interface BettingRecord {
  id: string;
  gameId: string;
  gameName: string;
  category: GameCategory;
  betAmount: number;
  payoutAmount: number;
  profit: number;
  multiplier: number;
  timestamp: string;
  roundDetails: string;
  status: 'win' | 'loss' | 'refund';
}

export type GameCategory = 
  | 'home'
  | 'hot' 
  | 'crash' 
  | 'slots' 
  | 'fishing' 
  | 'live' 
  | 'sports' 
  | 'esports' 
  | 'poker' 
  | 'lottery' 
  | 'arcade';

export interface GameItem {
  id: string;
  name: string;
  nameBn: string;
  category: GameCategory;
  provider: string;
  rating: number;
  isHot?: boolean;
  isNew?: boolean;
  thumbnail: string;
  minBet: number;
  maxBet: number;
  rtp: number;
  volatility: 'Low' | 'Medium' | 'High' | 'Very High';
  descriptionBn: string;
}

export interface AdminEconomyConfig {
  playerPoolPercent: number;
  operatorPoolPercent: number;
  houseEdgePercent: number;
  lastUpdated: string;
  updatedBy: string;
  version: number;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  adminUser: string;
  action: string;
  target: string;
  oldValue: string;
  newValue: string;
  ipAddress: string;
}

export interface GameEngineConfig {
  gameId: string;
  name: string;
  rtp: number;
  volatility: 'Low' | 'Medium' | 'High';
  minBet: number;
  maxBet: number;
  isEnabled: boolean;
  isDemoMode: boolean;
  maxMultiplier: number;
}

export interface LiveBet {
  id: string;
  username: string;
  avatar: string;
  betAmount: number;
  cashoutMultiplier?: number;
  payout?: number;
  cashedOut: boolean;
  isUser?: boolean;
}

export interface CrashRoundInfo {
  roundId: string;
  serverSeedHash: string;
  serverSeed: string;
  clientSeed: string;
  nonce: number;
  crashPoint: number;
  timestamp: number;
  status: 'waiting' | 'running' | 'crashed';
}

export interface Promotion {
  id: string;
  titleBn: string;
  titleEn: string;
  subtitleBn: string;
  bannerUrl: string;
  rewardType: 'deposit_bonus' | 'cashback' | 'vip' | 'free_spins' | 'invite';
  percentageBonus?: number;
  maxBonus?: number;
  badge: string;
  validUntil: string;
}
