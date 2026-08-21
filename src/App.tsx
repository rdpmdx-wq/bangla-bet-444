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
import { RedEnvelopeRainModal } from './components/RedEnvelopeRainModal';
import { SupportChatModal } from './components/SupportChatModal';
import { FirebaseDiagnosticsModal } from './components/FirebaseDiagnosticsModal';
import { Footer } from './components/Footer';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AdminHeader } from './components/admin/AdminHeader';
import { CrashGame } from './components/games/CrashGame';
import { SlotGame } from './components/games/SlotGame';
import { FishingGame } from './components/games/FishingGame';
import { RouletteGame } from './components/games/RouletteGame';
import { AuthScreen } from './components/auth/AuthScreen';
import { ArrowLeft } from 'lucide-react';
import { sound } from './utils/audio';

const MainLayout: React.FC = () => {
  const { 
    user,
    adminMode, 
    activeCategory, 
    activeGameId, 
    setActiveGameId, 
    isAuthenticated,
    isFirebaseDiagnosticsOpen,
    setIsFirebaseDiagnosticsOpen
  } = useApp();

  // First step: Login or Sign Up screen
  if (!isAuthenticated) {
    return (
      <>
        <AuthScreen />
        <SupportChatModal />
        <FirebaseDiagnosticsModal 
          isOpen={isFirebaseDiagnosticsOpen} 
          onClose={() => setIsFirebaseDiagnosticsOpen(false)} 
        />
      </>
    );
  }

  // When Admin Panel is opened, show only if user has admin or owner role
  if (adminMode && (user.role === 'admin' || user.role === 'owner')) {
    return (
      <div className="min-h-screen bg-[#07110D] text-[#F5F7F6] font-sans selection:bg-amber-500 selection:text-black flex flex-col justify-between">
        <div>
          <AdminHeader />
          <main className="py-2">
            <AdminDashboard />
          </main>
        </div>
        <footer className="py-4 text-center text-xs text-[#91A49B] border-t border-[#1A2E26] bg-[#0C1913]">
          <p>BANGLA BET 444 Admin Control • Secure Cloud Session Active ({user.role === 'owner' ? '👑 Owner' : '🛡️ Admin'})</p>
        </footer>
        <FirebaseDiagnosticsModal 
          isOpen={isFirebaseDiagnosticsOpen} 
          onClose={() => setIsFirebaseDiagnosticsOpen(false)} 
        />
      </div>
    );
  }

  // Check if user is currently on the Home page
  const isHomePage = activeCategory === 'home';

  // Regular Player Platform Lobby & Games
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
          {activeGameId ? (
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
              {/* Hero Banner Carousel (Only rendered on Home page) */}
              {isHomePage && <HeroCarousel />}

              {/* Games Catalog Grid */}
              <GamesGrid />

              {/* Official App Download section (Only on Home page) */}
              {isHomePage && <AppDownloadSection />}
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
      <RedEnvelopeRainModal />
      <SupportChatModal />
      <FirebaseDiagnosticsModal 
        isOpen={isFirebaseDiagnosticsOpen} 
        onClose={() => setIsFirebaseDiagnosticsOpen(false)} 
      />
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
