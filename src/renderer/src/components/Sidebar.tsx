import React from 'react';
import { motion } from 'framer-motion';
import { Home, Map, BookOpenText, Users, Settings, Info } from 'lucide-react';
import { useAppStore, useActiveSettings, type AppPage } from '@/store/useAppStore';
import { useTranslations } from '@/i18n';

interface NavItem {
  id: AppPage;
  icon: React.FC<{ size?: number; className?: string }>;
  labelKey: 'home' | 'journey' | 'custom' | 'profile' | 'settings' | 'about';
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', icon: Home, labelKey: 'home' },
  { id: 'journey', icon: Map, labelKey: 'journey' },
  { id: 'custom', icon: BookOpenText, labelKey: 'custom' },
  { id: 'profile', icon: Users, labelKey: 'profile' },
  { id: 'settings', icon: Settings, labelKey: 'settings' },
  { id: 'about', icon: Info, labelKey: 'about' }
];

export const Sidebar: React.FC = () => {
  const activePage = useAppStore((s) => s.activePage);
  const navigate = useAppStore((s) => s.navigate);
  const settings = useActiveSettings();
  const t = useTranslations(settings.language);

  return (
    <aside className="relative z-20 flex w-[76px] shrink-0 flex-col items-center border-r border-border/50 bg-surface/55 py-5 backdrop-blur-xl lg:w-[214px] lg:items-stretch lg:px-3">
      <nav className="flex flex-1 flex-col gap-1.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            activePage === item.id || (activePage === 'practice' && item.id === 'journey');

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              className={`group relative flex items-center justify-center gap-3 rounded-2xl px-3 py-3 text-sm font-bold transition lg:justify-start ${
                isActive ? 'text-lotus' : 'text-muted hover:text-ink'
              }`}
              title={t.nav[item.labelKey]}
            >
              {isActive && (
                <motion.span
                  layoutId="sidebar-active-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-2xl border border-lotus/25 bg-lotus-soft shadow-sm"
                />
              )}
              <Icon
                size={19}
                className={`relative z-10 shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                  isActive ? 'text-lotus' : ''
                }`}
              />
              <span className="relative z-10 hidden truncate lg:inline">
                {t.nav[item.labelKey]}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Gentle bottom hint card on wide screens */}
      <div className="hidden rounded-2xl border border-border/50 bg-surface-soft/60 p-3 text-[11px] leading-relaxed text-muted lg:block">
        <div className="mb-1 flex items-center justify-between font-bold text-ink">
          <span>{settings.inputMode === 'os-ime' ? t.practice.osImeLabel : 'Virtual MY'}</span>
          <span className="h-2 w-2 rounded-full bg-sage" />
        </div>
        <p className="opacity-90">
          {settings.layoutId === 'windows-visual'
            ? 'Visual (ေ & ြ First)'
            : settings.layoutId === 'unicode-logical'
              ? 'Strict Logical Order'
              : 'Pyidaungsu (ေ-First)'}
        </p>
      </div>
    </aside>
  );
};
