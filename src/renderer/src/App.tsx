import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAppStore, useActiveSettings, useResolvedTheme } from '@/store/useAppStore';
import { AmbientCanvas } from '@/components/AmbientCanvas';
import { TitleBar } from '@/components/TitleBar';
import { Sidebar } from '@/components/Sidebar';
import { LotusEmblem } from '@/components/AvatarBadge';
import { HomePage } from '@/pages/HomePage';
import { JourneyMapPage } from '@/pages/JourneyMapPage';
import { PracticePage } from '@/pages/PracticePage';
import { CustomStudioPage } from '@/pages/CustomStudioPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { SettingsPage } from '@/pages/SettingsPage';
import { AboutPage } from '@/pages/AboutPage';

export const App: React.FC = () => {
  const initialized = useAppStore((s) => s.initialized);
  const activePage = useAppStore((s) => s.activePage);
  const toastMessage = useAppStore((s) => s.toastMessage);
  const hydrate = useAppStore((s) => s.hydrate);
  const setSystemIsDark = useAppStore((s) => s.setSystemIsDark);
  const setIsMaximized = useAppStore((s) => s.setIsMaximized);
  const settings = useActiveSettings();
  const resolvedTheme = useResolvedTheme();

  useEffect(() => {
    void hydrate();
    const unsubTheme = window.api.onSystemThemeChanged((isDark) => setSystemIsDark(isDark));
    const unsubMax = window.api.onMaximizedChanged((isMax) => setIsMaximized(isMax));
    return () => {
      unsubTheme();
      unsubMax();
    };
  }, [hydrate, setSystemIsDark, setIsMaximized]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', resolvedTheme);
  }, [resolvedTheme]);

  if (!initialized) {
    return (
      <div className="app-canvas flex h-full w-full items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <LotusEmblem size={56} className="lotus-float" />
          <div className="text-sm font-bold text-muted">Moonlit Lotus Myanmar Typing...</div>
        </div>
      </div>
    );
  }

  const renderPage = () => {
    switch (activePage) {
      case 'home':
        return <HomePage key="home" />;
      case 'journey':
        return <JourneyMapPage key="journey" />;
      case 'practice':
        return <PracticePage key="practice" />;
      case 'custom':
        return <CustomStudioPage key="custom" />;
      case 'profile':
        return <ProfilePage key="profile" />;
      case 'settings':
        return <SettingsPage key="settings" />;
      case 'about':
        return <AboutPage key="about" />;
      default:
        return <HomePage key="home" />;
    }
  };

  return (
    <div className="app-canvas relative flex h-full w-full flex-col overflow-hidden text-ink">
      <AmbientCanvas theme={resolvedTheme} motion={settings.ambientMotion} />

      <TitleBar />

      <div className="relative z-10 flex min-h-0 flex-1 overflow-hidden">
        <Sidebar />
        <main className="min-w-0 flex-1 overflow-hidden">
          <AnimatePresence mode="wait">{renderPage()}</AnimatePresence>
        </main>
      </div>

      {/* Gentle Floating Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            className="glass-strong fixed bottom-6 right-6 z-50 max-w-sm rounded-2xl border border-lotus/35 px-4 py-3 text-xs font-bold text-ink shadow-glow"
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
