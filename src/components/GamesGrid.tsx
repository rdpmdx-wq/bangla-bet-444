import React, { useState } from 'react';
import { Flame, Star, Play, Search, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { INITIAL_GAMES, GAME_PROVIDERS } from '../data/mockData';
import { sound } from '../utils/audio';

export const GamesGrid: React.FC = () => {
  const { activeCategory, setActiveGameId } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProvider, setSelectedProvider] = useState<string>('all');

  const getCategoryTitle = () => {
    switch (activeCategory) {
      case 'home':
        return 'সমস্ত ফিচার্ড গেম (All Featured Games)';
      case 'hot':
        return '🔥 হট ও সুপার ট্রেন্ডিং গেম (Hot & Trending Games)';
      case 'slots':
        return '🎰 স্লট মেশিন গেমস (Slots Collection)';
      case 'fishing':
        return '🎣 ফিশিং হান্টার গেমস (Fishing Arcade)';
      case 'live':
        return '🎥 লাইভ ডিলার ক্যাসিনো (Live Casino)';
      case 'sports':
        return '⚽ স্পোর্টস বেটিং (Sportsbook)';
      case 'esports':
        return '🎮 ই-স্পোর্টস টুর্নামেন্ট (E-Sports)';
      case 'poker':
        return '♠️ পোকার ও টেবিল গেম (Poker & Cards)';
      case 'lottery':
        return '🎟️ লটারি ও কেনো (Lottery)';
      default:
        return 'গেম কালেকশন (Game Collection)';
    }
  };

  const filteredGames = INITIAL_GAMES.filter(game => {
    const matchesCategory = 
      activeCategory === 'home' 
        ? true 
        : activeCategory === 'hot' 
        ? (Boolean(game.isHot) || game.category === 'hot') 
        : game.category === activeCategory;
    const matchesSearch = game.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          game.nameBn.includes(searchQuery);
    const matchesProvider = selectedProvider === 'all' ? true : game.provider.toLowerCase().includes(selectedProvider.toLowerCase());
    return matchesCategory && matchesSearch && matchesProvider;
  });

  return (
    <div className="max-w-7xl mx-auto px-2 sm:px-4 py-4">
      {/* Search & Provider Filter Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5 bg-[#0C1913] p-3.5 rounded-2xl border border-[#1A2E26]">
        {/* Search Bar */}
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#91A49B]" />
          <input
            type="text"
            placeholder="গেম খুঁজুন (Search Games)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-3 py-2 rounded-xl bg-[#07110D] border border-[#1A2E26] text-xs text-white placeholder-[#91A49B] focus:outline-none focus:border-[#00E676]"
          />
        </div>

        {/* Provider horizontal chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
          <button
            onClick={() => { sound.playClick(); setSelectedProvider('all'); }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              selectedProvider === 'all' 
                ? 'bg-[#00E676] text-[#07110D] shadow-[0_0_15px_rgba(0,230,118,0.3)]' 
                : 'bg-[#10221A] text-[#91A49B] hover:text-[#F5F7F6] border border-[#1A2E26]'
            }`}
          >
            সমস্ত (All)
          </button>
          {GAME_PROVIDERS.slice(0, 6).map(p => (
            <button
              key={p.name}
              onClick={() => { sound.playClick(); setSelectedProvider(p.name); }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                selectedProvider === p.name 
                  ? 'bg-[#00E676] text-[#07110D] shadow-[0_0_15px_rgba(0,230,118,0.3)]' 
                  : 'bg-[#10221A] text-[#91A49B] hover:text-[#F5F7F6] border border-[#1A2E26]'
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>

      {/* Section Title with Immersive UI Pill */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2.5">
          <span className="w-2 h-6 bg-[#00E676] rounded-full shadow-[0_0_8px_#00E676]"></span>
          <span>{getCategoryTitle()}</span>
        </h2>
        
        <div className="flex gap-2">
          <button className="w-8 h-8 rounded-lg bg-[#10221A] flex items-center justify-center border border-[#1A2E26] text-[#91A49B] hover:text-[#00E676] transition-colors">
            <ChevronLeft size={16} />
          </button>
          <button className="w-8 h-8 rounded-lg bg-[#10221A] flex items-center justify-center border border-[#1A2E26] text-[#00E676] hover:brightness-110 transition-colors">
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Grid of Games styled with aspect-[4/5] from Immersive UI */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 sm:gap-4">
        {filteredGames.map((game) => (
          <div
            key={game.id}
            onClick={() => {
              sound.playClick();
              setActiveGameId(game.id);
            }}
            className="flex flex-col gap-2 group cursor-pointer"
          >
            {/* Card Container */}
            <div className="aspect-[4/5] bg-[#10221A] rounded-2xl border border-[#1A2E26] hover:border-[#00E676] overflow-hidden relative transition-all duration-300 shadow-lg group-hover:shadow-[0_0_20px_rgba(0,230,118,0.2)]">
              {/* Background Thumbnail */}
              <img
                src={game.thumbnail}
                alt={game.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 opacity-85 group-hover:opacity-100"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#07110D] via-transparent to-transparent opacity-90" />

              {/* Tag / Category Badge */}
              <div className="absolute top-2.5 left-2.5 z-10">
                {game.isHot ? (
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-red-600/90 text-white shadow-sm">
                    HOT
                  </span>
                ) : game.isNew ? (
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-[#00E676] text-[#07110D] shadow-sm">
                    ORIGINAL
                  </span>
                ) : (
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-[#0C1913]/90 text-[#FFC857] border border-[#1A2E26]">
                    {game.provider}
                  </span>
                )}
              </div>

              {/* Hover Play Button Overlay matching Immersive Theme */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#07110D] to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-20">
                <div className="w-12 h-12 rounded-full bg-[#00E676] text-[#07110D] flex items-center justify-center shadow-[0_0_25px_rgba(0,230,118,0.5)] transform scale-75 group-hover:scale-100 transition-transform">
                  <Play size={22} className="fill-[#07110D] ml-0.5" />
                </div>
              </div>

              {/* Bottom Card Footer Text */}
              <div className="p-3 absolute bottom-0 left-0 right-0 z-10">
                <div className="text-[#00E676] text-[10px] font-bold tracking-wide uppercase">
                  {game.category.toUpperCase()}
                </div>
              </div>
            </div>

            {/* Game Info Details */}
            <div className="px-1">
              <div className="text-xs sm:text-sm font-bold text-[#F5F7F6] group-hover:text-[#00E676] transition-colors truncate">
                {game.nameBn}
              </div>
              <div className="flex items-center justify-between mt-0.5">
                <div className="flex text-[#FFC857] text-[10px]">
                  ★★★★★
                </div>
                <div className="text-[10px] font-mono text-[#91A49B]">
                  RTP {game.rtp}%
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
