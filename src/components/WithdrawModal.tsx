import React, { useState } from 'react';
import { X, ArrowUpCircle, AlertTriangle, ShieldCheck, Check, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { sound } from '../utils/audio';

export const WithdrawModal: React.FC = () => {
  const { isWithdrawOpen, setIsWithdrawOpen, user, processWithdraw } = useApp();

  const [withdrawMethod, setWithdrawMethod] = useState<'bkash' | 'nagad' | 'rocket'>('bkash');
  const [amount, setAmount] = useState<number>(500);
  const [accountNumber, setAccountNumber] = useState<string>(user.boundWallets.bkash || user.phone);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  if (!isWithdrawOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || amount < 200) {
      alert('সর্বনিম্ন উত্তোলনের পরিমাণ ২০০ টাকা।');
      return;
    }
    if (amount > user.balance) {
      alert('অপর্যাপ্ত ব্যালেন্স!');
      return;
    }
    if (!accountNumber.trim()) {
      alert('অনুগ্রহ করে আপনার ওয়ালেট নম্বর দিন।');
      return;
    }

    setIsSubmitting(true);
    sound.playClick();

    setTimeout(async () => {
      const res = await processWithdraw(amount, withdrawMethod, accountNumber);
      setIsSubmitting(false);
      if (res.success) {
        alert(res.message);
        setIsWithdrawOpen(false);
      } else {
        alert(res.message);
      }
    }, 700);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#0C1913] border-2 border-amber-500/40 rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden text-[#F5F7F6]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-[#10221A] border-b border-emerald-900/60">
          <div className="flex items-center gap-2 text-base sm:text-lg font-black text-[#FFC857]">
            <ArrowUpCircle size={22} />
            <span>টাকা উত্তোলন (Withdrawal)</span>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              setIsWithdrawOpen(false);
            }}
            className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-emerald-950 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 max-h-[80vh] overflow-y-auto no-scrollbar">
          {/* Turnover Status Alert */}
          {user.turnoverRequired > 0.01 ? (
            <div className="bg-amber-950/60 border border-amber-500/50 p-3.5 rounded-2xl flex items-start gap-3 text-xs text-amber-200">
              <AlertTriangle size={18} className="text-[#FFC857] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-white block mb-0.5">অপূর্ণ প্রয়োজনীয় টার্নওভার:</span>
                আপনার অ্যাকাউন্টে এখনও <span className="font-bold text-[#FFC857]">৳ {user.turnoverRequired.toFixed(2)}</span> টাকার টার্নওভার অবশিষ্ট আছে। গেম খেলে টার্নওভার সম্পন্ন করুন।
              </div>
            </div>
          ) : (
            <div className="bg-emerald-950/60 border border-[#00E676]/40 p-3 rounded-2xl flex items-center gap-2 text-xs text-emerald-300">
              <Check size={16} className="text-[#00E676]" />
              <span>আপনার প্রয়োজনীয় সমস্ত টার্নওভার সম্পন্ন হয়েছে! সরাসরি উত্তোলন করতে পারবেন।</span>
            </div>
          )}

          {/* Current Balance */}
          <div className="bg-[#10221A] p-3 rounded-2xl border border-emerald-900 flex justify-between items-center">
            <span className="text-xs text-slate-400">উত্তোলনযোগ্য ব্যালেন্স:</span>
            <span className="text-lg font-mono font-black text-[#FFC857]">৳ {user.balance.toFixed(2)}</span>
          </div>

          {/* Select Payment Channel */}
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-2">
              উত্তোলন মাধ্যম বেছে নিন:
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'bkash', name: 'বিকাশ' },
                { id: 'nagad', name: 'নগদ' },
                { id: 'rocket', name: 'রকেট' }
              ].map(m => (
                <button
                  type="button"
                  key={m.id}
                  onClick={() => {
                    sound.playClick();
                    setWithdrawMethod(m.id as any);
                    setAccountNumber(user.boundWallets[m.id as keyof typeof user.boundWallets] || user.phone);
                  }}
                  className={`py-2.5 rounded-xl border text-center font-bold text-xs transition-all ${
                    withdrawMethod === m.id
                      ? 'bg-gradient-to-r from-amber-400 to-[#FFC857] text-black border-white shadow-md'
                      : 'bg-[#10221A] border-emerald-900 text-slate-300'
                  }`}
                >
                  {m.name}
                </button>
              ))}
            </div>
          </div>

          {/* Account Number input */}
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">
              প্রাপক {withdrawMethod.toUpperCase()} নম্বর:
            </label>
            <input
              type="text"
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
              placeholder="১১ ডিজিট মোবাইল নম্বর দিন"
              className="w-full px-3 py-2.5 rounded-xl bg-[#10221A] border border-emerald-900 text-xs font-mono text-white"
            />
          </div>

          {/* Amount input */}
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">
              উত্তোলনের পরিমাণ (৳ BDT):
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">৳</span>
              <input
                type="number"
                min="200"
                max={user.balance}
                value={amount}
                onChange={(e) => setAmount(parseInt(e.target.value) || 0)}
                className="w-full pl-7 pr-3 py-2.5 rounded-xl bg-[#10221A] border border-emerald-900 font-mono text-sm text-white font-bold"
              />
            </div>
          </div>

          {/* Guidelines */}
          <div className="bg-[#07110D] p-3 rounded-xl border border-emerald-950 text-[11px] text-slate-400 flex items-center gap-2">
            <Clock size={16} className="text-[#FFC857] shrink-0" />
            <span>গড় উত্তোলন সময় ৬০-১২০ সেকেন্ড। ২৪ ঘণ্টা স্বয়ংক্রিয় সিস্টেম।</span>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-[#FFC857] text-black font-black text-base shadow-xl shadow-amber-500/20 hover:brightness-110 active:scale-95 transition-all cursor-pointer"
          >
            {isSubmitting ? 'প্রক্রিয়াধীন...' : 'উত্তোলনের আবেদন করুন (Withdraw ৳' + amount + ')'}
          </button>
        </form>
      </div>
    </div>
  );
};
