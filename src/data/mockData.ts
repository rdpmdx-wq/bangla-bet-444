import { GameItem, Promotion } from '../types';

export const INITIAL_GAMES: GameItem[] = [
  {
    id: 'crash-444',
    name: '444 Sky Rush',
    nameBn: '৪৪৪ স্কাই রাশ ক্র্যাশ',
    category: 'crash',
    provider: 'NUR Core',
    rating: 5.0,
    isHot: true,
    thumbnail: 'https://images.unsplash.com/photo-1517976487507-5b3b4b45f912?auto=format&fit=crop&w=600&q=80',
    minBet: 10,
    maxBet: 50000,
    rtp: 97.0,
    volatility: 'High',
    descriptionBn: 'আসল ক্র্যাশ গেম ইঞ্জিন। বিমান ওঠার সাথে সাথে মাল্টিপ্লায়ার বাড়ে!'
  },
  {
    id: 'slot-bangla-777',
    name: 'NUR 777 Super Fortune',
    nameBn: '৭৭৭ সুপার ফরচুন স্লট',
    category: 'slots',
    provider: 'JILI Games',
    rating: 4.9,
    isHot: true,
    thumbnail: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?auto=format&fit=crop&w=600&q=80',
    minBet: 5,
    maxBet: 25000,
    rtp: 96.5,
    volatility: 'Medium',
    descriptionBn: '৫-রিল ক্লাসিক গোল্ডেন ড্রাগন স্লট উইথ ফ্রি স্পিন বোনাস।'
  },
  {
    id: 'fishing-ocean-hunt',
    name: 'Mega Ocean Fishing Hunter',
    nameBn: 'মেগা ওশান ফিশিং হান্টার',
    category: 'fishing',
    provider: 'JDB Gaming',
    rating: 4.8,
    isHot: true,
    thumbnail: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=600&q=80',
    minBet: 2,
    maxBet: 10000,
    rtp: 96.2,
    volatility: 'Medium',
    descriptionBn: 'লেজার কামান দিয়ে গভীর সমুদ্রের গোল্ডেন ড্রাগন ও হাঙর শিকার করুন।'
  },
  {
    id: 'roulette-lightning',
    name: 'European Lightning Roulette',
    nameBn: 'ইউরোপিয়ান লাইটনিং রুলেট',
    category: 'live',
    provider: 'Evolution Gaming',
    rating: 4.9,
    isHot: true,
    thumbnail: 'https://images.unsplash.com/photo-1511193311914-0346f16efe90?auto=format&fit=crop&w=600&q=80',
    minBet: 20,
    maxBet: 50000,
    rtp: 97.3,
    volatility: 'Low',
    descriptionBn: 'লাইভ ডিলার টেবিল রুলেট উইথ ৫০০x লাকি স্ট্রাইক।'
  },
  {
    id: 'dragon-tiger',
    name: 'Dragon Tiger Live Arena',
    nameBn: 'ড্রাগন টাইগার এরিনা',
    category: 'live',
    provider: 'Sexy Baccarat',
    rating: 4.7,
    isHot: false,
    thumbnail: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=600&q=80',
    minBet: 10,
    maxBet: 30000,
    rtp: 96.8,
    volatility: 'Low',
    descriptionBn: 'এক কার্ড ড্রাগন বনাম টাইগার দ্রুতগতির টেবিল অ্যাকশন।'
  },
  {
    id: 'slot-golden-empire',
    name: 'Golden Empire Megaways',
    nameBn: 'গোল্ডেন এম্পায়ার মেগাওয়েজ',
    category: 'slots',
    provider: 'PG Soft',
    rating: 4.8,
    isHot: false,
    isNew: true,
    thumbnail: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80',
    minBet: 10,
    maxBet: 20000,
    rtp: 96.7,
    volatility: 'High',
    descriptionBn: 'ইনকা সাম্রাজ্যের সোনার ট্রেজার ও ক্যাসকেডিং মাল্টিপ্লায়ার।'
  },
  {
    id: 'money-coming',
    name: 'Money Coming Wild 777',
    nameBn: 'মানি কামিং ওয়াইল্ড',
    category: 'slots',
    provider: 'JILI Games',
    rating: 4.9,
    isHot: true,
    thumbnail: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=600&q=80',
    minBet: 5,
    maxBet: 15000,
    rtp: 97.1,
    volatility: 'High',
    descriptionBn: 'টাকার চাকা ঘোরান এবং তাত্ক্ষণিক জ্যাকপট জয় করুন।'
  },
  {
    id: 'fortune-gems',
    name: 'Fortune Gems 2',
    nameBn: 'ফরচুন জেমস ২',
    category: 'slots',
    provider: 'FC Gaming',
    rating: 4.8,
    isHot: true,
    thumbnail: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=600&q=80',
    minBet: 10,
    maxBet: 40000,
    rtp: 96.4,
    volatility: 'Medium',
    descriptionBn: 'রত্ন ও মুক্তার লাকি কম্বিনেশনে ১০,০০০x পেআউট।'
  }
];

