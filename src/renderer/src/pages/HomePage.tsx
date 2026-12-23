import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Play,
  BookOpenText,
  Flame,
  Star,
  Clock,
  Target,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import {
  useAppStore,
  useActiveProfile,
  useActiveProgress,
  useActiveSettings
} from '@/store/useAppStore';
import { LESSONS, REALMS, isLessonUnlocked } from '@/data/curriculum';
import { PEACEFUL_QUOTES } from '@/data/quotes';
import { getCharMeta } from '@/engine/myanmarUnicode';
import { useTranslations } from '@/i18n';
import { LotusEmblem } from '@/components/AvatarBadge';
import { StarRow } from '@/components/StarRow';

export const HomePage: React.FC = () => {
  const profile = useActiveProfile();
  const progress = useActiveProgress();
  const settings = useActiveSettings();
  const navigate = useAppStore((s) => s.navigate);
  const openPractice = useAppStore((s) => s.openPractice);
  const t = useTranslations(settings.language);

  const stats = useMemo(() => {
    const lessonEntries = Object.values(progress?.lessons ?? {});
    const totalStars = lessonEntries.reduce((acc, l) => acc + l.stars, 0);
    const maxStars = LESSONS.length * 3;
    const recentSessions = progress?.sessions.slice(0, 6) ?? [];
    const avgAccuracy =
      recentSessions.length > 0
        ? Math.round(
            (recentSessions.reduce((a, b) => a + b.accuracy, 0) / recentSessions.length) * 10
          ) / 10
        : 0;

    // Pick next recommended unstarred lesson
    const nextLesson =
      LESSONS.find((l) => (progress?.lessons[l.id]?.stars ?? 0) === 0 && isLessonUnlocked(l, progress?.lessons ?? {}, settings.freeExplore)) ??
      LESSONS[0];

    // Pick top weak keys across profile
    const weakSorted = Object.entries(progress?.weakKeys ?? {})
      .filter(([, s]) => s.misses > 0 && s.hits + s.misses >= 2)
      .map(([char, s]) => ({
        char,
        misses: s.misses,
        errorRate: s.misses / Math.max(1, s.hits + s.misses)
      }))
      .sort((a, b) => b.errorRate - a.errorRate || b.misses - a.misses)
      .slice(0, 5);

    return {
      totalStars,
      maxStars,
      recentSessions,
      avgAccuracy,
      nextLesson,
      weakSorted
    };
  }, [progress, settings.freeExplore]);

  const quoteOfDay = useMemo(() => {
    const dayIndex = new Date().getDate() % PEACEFUL_QUOTES.length;
    return PEACEFUL_QUOTES[dayIndex];
  }, []);

  const launchWeakKeysDrill = (): void => {
    const chars = stats.weakSorted.map((w) => w.char);
    if (chars.length === 0) return;
    const pattern: string[] = [];
    for (let i = 0; i < 4; i += 1) {
      pattern.push(...chars);
    }
    openPractice({
      kind: 'weak-keys',
      title: t.home.weakKeysCTA,
      text: pattern.join(' ')
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.28 }}
      className="soft-scroll h-full overflow-y-auto px-6 py-6 lg:px-8"
    >
      <div className="mx-auto flex max-w-[1120px] flex-col gap-6">
        {/* Hero Sanctuary Banner */}
        <section className="glass-panel relative overflow-hidden rounded-3xl p-6 lg:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full blur-3xl"
            style={{ background: 'var(--accent-lotus-soft)' }}
          />
          <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-lotus/25 bg-lotus-soft px-3 py-1 text-[11px] font-bold text-lotus">
                <Sparkles size={12} />
                <span>{t.home.welcomeBack}, {profile?.name ?? 'Learner'}</span>
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight text-ink lg:text-3xl">
                {t.appName} <span className="font-myanmar font-semibold text-lotus">လရောင်ကြာပန်း</span>
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-muted">{t.home.heroSubtitle}</p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    openPractice({
                      kind: 'lesson',
                      lessonId: stats.nextLesson.id,
                      exerciseIndex: 0
                    })
                  }
                  className="flex items-center gap-2 rounded-2xl bg-lotus px-5 py-3 text-sm font-extrabold text-white shadow-lg shadow-lotus/25 transition hover:-translate-y-0.5 hover:brightness-105"
                >
                  <Play size={16} fill="currentColor" />
                  <span>
                    {t.home.continueLesson}: L{stats.nextLesson.order}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => navigate('custom')}
                  className="flex items-center gap-2 rounded-2xl border border-border/80 bg-surface-strong/70 px-5 py-3 text-sm font-bold text-ink transition hover:-translate-y-0.5 hover:border-lotus/50"
                >
                  <BookOpenText size={16} className="text-sage" />
                  <span>{t.home.openCustom}</span>
                </button>
              </div>
            </div>

            <div className="lotus-float hidden shrink-0 flex-col items-center rounded-3xl border border-border/50 bg-surface-soft/50 px-6 py-5 text-center md:flex">
              <LotusEmblem size={68} />
              <div className="mt-2 font-myanmar text-xs font-semibold text-ink">
                {stats.nextLesson.titleMy}
              </div>
              <div className="text-[11px] text-muted">{stats.nextLesson.titleEn}</div>
            </div>
          </div>
        </section>

        {/* Stat Tiles */}
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="glass-panel rounded-2xl p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-muted">
              <Flame size={15} className="text-gold" />
              <span>{t.home.streakDays}</span>
            </div>
            <div className="mt-2 text-3xl font-extrabold text-ink">{progress?.streakDays ?? 0}</div>
          </div>
          <div className="glass-panel rounded-2xl p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-muted">
              <Star size={15} className="text-gold" fill="currentColor" />
              <span>{t.home.totalStars}</span>
            </div>
            <div className="mt-2 text-3xl font-extrabold text-ink">
              {stats.totalStars}
              <span className="text-base font-bold text-muted"> / {stats.maxStars}</span>
            </div>
          </div>
          <div className="glass-panel rounded-2xl p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-muted">
              <Clock size={15} className="text-lotus" />
              <span>{t.home.totalMinutes}</span>
            </div>
            <div className="mt-2 text-3xl font-extrabold text-ink">
              {Math.round(progress?.totalMinutes ?? 0)}
            </div>
          </div>
          <div className="glass-panel rounded-2xl p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-muted">
              <Target size={15} className="text-sage" />
              <span>{t.home.avgAccuracy}</span>
            </div>
            <div className="mt-2 text-3xl font-extrabold text-sage">
              {stats.avgAccuracy > 0 ? `${stats.avgAccuracy}%` : '—'}
            </div>
          </div>
        </section>

        {/* Realm Progress + Thought for Today */}
        <section className="grid gap-5 lg:grid-cols-3">
          <div className="glass-panel rounded-3xl p-5 lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-extrabold text-ink">{t.home.realmProgress}</h2>
              <button
                type="button"
                onClick={() => navigate('journey')}
                className="flex items-center gap-1 text-xs font-bold text-lotus hover:underline"
              >
                <span>{t.nav.journey}</span>
                <ArrowRight size={13} />
              </button>
            </div>
            <div className="flex flex-col gap-3">
              {REALMS.map((realm) => {
                const realmLessons = LESSONS.filter((l) => l.realmId === realm.id);
                const earned = realmLessons.reduce(
                  (acc, l) => acc + (progress?.lessons[l.id]?.stars ?? 0),
                  0
                );
                const total = realmLessons.length * 3;
                const pct = total > 0 ? Math.round((earned / total) * 100) : 0;

                return (
                  <button
                    key={realm.id}
                    type="button"
                    onClick={() => navigate('journey')}
                    className="group rounded-2xl border border-border/50 bg-surface-soft/50 p-3 text-left transition hover:border-lotus/40"
                  >
                    <div className="flex items-center justify-between text-xs font-bold">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: realm.accentHex }}
                        />
                        <span className="text-ink">
                          {settings.language === 'my' ? realm.titleMy : realm.titleEn}
                        </span>
                        <span className="rounded-full bg-surface-strong/70 px-2 py-0.5 text-[10px] text-muted">
                          {settings.language === 'my' ? realm.tierLabelMy : realm.tierLabelEn}
                        </span>
                      </div>
                      <span className="text-muted">
                        {earned} / {total} ★
                      </span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-strong/70">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.5, ease: 'easeOut' }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: realm.accentHex }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-5">
            {/* Quote Card */}
            <div className="glass-panel flex flex-col justify-between rounded-3xl p-5">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-lotus">
                  {t.home.quoteLabel}
                </div>
                <p className="mt-3 font-myanmar text-base leading-loose text-ink">
                  “{quoteOfDay.my}”
                </p>
                <p className="mt-2 text-xs italic leading-relaxed text-muted">{quoteOfDay.en}</p>
              </div>
            </div>

            {/* Weak Keys quick card */}
            {stats.weakSorted.length > 0 && (
              <div className="glass-panel rounded-3xl p-5">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-ink">{t.practice.weakKeysTitle}</h3>
                  <button
                    type="button"
                    onClick={launchWeakKeysDrill}
                    className="rounded-full bg-rose-soft px-3 py-1 text-[11px] font-bold text-rose transition hover:opacity-85"
                  >
                    {t.home.weakKeysCTA}
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {stats.weakSorted.map((w) => {
                    const meta = getCharMeta(w.char);
                    return (
                      <div
                        key={w.char}
                        className="flex items-center gap-1.5 rounded-xl border border-rose/30 bg-rose-soft/60 px-2.5 py-1.5"
                      >
                        <span className="font-myanmar text-base font-bold text-rose">
                          {meta.display}
                        </span>
                        <span className="text-[10px] font-bold text-muted">
                          {Math.round(w.errorRate * 100)}%
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Recent Practice Log */}
        <section className="glass-panel rounded-3xl p-5">
          <h2 className="mb-3 text-base font-extrabold text-ink">{t.home.recentSessions}</h2>
          {stats.recentSessions.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted">{t.home.noSessionsYet}</p>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {stats.recentSessions.map((session) => (
                <div
                  key={session.id}
                  className="flex items-center justify-between rounded-2xl border border-border/50 bg-surface-soft/55 px-3.5 py-2.5"
                >
                  <div className="min-w-0 pr-2">
                    <div className="truncate font-myanmar text-xs font-bold text-ink">
                      {session.title}
                    </div>
                    <div className="mt-0.5 text-[11px] text-muted">
                      {session.spm} SPM · {session.accuracy}%
                    </div>
                  </div>
                  {session.stars !== undefined ? (
                    <StarRow stars={session.stars} size={13} />
                  ) : (
                    <span className="rounded-full bg-sage-soft px-2 py-0.5 text-[10px] font-bold text-sage">
                      Custom
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </motion.div>
  );
};
