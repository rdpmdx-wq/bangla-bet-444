import React, { useState } from 'react';
import { X, Send, Headphones, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { sound } from '../utils/audio';

export const SupportChatModal: React.FC = () => {
  const { isSupportOpen, setIsSupportOpen, user } = useApp();
  const [messages, setMessages] = useState<Array<{ sender: 'agent' | 'user'; text: string; time: string }>>([
    {
      sender: 'agent',
      text: `স্বাগতম Bangla Bet 444 কাস্টমার সাপোর্টে! আমি নূপুর, আপনার ২৪/৭ হেল্পডেস্ক এজেন্ট। ডিপোজিট, উত্তোলন বা গেম সংক্রান্ত কোনো সমস্যায় আমি কীভাবে সাহায্য করতে পারি?`,
      time: 'এখনই'
    }
  ]);
  const [inputText, setInputText] = useState('');

  if (!isSupportOpen) return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    sound.playClick();
    const userMsg = inputText.trim();
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    setMessages(prev => [...prev, { sender: 'user', text: userMsg, time: now }]);
    setInputText('');

    // Instant smart replies
    setTimeout(() => {
      sound.playCashout();
      let reply = `আপনার অনুরোধটি গৃহীত হয়েছে। আপনার অ্যাকাউন্ট ${user.phone} যাচাই করা হচ্ছে। অনুগ্রহ করে ৩০ সেকেন্ড অপেক্ষা করুন।`;
      if (userMsg.toLowerCase().includes('deposit') || userMsg.includes('ডিপোজিট')) {
        reply = `ডিপোজিট সংক্রান্ত তথ্য: টাকা পাঠানোর পর প্রাপ্ত TrxID ডিপোজিট মেনুতে জমা দিন। টাকা সর্বোচ্চ ৯০ সেকেন্ডের মধ্যে যোগ হয়ে যাবে।`;
      } else if (userMsg.toLowerCase().includes('withdraw') || userMsg.includes('উত্তোলন')) {
        reply = `উত্তোলন সংক্রান্ত তথ্য: আপনার অ্যাকাউন্টে পর্যাপ্ত ব্যালেন্স থাকলে এবং প্রয়োজনীয় টার্নওভার সম্পন্ন হলে সরাসরি আপনার বিকাশ/নগদে টাকা চলে যাবে।`;
      }

      setMessages(prev => [...prev, { sender: 'agent', text: reply, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#0C1913] border-2 border-emerald-500/50 rounded-3xl max-w-md w-full h-[550px] shadow-2xl flex flex-col overflow-hidden text-[#F5F7F6]">
        {/* Support Header */}
        <div className="flex items-center justify-between px-4 py-3.5 bg-[#10221A] border-b border-emerald-900">
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=100&q=80"
                alt="Agent"
                className="w-9 h-9 rounded-full object-cover border border-[#00E676]"
              />
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-[#00E676] rounded-full border border-black" />
            </div>
            <div>
              <div className="text-xs font-bold text-white flex items-center gap-1">
                <span>২৪/৭ লাইভ কাস্টমার সাপোর্ট</span>
                <CheckCircle2 size={12} className="text-[#00E676]" />
              </div>
              <div className="text-[10px] text-emerald-400">এজেন্ট নূপুর (অনলাইন)</div>
            </div>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              setIsSupportOpen(false);
            }}
            className="p-1 rounded-full text-slate-400 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* Message Thread */}
        <div className="flex-1 p-4 overflow-y-auto no-scrollbar space-y-3 bg-[#07110D]">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${
                  m.sender === 'user'
                    ? 'bg-gradient-to-r from-emerald-600 to-[#00E676] text-black font-semibold rounded-tr-none'
                    : 'bg-[#10221A] text-slate-200 border border-emerald-900 rounded-tl-none'
                }`}
              >
                {m.text}
              </div>
              <span className="text-[9px] text-slate-500 mt-0.5 px-1 font-mono">{m.time}</span>
            </div>
          ))}
        </div>

        {/* Chat Input */}
        <form onSubmit={handleSend} className="p-3 bg-[#10221A] border-t border-emerald-900 flex gap-2">
          <input
            type="text"
            placeholder="আপনার বার্তা লিখুন..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="flex-1 px-3 py-2 rounded-xl bg-[#07110D] border border-emerald-900 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#00E676]"
          />
          <button
            type="submit"
            className="p-2.5 rounded-xl bg-[#00E676] text-black hover:brightness-110 active:scale-95 transition-all"
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
};
