import React from 'react';
import { Volume2 } from 'lucide-react';
import { TICKER_ANNOUNCEMENTS } from '../data/mockData';

export const AnnouncementBar: React.FC = () => {
  return (
    <div className="bg-[#0C1913] border-b border-[#1A2E26] text-xs py-1.5 px-3">
      <div className="max-w-7xl mx-auto flex items-center gap-2">
        <div className="flex items-center gap-1.5 text-[#FFC857] font-bold shrink-0 bg-[#07110D] px-2.5 py-0.5 rounded-lg border border-[#1A2E26]">
          <Volume2 size={13} className="text-[#00E676] animate-pulse" />
          <span className="text-[11px] uppercase tracking-wider">ঘোষণা</span>
        </div>

        <div className="overflow-hidden whitespace-nowrap w-full relative">
          <div className="inline-block animate-marquee text-[#91A49B] font-medium text-[11px]">
            {TICKER_ANNOUNCEMENTS.join('  •  ')}
          </div>
        </div>
      </div>
    </div>
  );
};
