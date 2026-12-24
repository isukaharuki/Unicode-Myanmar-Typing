import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Mail,
  Send,
  Github,
  ExternalLink,
  Copy,
  Check,
  Sparkles,
  Keyboard,
  Map,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';
import { useAppStore, useActiveSettings } from '@/store/useAppStore';
import { useTranslations } from '@/i18n';
import { LotusEmblem } from '@/components/AvatarBadge';

const APP_VERSION = '1.3.3';
const CONTACT_EMAIL = 'isukaharuki@gmail.com';
const CONTACT_EMAIL_HREF = 'mailto:isukaharuki@gmail.com';
const CONTACT_TELEGRAM = 't.me/htetmyethtun';
const CONTACT_TELEGRAM_HREF = 'https://t.me/htetmyethtun';
const CONTACT_GITHUB = 'github.com/isukaharuki/Unicode-Myanmar-Typing';
const CONTACT_GITHUB_HREF = 'https://github.com/isukaharuki/Unicode-Myanmar-Typing';

export const AboutPage: React.FC = () => {
  const settings = useActiveSettings();
  const showToast = useAppStore((s) => s.showToast);
  const t = useTranslations(settings.language);
  const [copiedKey, setCopiedKey] = useState<'email' | 'telegram' | 'github' | null>(null);

  const handleOpenLink = async (event: React.MouseEvent<HTMLAnchorElement>, url: string): Promise<void> => {
    event.preventDefault();
    const res = await window.api.openExternal(url);
    if (!res.ok) {
      showToast(`${t.about.openLinkError} ${res.error ?? url}`);
    }
  };

  const handleCopy = async (key: 'email' | 'telegram' | 'github', value: string): Promise<void> => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      showToast(`${t.about.copiedToast} ${value}`);
      setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1800);
    } catch {
      showToast(value);
    }
  };

  const highlights = [
    {
      icon: Map,
      accent: 'text-lotus',
      bg: 'bg-lotus-soft',
      title: t.about.highlightRealmsTitle,
      desc: t.about.highlightRealmsDesc
    },
    {
      icon: Keyboard,
      accent: 'text-sage',
      bg: 'bg-sage-soft',
      title: t.about.highlightLayoutsTitle,
      desc: t.about.highlightLayoutsDesc
    },
    {
      icon: RefreshCw,
      accent: 'text-gold',
      bg: 'bg-gold-soft',
      title: t.about.highlightZawgyiTitle,
      desc: t.about.highlightZawgyiDesc
    },
    {
      icon: ShieldCheck,
      accent: 'text-lotus',
      bg: 'bg-lotus-soft',
      title: t.about.highlightOfflineTitle,
      desc: t.about.highlightOfflineDesc
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.28 }}
      className="soft-scroll h-full overflow-y-auto px-6 py-6 lg:px-8"
    >
      <div className="mx-auto flex max-w-[960px] flex-col gap-6 pb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">{t.about.title}</h1>
          <p className="mt-1 text-sm text-muted">{t.about.subtitle}</p>
        </div>

        {/* App Identity Hero Card */}
        <section className="glass-panel relative overflow-hidden rounded-3xl p-6 lg:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-14 -top-14 h-56 w-56 rounded-full blur-3xl"
            style={{ background: 'var(--accent-lotus-soft)' }}
          />
          <div className="relative flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <div className="lotus-float flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl border border-lotus/25 bg-lotus-soft/70 shadow-glow">
              <LotusEmblem size={54} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-lotus/25 bg-lotus-soft px-3 py-1 text-[11px] font-bold text-lotus">
                <Sparkles size={12} />
                <span>
                  {t.about.versionLabel} v{APP_VERSION}
                </span>
              </div>
              <h2 className="text-xl font-extrabold tracking-tight text-ink lg:text-2xl">
                Moonlit Lotus Myanmar Typing
              </h2>
              <div className="mt-0.5 font-myanmar text-sm font-semibold text-lotus">
                လရောင်ကြာပန်း
              </div>
              <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-muted">
                {t.about.description}
              </p>
            </div>
          </div>
        </section>

        {/* Developer & Contact Links */}
        <section className="glass-panel flex flex-col gap-4 rounded-3xl p-5 lg:p-6">
          <div>
            <h2 className="text-sm font-extrabold text-ink">{t.about.developerHeading}</h2>
            <p className="mt-1 text-lg font-extrabold text-lotus">{t.about.developedBy}</p>
            <p className="mt-0.5 text-xs text-muted">{t.about.roleHint}</p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {/* Email */}
            <div className="flex items-center gap-2 rounded-2xl border border-border/60 bg-surface-soft/50 p-3 transition hover:border-lotus/45">
              <a
                href={CONTACT_EMAIL_HREF}
                onClick={(e) => void handleOpenLink(e, CONTACT_EMAIL_HREF)}
                className="group flex min-w-0 flex-1 items-center gap-3"
                title={`Email ${CONTACT_EMAIL}`}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-lotus-soft text-lotus">
                  <Mail size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-bold text-muted">{t.about.emailLabel}</div>
                  <div className="flex items-center gap-1.5 truncate text-xs font-extrabold text-ink group-hover:text-lotus">
                    <span className="truncate">{CONTACT_EMAIL}</span>
                    <ExternalLink size={12} className="shrink-0 opacity-60 group-hover:opacity-100" />
                  </div>
                </div>
              </a>
              <button
                type="button"
                onClick={() => void handleCopy('email', CONTACT_EMAIL)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border/70 bg-surface/80 text-muted transition hover:border-lotus/50 hover:text-lotus"
                title={t.about.copyLabel}
                aria-label={`${t.about.copyLabel} ${CONTACT_EMAIL}`}
              >
                {copiedKey === 'email' ? <Check size={14} className="text-sage" /> : <Copy size={14} />}
              </button>
            </div>

            {/* Telegram */}
            <div className="flex items-center gap-2 rounded-2xl border border-border/60 bg-surface-soft/50 p-3 transition hover:border-lotus/45">
              <a
                href={CONTACT_TELEGRAM_HREF}
                onClick={(e) => void handleOpenLink(e, CONTACT_TELEGRAM_HREF)}
                className="group flex min-w-0 flex-1 items-center gap-3"
                title={`Open https://${CONTACT_TELEGRAM}`}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sage-soft text-sage">
                  <Send size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-bold text-muted">{t.about.telegramLabel}</div>
                  <div className="flex items-center gap-1.5 truncate text-xs font-extrabold text-ink group-hover:text-sage">
                    <span className="truncate">{CONTACT_TELEGRAM}</span>
                    <ExternalLink size={12} className="shrink-0 opacity-60 group-hover:opacity-100" />
                  </div>
                </div>
              </a>
              <button
                type="button"
                onClick={() => void handleCopy('telegram', CONTACT_TELEGRAM)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border/70 bg-surface/80 text-muted transition hover:border-sage/50 hover:text-sage"
                title={t.about.copyLabel}
                aria-label={`${t.about.copyLabel} ${CONTACT_TELEGRAM}`}
              >
                {copiedKey === 'telegram' ? <Check size={14} className="text-sage" /> : <Copy size={14} />}
              </button>
            </div>

            {/* GitHub Repository */}
            <div className="flex items-center gap-2 rounded-2xl border border-border/60 bg-surface-soft/50 p-3 transition hover:border-gold/50 sm:col-span-2">
              <a
                href={CONTACT_GITHUB_HREF}
                onClick={(e) => void handleOpenLink(e, CONTACT_GITHUB_HREF)}
                className="group flex min-w-0 flex-1 items-center gap-3"
                title={`Open ${CONTACT_GITHUB_HREF}`}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold-soft text-gold">
                  <Github size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-bold text-muted">{t.about.githubLabel}</div>
                  <div className="flex items-center gap-1.5 truncate text-xs font-extrabold text-ink group-hover:text-gold">
                    <span className="truncate">{CONTACT_GITHUB}</span>
                    <ExternalLink size={12} className="shrink-0 opacity-60 group-hover:opacity-100" />
                  </div>
                </div>
              </a>
              <button
                type="button"
                onClick={() => void handleCopy('github', CONTACT_GITHUB_HREF)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border/70 bg-surface/80 text-muted transition hover:border-gold/50 hover:text-gold"
                title={t.about.copyLabel}
                aria-label={`${t.about.copyLabel} ${CONTACT_GITHUB_HREF}`}
              >
                {copiedKey === 'github' ? <Check size={14} className="text-sage" /> : <Copy size={14} />}
              </button>
            </div>
          </div>
        </section>

        {/* Highlights Grid */}
        <section className="glass-panel rounded-3xl p-5 lg:p-6">
          <h2 className="mb-3.5 text-sm font-extrabold text-ink">{t.about.highlightsHeading}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {highlights.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3 rounded-2xl border border-border/50 bg-surface-soft/45 p-3.5"
                >
                  <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${item.bg} ${item.accent}`}>
                    <Icon size={16} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-ink">{item.title}</div>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-muted">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <div className="text-center text-xs font-semibold text-muted">
          {t.about.licenseNote}
        </div>
      </div>
    </motion.div>
  );
};
