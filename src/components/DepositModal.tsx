import React, { useState } from 'react';
import { X, ArrowDownCircle, Copy, Check, Info, ShieldCheck, CreditCard } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { sound } from '../utils/audio';

export const DepositModal: React.FC = () => {
  const { isDepositOpen, setIsDepositOpen, processDeposit, user } = useApp();

  const [selectedMethod, setSelectedMethod] = useState<'bkash' | 'nagad' | 'rocket' | 'usdt'>('bkash');
  const [amount, setAmount] = useState<number>(500);
  const [senderNumber, setSenderNumber] = useState<string>(user.phone || '01741837484');
  const [trxId, setTrxId] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  if (!isDepositOpen) return null;

  const quickAmounts = [500, 1000, 2000, 5000, 10000, 25000, 50000, 100000, 500000];

  const agentNumbers: Record<string, string> = {
    bkash: '01799283719',
    nagad: '01882910482',
    rocket: '01912998341',
    usdt: 'TQn9Y2khEsLJW1ChV8mJ51F5F7aN888888'
  };

  const handleCopyAgent = () => {
    sound.playClick();
    navigator.clipboard.writeText(agentNumbers[selectedMethod]);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || amount < 500) {
      alert('সর্বনিম্ন জমার পরিমাণ ৫০০ টাকা।');
      return;
    }
    if (amount > 500000) {
      alert('সর্বোচ্চ জমার পরিমাণ ৫০০,০০০ টাকা।');
      return;
    }
    if (!trxId.trim()) {
      alert('অনুগ্রহ করে ট্রানজ্যাকশন আইডি (TrxID) প্রদান করুন।');
      return;
    }
    if (!senderNumber.trim()) {
      alert('অনুগ্রহ করে আপনার প্রেরক ওয়ালেট নম্বর দিন।');
      return;
    }

    setIsSubmitting(true);
    sound.playClick();

    setTimeout(async () => {
      const res = await processDeposit(amount, selectedMethod, trxId, senderNumber);
      setIsSubmitting(false);
      if (res.success) {
        alert(res.message);
        setTrxId('');
        setIsDepositOpen(false);
      } else {
        alert(res.message);
      }
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#0C1913] border-2 border-emerald-500/50 rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden text-[#F5F7F6]">
        {/* Header matching screenshot 3 */}
        <div className="flex items-center justify-between px-5 py-4 bg-[#10221A] border-b border-emerald-900/60">
          <div className="flex items-center gap-2 text-base sm:text-lg font-black text-[#00E676]">
            <ArrowDownCircle size={22} />
            <span>ডিপোজিট রিচার্জ (Deposit)</span>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              setIsDepositOpen(false);
            }}
            className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-emerald-950 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 max-h-[80vh] overflow-y-auto no-scrollbar">
          {/* Select Payment Channel */}
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-2">
              পেমেন্ট মেথড বেছে নিন:
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[
                { id: 'bkash', name: 'বিকাশ', color: 'bg-pink-700/30 border-pink-500' },
                { id: 'nagad', name: 'নগদ', color: 'bg-orange-700/30 border-orange-500' },
                { id: 'rocket', name: 'রকেট', color: 'bg-purple-700/30 border-purple-500' },
                { id: 'usdt', name: 'USDT', color: 'bg-emerald-700/30 border-emerald-500' }
              ].map(method => (
                <button
                  type="button"
                  key={method.id}
                  onClick={() => {
                    sound.playClick();
                    setSelectedMethod(method.id as any);
                  }}
                  className={`p-2.5 rounded-xl border text-center font-bold text-xs transition-all ${
                    selectedMethod === method.id
                      ? `${method.color} shadow-lg scale-105 text-white font-extrabold`
                      : 'bg-[#10221A] border-emerald-900/60 text-slate-400 hover:text-white'
                  }`}
                >
                  {method.name}
                </button>
              ))}
            </div>
          </div>

          {/* Official Agent Number Box */}
          <div className="bg-[#10221A] p-3.5 rounded-2xl border border-emerald-500/40">
            <div className="flex justify-between items-center text-xs mb-1.5">
              <span className="text-slate-300 font-semibold">
                {selectedMethod.toUpperCase()} এজেন্ট নম্বর (Cash Out / Send Money):
              </span>
              <span className="text-[10px] bg-emerald-500/20 text-[#00E676] px-1.5 py-0.5 rounded font-bold">
                সক্রিয়
              </span>
            </div>

            <div className="flex items-center justify-between bg-[#07110D] px-3 py-2 rounded-xl border border-emerald-900">
              <span className="font-mono font-black text-sm text-[#FFC857] truncate mr-2">
                {agentNumbers[selectedMethod]}
              </span>
              <button
                type="button"
                onClick={handleCopyAgent}
                className="flex items-center gap-1 text-xs bg-[#162E23] hover:bg-emerald-800 text-[#00E676] px-2.5 py-1 rounded-lg font-bold transition-colors"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>{copied ? 'কপি হয়েছে' : 'কপি করুন'}</span>
              </button>
            </div>
          </div>

          {/* Quick Amounts */}
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-2">
              জমার পরিমাণ নির্বাচন করুন (৳ BDT):
            </label>
            <div className="grid grid-cols-4 gap-2 mb-2">
              {quickAmounts.map(val => (
                <button
                  type="button"
                  key={val}
                  onClick={() => {
                    sound.playClick();
                    setAmount(val);
                  }}
                  className={`py-2 rounded-xl border text-xs font-mono font-bold transition-all ${
                    amount === val
                      ? 'bg-gradient-to-r from-amber-400 to-[#FFC857] text-black border-white shadow-md'
                      : 'bg-[#10221A] border-emerald-900 text-slate-300 hover:border-emerald-500'
                  }`}
                >
                  ৳{val}
                </button>
              ))}
            </div>

            <div className="relative">
              <span className={`absolute left-3 top-1/2 -translate-y-1/2 font-bold text-sm transition-colors ${
                amount && amount < 500 ? 'text-red-400' : 'text-slate-400'
              }`}>৳</span>
              <input
                type="number"
                min="500"
                max="500000"
                value={amount || ''}
                onChange={(e) => setAmount(parseInt(e.target.value) || 0)}
                placeholder="৫০০ থেকে ৫০০,০০০ টাকার মধ্যে পরিমাণ লিখুন..."
                className={`w-full pl-7 pr-3 py-2 rounded-xl font-mono text-sm font-bold transition-all outline-none ${
                  amount && amount < 500
                    ? 'bg-red-950/40 border-2 border-red-500 text-red-300 placeholder-red-400/60 shadow-[0_0_15px_rgba(239,68,68,0.25)] focus:ring-2 focus:ring-red-500'
                    : 'bg-[#10221A] border border-emerald-900 text-white focus:border-[#00E676] focus:ring-1 focus:ring-[#00E676]'
                }`}
              />
            </div>
            {amount > 0 && amount < 500 && (
              <div className="mt-1.5 flex items-center gap-1.5 text-[11px] font-bold text-red-400 bg-red-950/50 px-2.5 py-1 rounded-lg border border-red-500/40 animate-pulse">
                <span>⚠️</span>
                <span>সর্বনিম্ন ডিপোজিট ৫০০ টাকা হতে হবে (Minimum Deposit ৳500)</span>
              </div>
            )}
          </div>

          {/* VIP & Red Envelope Promotion Banner */}
          <div className="bg-gradient-to-r from-amber-500/15 via-[#10221A] to-emerald-500/15 p-3 rounded-2xl border border-amber-500/30 text-xs">
            <div className="flex items-center gap-2 font-bold text-[#FFC857] mb-1">
              <ShieldCheck size={16} />
              <span>ডিপোজিট বোনাস ও VIP আনলক সুবিধা:</span>
            </div>
            <ul className="text-[11px] text-slate-300 space-y-0.5 list-disc list-inside">
              <li>সর্বনিম্ন <strong className="text-emerald-400">৳৫০০ ডিপোজিট</strong> করলে <strong className="text-amber-300">VIP 1</strong> আনলক হবে।</li>
              <li>৳৫০০+ ডিপোজিট করার পর প্রতি ২ ঘণ্টা পরপর <strong className="text-red-400">🧧 লাল খাম বৃষ্টি বোনাস</strong> পাওয়া যাবে!</li>
              <li>সর্বোচ্চ <strong className="text-amber-400">৳৫০০,০০০ ডিপোজিটে</strong> সুপ্রিম VIP 10 স্ট্যাটাস আনলক হবে।</li>
            </ul>
          </div>

          {/* Sender Phone & TrxID inputs */}
          <div className="space-y-3">
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">
                আপনার প্রেরক ওয়ালেট নম্বর:
              </label>
              <input
                type="text"
                value={senderNumber}
                onChange={(e) => setSenderNumber(e.target.value)}
                placeholder="যেমন: 01741837484"
                className="w-full px-3 py-2 rounded-xl bg-[#10221A] border border-emerald-900 text-xs text-white"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">
                ট্রানজ্যাকশন আইডি (TrxID / TxHash):
              </label>
              <input
                type="text"
                value={trxId}
                onChange={(e) => setTrxId(e.target.value)}
                placeholder="টাকা পাঠানোর পর প্রাপ্ত TrxID দিন (যেমন: 9X2901LA)"
                className="w-full px-3 py-2 rounded-xl bg-[#10221A] border border-emerald-500/50 text-xs font-mono text-amber-300 uppercase"
              />
            </div>
          </div>

          {/* Guidelines Note */}
          <div className="bg-[#07110D] p-3 rounded-xl border border-emerald-950 text-[11px] text-slate-400 flex items-start gap-2">
            <Info size={16} className="text-[#00E676] shrink-0 mt-0.5" />
            <p>
              টাকা পাঠানোর পরে প্রাপ্ত ৮-১০ ডিজিটের ট্রানজ্যাকশন আইডি (TrxID) উপরে বসিয়ে নিচের বাটনে চাপ দিন। স্বয়ংক্রিয়ভাবে ব্যালেন্সে টাকা জমা হবে।
            </p>
          </div>

          {/* Submit Action */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#00E676] via-emerald-400 to-[#00C853] text-black font-black text-base shadow-xl shadow-emerald-500/30 hover:brightness-110 active:scale-95 transition-all cursor-pointer"
          >
            {isSubmitting ? 'প্রক্রিয়াধীন...' : 'জমার জন্য আবেদন করুন (Submit Deposit)'}
          </button>
        </form>
      </div>
    </div>
  );
};
