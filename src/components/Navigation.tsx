import React from 'react';
import { 
  Flame, 
  Gamepad2, 
  Plane, 
  Fish, 
  Tv, 
  Trophy, 
  Swords, 
  Club, 
  Ticket, 
  Smartphone, 
  Gift, 
  Home
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GameCategory } from '../types';
import { translations } from '../utils/i18n';
import { sound } from '../utils/audio';

export const Navigation: React.FC = () => {
  const { activeCategory, setActiveCategory, language, setActiveGameId, setIsGoldenEggOpen } = useApp();
  const t = translations[language];

  interface NavItem {
    id: GameCategory | 'app' | 'promotion' | 'home';
    label: string;
    icon: React.ReactNode;
    isHighlight?: boolean;
    onClick?: () => void;
  }

  const navItems: NavItem[] = [
    { id: 'home', label: t.home, icon: <Home size={17} /> },
    { id: 'hot', label: t.hot, icon: <Flame size={17} className="text-[#FFC857]" /> },
    { id: 'slots', label: t.slots, icon: <Gamepad2 size={17} /> },
    { id: 'fishing', label: t.fishing, icon: <Fish size={17} /> },
    { id: 'live', label: t.live, icon: <Tv size={17} /> },
    { id: 'sports', label: t.sports, icon: <Trophy size={17} /> },
    { id: 'esports', label: t.esports, icon: <Swords size={17} /> },
    { id: 'poker', label: t.poker, icon: <Club size={17} /> },
    { id: 'lottery', label: t.lottery, icon: <Ticket size={17} /> },
    { 
      id: 'app', 
      label: t.app, 
      icon: <Smartphone size={17} />,
      onClick: () => {
        const el = document.getElementById('app-download-section');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }
    },
    { 
      id: 'promotion', 
      label: t.promotion, 
      icon: <Gift size={17} className="text-[#FFC857]" />,
      onClick: () => {
        setIsGoldenEggOpen(true);
      }
    }
  ];

  return (
    <nav className="bg-[#0C1913] border-b border-[#1A2E26] sticky top-[69px] z-30 shadow-md">
      <div className="max-w-7xl mx-auto px-2 sm:px-4">
        <div className="flex items-center overflow-x-auto no-scrollbar py-2.5 gap-1.5 sm:gap-2">
          {navItems.map((item) => {
            const isActive = activeCategory === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  sound.playClick();
                  if (item.onClick) {
                    item.onClick();
                  } else {
                    setActiveCategory(item.id as GameCategory);
                    setActiveGameId(null);
                  }
                }}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#10221A] text-[#00E676] border-l-4 border-[#00E676] shadow-[0_0_15px_rgba(0,230,118,0.15)] font-extrabold'
                    : item.isHighlight
                    ? 'bg-[#07110D] text-[#FFC857] hover:text-white hover:bg-[#10221A] border border-[#1A2E26]'
                    : 'text-[#91A49B] hover:text-[#F5F7F6] hover:bg-[#10221A]'
                }`}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};
