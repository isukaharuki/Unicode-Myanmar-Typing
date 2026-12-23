import React from 'react';
import { Minus, Square, Copy, X, Sun, Moon, Volume2, VolumeX, Compass } from 'lucide-react';
import { useAppStore, useActiveProfile, useActiveSettings, useResolvedTheme } from '@/store/useAppStore';
import { useTranslations } from '@/i18n';
import { AvatarBadge, LotusEmblem } from './AvatarBadge';

export const TitleBar: React.FC = () => {
  const settings = useActiveSettings();
  const profile = useActiveProfile();
  const theme = useResolvedTheme();
  const isMaximized = useAppStore((s) => s.isMaximized);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const navigate = useAppStore((s) => s.navigate);
  const t = useTranslations(settings.language);

  const toggleTheme = (): void => {
    void updateSettings({ theme: theme === 'dark' ? 'light' : 'dark' });
  };

  const toggleLanguage = (): void => {
    void updateSettings({ language: settings.language === 'en' ? 'my' : 'en' });
  };

  const toggleMute = (): void => {
    void updateSettings({ sfxEnabled: !settings.sfxEnabled });
  };

  return (
    <header className="titlebar-drag relative z-30 flex h-12 shrink-0 items-center justify-between border-b border-border/60 bg-surface/80 px-3 backdrop-blur-xl">
      {/* Brand mark */}
      <button
        type="button"
        onClick={() => navigate('home')}
        className="titlebar-nodrag flex items-center gap-2.5 rounded-xl px-2 py-1 text-left transition hover:bg-lotus-soft/70"
      >
        <LotusEmblem size={24} />
        <div className="leading-tight">
          <div className="text-[13px] font-extrabold tracking-wide text-ink">{t.appName}</div>
          <div className="text-[10px] font-medium text-muted">{t.appSubtitle}</div>
        </div>
      </button>

      {/* Center subtle pill: Free Explore indicator */}
      {settings.freeExplore && (
        <div className="titlebar-nodrag hidden items-center gap-1.5 rounded-full border border-lotus/30 bg-lotus-soft px-3 py-1 text-[11px] font-bold text-lotus md:flex">
          <Compass size={12} />
          <span>{t.topbar.freeExplore}</span>
        </div>
      )}

      {/* Right controls */}
      <div className="titlebar-nodrag flex items-center gap-1.5">
        <button
          type="button"
          onClick={toggleLanguage}
          className="flex h-8 items-center gap-1 rounded-full border border-border/80 bg-surface-strong/70 px-2.5 text-[11px] font-bold text-ink transition hover:border-lotus/60 hover:text-lotus"
          title="Switch UI Language (EN / MY)"
        >
          <span className={settings.language === 'en' ? 'text-lotus' : 'text-muted'}>EN</span>
          <span className="text-muted/60">/</span>
          <span className={settings.language === 'my' ? 'text-lotus' : 'text-muted'}>မြန်မာ</span>
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-border/80 bg-surface-strong/70 text-ink transition hover:border-lotus/60 hover:text-lotus"
          title={theme === 'dark' ? t.topbar.lightMode : t.topbar.darkMode}
        >
          {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
        </button>

        <button
          type="button"
          onClick={toggleMute}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-border/80 bg-surface-strong/70 text-ink transition hover:border-lotus/60 hover:text-lotus"
          title={settings.sfxEnabled ? t.topbar.unmuted : t.topbar.muted}
        >
          {settings.sfxEnabled ? <Volume2 size={15} /> : <VolumeX size={15} className="text-muted" />}
        </button>

        {profile && (
          <button
            type="button"
            onClick={() => navigate('profile')}
            className="ml-0.5 flex h-8 items-center gap-2 rounded-full border border-border/80 bg-surface-strong/70 pl-1 pr-2.5 text-[12px] font-bold text-ink transition hover:border-lotus/60"
            title={profile.name}
          >
            <AvatarBadge avatarId={profile.avatarId} size="sm" />
            <span className="hidden max-w-[100px] truncate sm:inline">{profile.name}</span>
          </button>
        )}

        <div className="ml-1 flex items-center gap-0.5 border-l border-border/60 pl-2">
          <button
            type="button"
            onClick={() => void window.api.minimizeWindow()}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:bg-surface-soft hover:text-ink"
            aria-label="Minimize"
          >
            <Minus size={15} />
          </button>
          <button
            type="button"
            onClick={() => void window.api.toggleMaximizeWindow()}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:bg-surface-soft hover:text-ink"
            aria-label="Maximize"
          >
            {isMaximized ? <Copy size={13} /> : <Square size={13} />}
          </button>
          <button
            type="button"
            onClick={() => void window.api.closeWindow()}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:bg-rose-soft hover:text-rose"
            aria-label="Close"
          >
            <X size={15} />
          </button>
        </div>
      </div>
    </header>
  );
};
