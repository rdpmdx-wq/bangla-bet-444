import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  collection, 
  getDocs, 
  onSnapshot, 
  query, 
  orderBy, 
  limit 
} from 'firebase/firestore';
import { db } from '../firebase';
import { 
  UserProfile, 
  LedgerEntry, 
  BettingRecord, 
  AdminEconomyConfig, 
  AuditLog, 
  GameEngineConfig 
} from '../types';

// USERS COLLECTION: "users"
export const saveUserToFirestore = async (user: UserProfile): Promise<void> => {
  try {
    const userRef = doc(db, 'users', user.phone || user.id);
    await setDoc(userRef, {
      ...user,
      updatedAt: new Date().toISOString()
    }, { merge: true });
  } catch (error) {
    console.error('Firestore saveUser error:', error);
  }
};

export const getUserFromFirestore = async (phoneOrId: string): Promise<UserProfile | null> => {
  try {
    const cleanId = phoneOrId.trim().replace(/^0/, '');
    // Try cleanId first
    let userRef = doc(db, 'users', cleanId);
    let snap = await getDoc(userRef);
    
    if (!snap.exists()) {
      // Try with leading 0
      userRef = doc(db, 'users', `0${cleanId}`);
      snap = await getDoc(userRef);
    }

    if (snap.exists()) {
      return snap.data() as UserProfile;
    }
    return null;
  } catch (error) {
    console.error('Firestore getUser error:', error);
    return null;
  }
};

export const updateUserBalanceInFirestore = async (
  userIdOrPhone: string, 
  balance: number, 
  turnoverRequired?: number,
  turnoverCompleted?: number
): Promise<void> => {
  try {
    const cleanId = userIdOrPhone.trim().replace(/^0/, '');
    const userRef = doc(db, 'users', cleanId);
    const updateData: Record<string, any> = { balance, updatedAt: new Date().toISOString() };
    if (turnoverRequired !== undefined) updateData.turnoverRequired = turnoverRequired;
    if (turnoverCompleted !== undefined) updateData.turnoverCompleted = turnoverCompleted;
    
    await updateDoc(userRef, updateData).catch(async () => {
      // If doc doesn't exist under cleanId, try setDoc with merge
      await setDoc(userRef, updateData, { merge: true });
    });
  } catch (error) {
    console.error('Firestore updateUserBalance error:', error);
  }
};

// Real-time listener for user profile
export const subscribeToUserProfile = (
  userIdOrPhone: string, 
  callback: (userData: UserProfile) => void
) => {
  const cleanId = userIdOrPhone.trim().replace(/^0/, '');
  const userRef = doc(db, 'users', cleanId);
  return onSnapshot(userRef, (snap) => {
    if (snap.exists()) {
      callback(snap.data() as UserProfile);
    }
  }, (err) => {
    console.warn('User snapshot error (fallback to local):', err);
  });
};

// LEDGER / TRANSACTIONS: "users/{phone}/ledger" & "transactions"
export const saveLedgerEntryToFirestore = async (
  userIdOrPhone: string, 
  entry: LedgerEntry
): Promise<void> => {
  try {
    const cleanId = userIdOrPhone.trim().replace(/^0/, '');
    const entryRef = doc(db, 'users', cleanId, 'ledger', entry.id);
    await setDoc(entryRef, {
      ...entry,
      createdAt: new Date().toISOString()
    });

    // Also write to global transactions root collection for admin oversight
    const globalTxnRef = doc(db, 'transactions', entry.id);
    await setDoc(globalTxnRef, {
      ...entry,
      userId: cleanId,
      createdAt: new Date().toISOString()
    }).catch(() => {});
  } catch (error) {
    console.error('Firestore saveLedgerEntry error:', error);
  }
};

export const subscribeToUserLedger = (
  userIdOrPhone: string, 
  callback: (ledger: LedgerEntry[]) => void
) => {
  const cleanId = userIdOrPhone.trim().replace(/^0/, '');
  const ledgerCollection = collection(db, 'users', cleanId, 'ledger');
  const q = query(ledgerCollection, limit(50));
  
  return onSnapshot(q, (snap) => {
    const entries: LedgerEntry[] = [];
    snap.forEach((d) => {
      entries.push(d.data() as LedgerEntry);
    });
    // sort newest first
    entries.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    if (entries.length > 0) {
      callback(entries);
    }
  }, (err) => {
    console.warn('Ledger snapshot error (fallback to local):', err);
  });
};

// BETTING RECORDS: "users/{phone}/bettingRecords" & "bets"
export const saveBettingRecordToFirestore = async (
  userIdOrPhone: string, 
  record: BettingRecord
): Promise<void> => {
  try {
    const cleanId = userIdOrPhone.trim().replace(/^0/, '');
    const betRef = doc(db, 'users', cleanId, 'bettingRecords', record.id);
    await setDoc(betRef, {
      ...record,
      createdAt: new Date().toISOString()
    });

    // Also write to global bets root collection for operator reporting
    const globalBetRef = doc(db, 'bets', record.id);
    await setDoc(globalBetRef, {
      ...record,
      userId: cleanId,
      createdAt: new Date().toISOString()
    }).catch(() => {});
  } catch (error) {
    console.error('Firestore saveBettingRecord error:', error);
  }
};

export const subscribeToUserBettingRecords = (
  userIdOrPhone: string, 
  callback: (records: BettingRecord[]) => void
) => {
  const cleanId = userIdOrPhone.trim().replace(/^0/, '');
  const betsCollection = collection(db, 'users', cleanId, 'bettingRecords');
  const q = query(betsCollection, limit(50));
  
  return onSnapshot(q, (snap) => {
    const records: BettingRecord[] = [];
    snap.forEach((d) => {
      records.push(d.data() as BettingRecord);
    });
    records.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    if (records.length > 0) {
      callback(records);
    }
  }, (err) => {
    console.warn('Betting records snapshot error (fallback to local):', err);
  });
};

// SYSTEM ECONOMY & AUDIT
export const saveEconomyConfigToFirestore = async (config: AdminEconomyConfig): Promise<void> => {
  try {
    const configRef = doc(db, 'system', 'economyConfig');
    await setDoc(configRef, config, { merge: true });
  } catch (error) {
    console.error('Firestore saveEconomyConfig error:', error);
  }
};

export const saveAuditLogToFirestore = async (log: AuditLog): Promise<void> => {
  try {
    const logRef = doc(db, 'auditLogs', log.id);
    await setDoc(logRef, log);
  } catch (error) {
    console.error('Firestore saveAuditLog error:', error);
  }
};

export const saveGameEngineConfigToFirestore = async (
  gameId: string, 
  config: GameEngineConfig
): Promise<void> => {
  try {
    const engineRef = doc(db, 'gameConfigs', gameId);
    await setDoc(engineRef, config, { merge: true });
  } catch (error) {
    console.error('Firestore saveGameEngineConfig error:', error);
  }
};
