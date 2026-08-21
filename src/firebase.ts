// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getAuth, signInAnonymously, onAuthStateChanged, User } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
export const firebaseConfig = {
  apiKey: "AIzaSyCTMOpA7A-Q_Chll8vG32cdIe-absHE-Q0",
  authDomain: "banglabat.firebaseapp.com",
  projectId: "banglabat",
  storageBucket: "banglabat.firebasestorage.app",
  messagingSenderId: "1019274799627",
  appId: "1:1019274799627:web:4cb4df6786b34a3659f50e",
  measurementId: "G-S8GV0DXRLG"
};

// Initialize Firebase (guard against multiple initializations)
export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Initialize Firebase Auth & Firestore
export const auth = getAuth(app);
export const db = getFirestore(app);

// Authenticate session seamlessly to satisfy Firestore security rules
export const ensureFirebaseAuth = async (): Promise<User | null> => {
  if (auth.currentUser) return auth.currentUser;
  try {
    const cred = await signInAnonymously(auth);
    return cred.user;
  } catch (err) {
    // If anonymous auth is disabled on console, proceed gracefully
    return null;
  }
};

if (typeof window !== "undefined") {
  ensureFirebaseAuth().catch(() => {});
}

// Initialize Analytics safely in browser environments
export let analytics: ReturnType<typeof getAnalytics> | null = null;
if (typeof window !== "undefined") {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  }).catch(() => {
    // Analytics not supported in this environment
  });
}

export default app;
