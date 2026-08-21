import React, { useState, useEffect } from 'react';
import { 
  Database, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  RefreshCw, 
  Copy, 
  Check, 
  ExternalLink, 
  X,
  Server,
  ShieldAlert,
  HelpCircle
} from 'lucide-react';
import { 
  testFirestoreLiveConnection, 
  getCachedFirebaseStatus, 
  subscribeToFirebaseStatus, 
  FirebaseStatusResult 
} from '../services/firebaseDb';
import { sound } from '../utils/audio';

interface FirebaseDiagnosticsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FirebaseDiagnosticsModal: React.FC<FirebaseDiagnosticsModalProps> = ({ isOpen, onClose }) => {
  const [status, setStatus] = useState<FirebaseStatusResult>(getCachedFirebaseStatus());
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [copiedRules, setCopiedRules] = useState<boolean>(false);

  useEffect(() => {
    const unsub = subscribeToFirebaseStatus((s) => {
      setStatus(s);
    });
    return unsub;
  }, []);

  const handleTestNow = async () => {
    sound.playClick();
    setIsLoading(true);
    try {
      const res = await testFirestoreLiveConnection();
      setStatus(res);
    } finally {
      setIsLoading(false);
    }
  };

  const sampleRules = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}`;

  const copyRulesToClipboard = () => {
    navigator.clipboard.writeText(sampleRules);
    setCopiedRules(true);
    sound.playCoin();
    setTimeout(() => setCopiedRules(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-2xl bg-[#07110D] border-2 border-emerald-500/40 rounded-3xl p-5 sm:p-7 shadow-2xl text-white max-h-[90vh] overflow-y-auto no-scrollbar">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-[#10221A] text-slate-400 hover:text-white border border-emerald-900/60 cursor-pointer"
        >
          <X size={18} />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 border-b border-emerald-900/60 pb-4 mb-5">
          <div className="p-2.5 rounded-2xl bg-amber-500/20 text-[#FFC857] border border-amber-500/40">
            <Database size={24} />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-black text-[#FFC857] flex items-center gap-2">
              ফায়ারবেস ডাটাবেস ডায়াগনস্টিকস ও সংযোগ পরীক্ষা
            </h2>
            <p className="text-xs text-slate-400 font-mono">
              Firebase Project: <span className="text-emerald-400 font-bold">{status.projectId}</span> | Realtime Live Probe
            </p>
          </div>
        </div>

        {/* Status Result Card */}
        <div className={`p-4 sm:p-5 rounded-2xl border mb-5 transition-all ${
          status.status === 'connected'
            ? 'bg-emerald-950/40 border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.15)]'
            : status.status === 'permission_denied'
            ? 'bg-amber-950/40 border-amber-500/60 shadow-[0_0_20px_rgba(245,158,11,0.15)]'
            : 'bg-red-950/40 border-red-500/60 shadow-[0_0_20px_rgba(239,68,68,0.15)]'
        }`}>
          <div className="flex items-start gap-3">
            {status.status === 'connected' ? (
              <CheckCircle2 size={24} className="text-[#00E676] shrink-0 mt-0.5" />
            ) : status.status === 'permission_denied' ? (
              <ShieldAlert size={24} className="text-amber-400 shrink-0 mt-0.5" />
            ) : (
              <XCircle size={24} className="text-red-400 shrink-0 mt-0.5" />
            )}

            <div className="flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300">বর্তমান স্ট্যাটাস</span>
                {status.latencyMs && (
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-black/40 border border-white/10 text-emerald-300">
                    রেসপন্স: {status.latencyMs}ms
                  </span>
                )}
              </div>
              <h3 className="text-base sm:text-lg font-bold mt-1 text-white">
                {status.message}
              </h3>

              {status.details && (
                <div className="mt-2 p-2 rounded-xl bg-black/50 border border-white/10 font-mono text-[11px] text-slate-300 break-all">
                  {status.details}
                </div>
              )}
            </div>
          </div>

          {/* Action Trigger Button */}
          <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={handleTestNow}
              disabled={isLoading}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#00E676] text-black font-extrabold text-xs shadow-lg shadow-emerald-500/20 hover:brightness-110 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
              <span>{isLoading ? 'পরীক্ষা চলছে...' : 'পুনরায় লাইভ সংযোগ পরীক্ষা করুন (Test Live Probe)'}</span>
            </button>

            <a
              href="https://console.firebase.google.com/project/banglabat/firestore"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 text-xs text-amber-400 hover:text-amber-300 font-bold underline"
            >
              <span>Firebase Console খুলুন</span>
              <ExternalLink size={12} />
            </a>
          </div>
        </div>

        {/* Diagnostic Guide for Permission Denied / Not Created */}
        {status.status !== 'connected' && (
          <div className="space-y-4 mb-5">
            <div className="bg-[#10221A] p-4 sm:p-5 rounded-2xl border border-amber-500/30">
              <h4 className="text-sm font-black text-[#FFC857] flex items-center gap-2">
                <HelpCircle size={16} />
                <span>ডাটা সেভ না হওয়ার মূল কারণ ও সমাধান (Step-by-Step Fix):</span>
              </h4>

              <ol className="mt-3 space-y-2.5 text-xs text-slate-300 list-decimal list-inside">
                <li className="leading-relaxed">
                  <strong className="text-white">১. ফায়ারবেস কনসোলে যান:</strong>{' '}
                  <a 
                    href="https://console.firebase.google.com/project/banglabat/firestore" 
                    target="_blank" 
                    rel="noreferrer" 
                    className="text-emerald-400 font-mono underline inline-flex items-center gap-1"
                  >
                    console.firebase.google.com/project/banglabat/firestore <ExternalLink size={10} />
                  </a>
                </li>
                <li className="leading-relaxed">
                  <strong className="text-white">২. ডাটাবেস তৈরি না থাকলে:</strong> <strong>"Create database"</strong> বাটনে ক্লিক করে <strong>Test Mode</strong> অথবা <strong>Production Mode</strong> নির্বাচন করে চালু করুন।
                </li>
                <li className="leading-relaxed">
                  <strong className="text-white">৩. Rules ট্যাবে যান এবং সিকিউরিটি রুলস পেস্ট করুন:</strong> ফায়ারবেস কনসোলের <strong>"Rules"</strong> ট্যাবে গিয়ে নিচের রুলসটি পেস্ট করে <strong>"Publish"</strong> বাটনে চাপ দিন:
                </li>
              </ol>

              {/* Copyable Rules Snippet */}
              <div className="mt-3 relative bg-[#07110D] border border-emerald-900 rounded-xl p-3 font-mono text-[11px] text-emerald-300 overflow-x-auto">
                <pre>{sampleRules}</pre>
                <button
                  onClick={copyRulesToClipboard}
                  className="absolute top-2 right-2 flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#10221A] hover:bg-emerald-900/60 border border-emerald-700 text-xs text-white font-bold cursor-pointer transition-all"
                >
                  {copiedRules ? (
                    <>
                      <Check size={12} className="text-[#00E676]" />
                      <span className="text-[#00E676]">কপি হয়েছে!</span>
                    </>
                  ) : (
                    <>
                      <Copy size={12} />
                      <span>রুলস কপি করুন</span>
                    </>
                  )}
                </button>
              </div>

              <p className="text-[11px] text-amber-300/90 mt-2 font-medium">
                💡 রুলস Publish করার পর উপরের <strong>"পুনরায় লাইভ সংযোগ পরীক্ষা করুন"</strong> বাটনে চাপ দিলে ডাটাবেস স্বয়ংক্রিয়ভাবে একটিভ হয়ে যাবে।
              </p>
            </div>
          </div>
        )}

        {/* Structure overview */}
        <div className="bg-[#10221A]/60 p-4 rounded-2xl border border-emerald-900/50 text-xs space-y-2">
          <div className="flex items-center justify-between text-slate-300 font-bold border-b border-emerald-900/40 pb-1.5">
            <span>ফায়ারবেস ডাটাবেস পাথ ও কালেকশনসমূহ</span>
            <span className="text-emerald-400 font-mono">Cloud Firestore</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono text-[11px] text-slate-400">
            <div>📁 <strong>users/{'{phone}'}</strong>: ইউজার প্রোফাইল ও ব্যালেন্স</div>
            <div>📁 <strong>users/{'{phone}'}/ledger</strong>: লেনদেন হিস্ট্রি</div>
            <div>📁 <strong>users/{'{phone}'}/bettingRecords</strong>: বেটিং রেকর্ড</div>
            <div>📁 <strong>transactions</strong>: এডমিন গ্লোবাল ট্রানজেকশন</div>
          </div>
        </div>

      </div>
    </div>
  );
};