export const INITIAL_PROMOTIONS: Promotion[] = [
  {
    id: 'promo-1',
    titleBn: '১ জন বন্ধুকে আমন্ত্রণ জানান, বোনাস ১৭৭৭ টাকা!',
    titleEn: 'Invite 1 Friend, Get ৳1777 BDT Bonus!',
    subtitleBn: 'যত বেশি রেফার করবেন, তত বেশি উপার্জন!',
    bannerUrl: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?auto=format&fit=crop&w=800&q=80',
    rewardType: 'invite',
    maxBonus: 1777,
    badge: 'হট বোনাস',
    validUntil: '2026-12-31'
  },
  {
    id: 'promo-2',
    titleBn: 'প্রতিদিন লগইন করে সোনার ডিম ভেঙে জিতুন ৭,৭৭৭ টাকা',
    titleEn: 'Daily Login Golden Egg Smash Win Up to ৳7,777',
    subtitleBn: 'প্রতিদিন বিনামূল্যে ১টি সোনার ডিম ভাঙার সুযোগ!',
    bannerUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80',
    rewardType: 'vip',
    maxBonus: 7777,
    badge: 'দৈনিক উপহার',
    validUntil: '2026-12-31'
  },
  {
    id: 'promo-3',
    titleBn: 'প্রথম জমায় ৫০% লাকি বোনাস - সর্বোচ্চ ১০,০০০ টাকা',
    titleEn: 'First Deposit 50% Lucky Bonus up to ৳10,000',
    subtitleBn: 'বিকাশ ও নগদ দিয়ে প্রথম রিচার্জে পান ৫০% ক্যাশব্যাক!',
    bannerUrl: 'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=800&q=80',
    rewardType: 'deposit_bonus',
    percentageBonus: 50,
    maxBonus: 10000,
    badge: 'ওয়েলকাম প্যাক',
    validUntil: '2026-12-31'
  },
  {
    id: 'promo-4',
    titleBn: 'USDT, ETH এবং TRX জমায় ৫% অতিরিক্ত রিবেট বোনাস',
    titleEn: 'Crypto Deposit USDT/TRX/ETH 5% Instant Rebate',
    subtitleBn: 'ক্রিপ্টোকারেন্সি দিয়ে জমা করলেই আনলিমিটেড ৫% বোনাস!',
    bannerUrl: 'https://images.unsplash.com/photo-1622979135225-d2ba269bc1df?auto=format&fit=crop&w=800&q=80',
    rewardType: 'deposit_bonus',
    percentageBonus: 5,
    maxBonus: 50000,
    badge: 'ক্রিপ্টো রিবেট',
    validUntil: '2026-12-31'
  }
];

export const RECENT_WINNERS = [
  { user: '*******865', gameBn: 'সুপার এস', amount: 39800, time: '১ মিনিট আগে' },
  { user: '*******656', gameBn: 'ড্রাগন ফিশিং', amount: 39000, time: '২ মিনিট আগে' },
  { user: '*******959', gameBn: '২৪ কয়েনস', amount: 38600, time: '৩ মিনিট আগে' },
  { user: '*******683', gameBn: '৭৭৭ ফরচুন', amount: 38600, time: '৪ মিনিট আগে' },
  { user: '*******531', gameBn: 'স্কাই রাশ ক্র্যাশ', amount: 112000, time: '৫ মিনিট আগে' },
  { user: '*******390', gameBn: 'মানি কামিং', amount: 94825, time: '৭ মিনিট আগে' },
  { user: '*******485', gameBn: 'লাইটনিং রুলেট', amount: 80000, time: '১০ মিনিট আগে' }
];

export const GAME_PROVIDERS = [
  { name: 'JILI', logoText: 'JILI' },
  { name: 'PG Soft', logoText: 'PG SOFT' },
  { name: 'Pragmatic Play', logoText: 'PRAGMATIC' },
  { name: 'Spribe', logoText: 'SPRIBE' },
  { name: 'Evolution', logoText: 'EVOLUTION' },
  { name: 'Fa Chai', logoText: 'FC FA CHAI' },
  { name: 'JDB', logoText: 'JDB' },
  { name: 'Ezugi', logoText: 'EZUGI' },
  { name: 'Microgaming', logoText: 'MICROGAMING' },
  { name: 'Rich88', logoText: 'R88 RICH' },
  { name: 'BTI Sports', logoText: 'BTI' },
  { name: 'Saba Sports', logoText: 'SABA' }
];

export const TICKER_ANNOUNCEMENTS = [
  'টাকা তোলার সমস্যা? আমাদের ২৪/৭ সাপোর্ট এজেন্টের সাথে যোগাযোগ করুন। গড় উত্তোলন সময় ৯০ সেকেন্ড!',
  'Bangla Bet 444 প্ল্যাটফর্মে স্বাগতম! প্রতিদিন লগইন করে জিতে নিন সোনার ডিমের আকর্ষণীয় পুরস্কার।',
  'নতুন সদস্য উৎসব: প্রথম ও দ্বিতীয় জমায় পান বিশাল ক্যাশব্যাক বোনাস ও ফ্রি স্পিন রিওয়ার্ড!',
  'স্কাই রাশ ক্র্যাশের নতুন রাউন্ড শুরু হয়েছে - সর্বোচ্চ ১০০০০x মাল্টিপ্লায়ার জেতার সুযোগ!'
];
