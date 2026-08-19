import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { AnnouncementBar } from './components/AnnouncementBar';
import { Navigation } from './components/Navigation';
import { HeroCarousel } from './components/HeroCarousel';
import { GamesGrid } from './components/GamesGrid';
import { AppDownloadSection } from './components/AppDownloadSection';
import { FloatingSidebar } from './components/FloatingSidebar';
import { PersonalCenterModal } from './components/PersonalCenterModal';
import { DepositModal } from './components/DepositModal';
import { WithdrawModal } from './components/WithdrawModal';
import { GoldenEggModal } from './components/GoldenEggModal';
import { SupportChatModal } from './components/SupportChatModal';
import { Footer } from './components/Footer';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { CrashGame } from './components/games/CrashGame';
import { SlotGame } from './components/games/SlotGame';
import { FishingGame } from './components/games/FishingGame';
import { RouletteGame } from './components/games/RouletteGame';
import { ArrowLeft } from 'lucide-react';
import { sound } from './utils/audio';

const MainLayout: React.FC = () => {
  const { adminMode, activeGameId, setActiveGameId } = useApp();

  return (
    <div className="min-h-screen bg-[#07110D] text-[#F5F7F6] font-sans selection:bg-[#00E676] selection:text-black flex flex-col justify-between">
      <div>
        {/* Sticky Header */}
        <Header />

        {/* Announcement Ticker */}
        <AnnouncementBar />

        {/* Navigation Categories */}
        <Navigation />

        {/* Dynamic Main Body Content */}
        <main>
          {adminMode ? (
            <AdminDashboard />
          ) : activeGameId ? (
            <div>
              {/* Back to Games Bar */}
              <div className="max-w-7xl mx-auto px-4 pt-3 flex items-center justify-between">
                <button
                  onClick={() => {
                    sound.playClick();
                    setActiveGameId(null);
                  }}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#10221A] text-emerald-300 hover:text-white hover:bg-[#162E23] border border-emerald-900 text-xs font-bold transition-colors cursor-pointer"
                >
                  <ArrowLeft size={16} />
                  <span>হোমে ফিরে যান (Back to Lobby)</span>
                </button>
              </div>

              {/* Active Game Screen */}
              {activeGameId === 'crash-444' && <CrashGame />}
              {activeGameId === 'slot-bangla-777' && <SlotGame />}
              {activeGameId === 'fishing-ocean-hunt' && <FishingGame />}
              {activeGameId === 'roulette-lightning' && <RouletteGame />}
              {activeGameId !== 'crash-444' && 
               activeGameId !== 'slot-bangla-777' && 
               activeGameId !== 'fishing-ocean-hunt' && 
               activeGameId !== 'roulette-lightning' && <CrashGame />}
            </div>
          ) : (
            <>
              {/* Hero Banner Carousel */}
              <HeroCarousel />

              {/* Games Catalog Grid */}
              <GamesGrid />

              {/* Official App Download section */}
              <AppDownloadSection />
            </>
          )}
        </main>
      </div>

      {/* Footer */}
      <Footer />

      {/* Floating Action Buttons & Red Envelope */}
      <FloatingSidebar />

      {/* All Platform Modals */}
      <PersonalCenterModal />
      <DepositModal />
      <WithdrawModal />
      <GoldenEggModal />
      <SupportChatModal />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
