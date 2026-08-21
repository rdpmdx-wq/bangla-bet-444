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
import { db, ensureFirebaseAuth } from '../firebase';
import { 
  UserProfile, 
  LedgerEntry, 
  BettingRecord, 
  AdminEconomyConfig, 
  AuditLog, 
  GameEngineConfig 
} from '../types';

// USERS COLLECTION: "users"
export interface FirebaseStatusResult {
  status: 'connected' | 'permission_denied' | 'not_found' | 'network_error' | 'uninitialized' | 'unknown_error';
  message: string;
  details?: string;
  latencyMs?: number;
  projectId: string;
  databasePath: string;
  actionRequired?: string;
}

let lastStatusResult: FirebaseStatusResult = {
  status: 'uninitialized',
  message: 'ফায়ারবেস স্ট্যাটাস এখনও চেক করা হয়নি।',
  projectId: 'banglabat',
  databasePath: 'users, transactions, system'
};

const statusListeners: Array<(status: FirebaseStatusResult) => void> = [];

export const getCachedFirebaseStatus = () => lastStatusResult;

export const subscribeToFirebaseStatus = (cb: (status: FirebaseStatusResult) => void) => {
  statusListeners.push(cb);
  cb(lastStatusResult);
  return () => {
    const idx = statusListeners.indexOf(cb);
    if (idx !== -1) statusListeners.splice(idx, 1);
  };
};

const notifyStatusListeners = (result: FirebaseStatusResult) => {
  lastStatusResult = result;
  statusListeners.forEach(fn => fn(result));
};

// Real-time live probe to test Firestore read & write
export const testFirestoreLiveConnection = async (): Promise<FirebaseStatusResult> => {
  const startTime = Date.now();
  try {
    await ensureFirebaseAuth();
    const testDocRef = doc(db, '_connection_test', 'status_check');
    
    // Attempt Write probe
    await setDoc(testDocRef, {
      testTimestamp: new Date().toISOString(),
      clientTime: Date.now(),
      status: 'active'
    });

    // Attempt Read probe
    const snap = await getDoc(testDocRef);
    const latencyMs = Date.now() - startTime;

    if (snap.exists()) {
      const successResult: FirebaseStatusResult = {
        status: 'connected',
        message: 'ফায়ারবেস ডাটাবেস সম্পূর্ণ সক্রিয় এবং ক্লাউডে ডাটা সফলভাবে সেভ ও লোড হচ্ছে!',
        details: `ক্লাউড রেসপন্স টাইম: ${latencyMs}ms | প্রজেক্ট: banglabat`,
        latencyMs,
        projectId: 'banglabat',
        databasePath: 'Cloud Firestore'
      };
      notifyStatusListeners(successResult);
      return successResult;
    } else {
      throw new Error('Read test failed to retrieve written document');
    }
  } catch (error: any) {
    const latencyMs = Date.now() - startTime;
    const errString = error?.message || error?.code || String(error);
    console.warn('Firebase probe status:', errString);

    let result: FirebaseStatusResult;

    if (errString.includes('permission-denied') || errString.includes('Missing or insufficient permissions')) {
      result = {
        status: 'permission_denied',
        message: 'অনুমতি সমস্যা (Permission Denied): ফায়ারবেস সিকিউরিটি রুলস (Security Rules) রিড/রাইট ব্লক করছে।',
        details: errString,
        latencyMs,
        projectId: 'banglabat',
        databasePath: 'Cloud Firestore',
        actionRequired: 'Firebase Console (console.firebase.google.com) > Firestore Database > Rules ট্যাবে গিয়ে `allow read, write: if true;` দিয়ে Publish করুন।'
      };
    } else if (errString.includes('not-found') || errString.includes('Database does not exist') || errString.includes('NOT_FOUND')) {
      result = {
        status: 'not_found',
        message: 'ডাটাবেস তৈরি করা হয়নি (Database Not Created): banglabat প্রজেক্টে এখনও Firestore তৈরি করা হয়নি।',
        details: errString,
        latencyMs,
        projectId: 'banglabat',
        databasePath: 'Cloud Firestore',
        actionRequired: 'Firebase Console-এ গিয়ে "Create database" এ ক্লিক করে টেস্ট মোড বা প্রোডাকশন মোডে ডাটাবেস চালু করুন।'
      };
    } else if (errString.includes('offline') || errString.includes('unavailable') || errString.includes('Failed to get document because the client is offline')) {
      result = {
        status: 'network_error',
        message: 'নেটওয়ার্ক সংযোগ নেই বা ফায়ারবেস অফলাইন (Client Offline/Unavailable)।',
        details: errString,
        latencyMs,
        projectId: 'banglabat',
        databasePath: 'Cloud Firestore',
        actionRequired: 'আপনার ইন্টারনেট সংযোগ ও ফায়ারপোর্টের অ্যাক্সেস চেক করুন।'
      };
    } else {
      result = {
        status: 'unknown_error',
        message: `ফায়ারবেস সংযোগে সমস্যা হয়েছে: ${errString}`,
        details: errString,
        latencyMs,
        projectId: 'banglabat',
        databasePath: 'Cloud Firestore',
        actionRequired: 'Firebase কনসোল সেটিংস ও রুলস চেক করুন।'
      };
    }

    notifyStatusListeners(result);
    return result;
  }
};

// Run an initial connection test in the background
if (typeof window !== 'undefined') {
  setTimeout(() => {
    testFirestoreLiveConnection().catch(() => {});
  }, 1000);
}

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

export const updateUserRoleInFirestore = async (
  userIdOrPhone: string, 
  role: 'user' | 'admin' | 'owner'
): Promise<void> => {
  try {
    const cleanId = userIdOrPhone.trim().replace(/^0/, '');
    const userRef = doc(db, 'users', cleanId);
    const updateData = { role, updatedAt: new Date().toISOString() };
    
    await updateDoc(userRef, updateData).catch(async () => {
      await setDoc(userRef, updateData, { merge: true });
    });
  } catch (error) {
    console.error('Firestore updateUserRole error:', error);
  }
};

export const getAllUsersFromFirestore = async (): Promise<UserProfile[]> => {
  try {
    const usersCol = collection(db, 'users');
    const snap = await getDocs(query(usersCol, limit(100)));
    const users: UserProfile[] = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data();
      if (data && data.phone) {
        users.push(data as UserProfile);
      }
    });
    return users;
  } catch (error) {
    console.error('Firestore getAllUsers error:', error);
    return [];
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
