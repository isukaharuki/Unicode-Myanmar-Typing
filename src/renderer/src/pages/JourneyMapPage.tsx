import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Compass, Play, Sparkles } from 'lucide-react';
import {
  LESSONS,
  REALMS,
  isLessonUnlocked,
  type LessonDefinition
} from '@/data/curriculum';
import { useAppStore, useActiveProgress, useActiveSettings } from '@/store/useAppStore';
import { getCharMeta } from '@/engine/myanmarUnicode';
import { useTranslations } from '@/i18n';
import { StarRow } from '@/components/StarRow';

export const JourneyMapPage: React.FC = () => {
  const settings = useActiveSettings();
  const progress = useActiveProgress();
  const updateSettings = useAppStore((s) => s.updateSettings);
  const openPractice = useAppStore((s) => s.openPractice);
  const t = useTranslations(settings.language);

  const [selectedLesson, setSelectedLesson] = useState<LessonDefinition | null>(LESSONS[0]);

  const lessonsProgress = progress?.lessons ?? {};

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.28 }}
      className="soft-scroll h-full overflow-y-auto px-6 py-6 lg:px-8"
    >
      <div className="mx-auto flex max-w-[1140px] flex-col gap-6">
        {/* Header + Free Explore Toggle */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-extrabold text-ink">{t.journey.title}</h1>
            <p className="mt-1 text-sm text-muted">
              {settings.freeExplore ? t.journey.freeExploreHint : t.journey.sequentialHint}
            </p>
          </div>

          <button
            type="button"
            onClick={() => void updateSettings({ freeExplore: !settings.freeExplore })}
            className={`flex shrink-0 items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-extrabold transition ${
              settings.freeExplore
                ? 'border-lotus bg-lotus text-white shadow-lg shadow-lotus/25'
                : 'border-border/80 bg-surface-strong/70 text-ink hover:border-lotus/50'
            }`}
          >
            <Compass size={15} />
            <span>{t.topbar.freeExplore}</span>
            <span className="rounded-full bg-black/10 px-2 py-0.5 text-[10px]">
              {settings.freeExplore ? 'ON' : 'OFF'}
            </span>
          </button>
        </div>

        {/* 5 Realms Winding Stepping Stones */}
        <div className="flex flex-col gap-6">
          {REALMS.map((realm) => {
            const realmLessons = LESSONS.filter((l) => l.realmId === realm.id);

            return (
              <section key={realm.id} className="glass-panel rounded-3xl p-5 lg:p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-2xl text-sm font-extrabold text-white shadow-sm"
                      style={{ backgroundColor: realm.accentHex }}
                    >
                      {realm.order}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-base font-extrabold text-ink">
                          {settings.language === 'my' ? realm.titleMy : realm.titleEn}
                        </h2>
                        <span
                          className="rounded-full px-2.5 py-0.5 text-[10px] font-bold"
                          style={{
                            backgroundColor: realm.softHex,
                            color: realm.accentHex
                          }}
                        >
                          {settings.language === 'my' ? realm.tierLabelMy : realm.tierLabelEn}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-muted">
                        {settings.language === 'my' ? realm.descriptionMy : realm.descriptionEn}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Level Nodes Grid */}
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {realmLessons.map((lesson) => {
                    const unlocked = isLessonUnlocked(lesson, lessonsProgress, settings.freeExplore);
                    const lp = lessonsProgress[lesson.id];
                    const stars = (lp?.stars ?? 0) as 0 | 1 | 2 | 3;
                    const isSelected = selectedLesson?.id === lesson.id;

                    return (
                      <motion.button
                        key={lesson.id}
                        type="button"
                        whileHover={unlocked ? { y: -3 } : undefined}
                        whileTap={unlocked ? { scale: 0.98 } : undefined}
                        onClick={() => {
                          setSelectedLesson(lesson);
                          if (unlocked && isSelected) {
                            openPractice({
                              kind: 'lesson',
                              lessonId: lesson.id,
                              exerciseIndex: 0
                            });
                          }
                        }}
                        className={`relative flex flex-col justify-between rounded-2xl border p-3.5 text-left transition ${
                          !unlocked
                            ? 'cursor-not-allowed border-border/40 bg-surface-soft/30 opacity-60'
                            : isSelected
                              ? 'border-lotus bg-lotus-soft/75 shadow-glow'
                              : 'border-border/60 bg-surface-strong/65 hover:border-lotus/50'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span
                            className="inline-flex h-7 w-7 items-center justify-center rounded-xl text-[11px] font-extrabold text-white"
                            style={{
                              backgroundColor: unlocked ? realm.accentHex : 'rgba(130, 125, 155, 0.5)'
                            }}
                          >
                            {lesson.order}
                          </span>

                          {unlocked ? (
                            <StarRow stars={stars} size={13} />
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-surface-soft px-2 py-0.5 text-[10px] font-bold text-muted">
                              <Lock size={10} />
                              {t.journey.locked}
                            </span>
                          )}
                        </div>

                        <div className="mt-3">
                          <div className="line-clamp-1 text-xs font-extrabold text-ink">
                            {settings.language === 'my' ? lesson.titleMy : lesson.titleEn}
                          </div>
                          <div className="mt-0.5 line-clamp-1 font-myanmar text-[11px] text-muted">
                            {settings.language === 'my' ? lesson.subtitleMy : lesson.subtitleEn}
                          </div>
                        </div>

                        <div className="mt-3 flex items-center justify-between text-[10px] font-bold text-muted">
                          {lp && lp.attempts > 0 ? (
                            <span className="text-sage">
                              {t.journey.best}: {lp.bestSpm} SPM · {lp.bestAccuracy}%
                            </span>
                          ) : (
                            <span>{lesson.exercises.length} drills</span>
                          )}
                          {unlocked && (
                            <span
                              onClick={(e) => {
                                e.stopPropagation();
                                openPractice({
                                  kind: 'lesson',
                                  lessonId: lesson.id,
                                  exerciseIndex: 0
                                });
                              }}
                              className="inline-flex items-center gap-1 rounded-full bg-lotus-soft px-2.5 py-1 text-lotus transition hover:bg-lotus hover:text-white"
                            >
                              <Play size={10} fill="currentColor" />
                              Start
                            </span>
                          )}
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>

        {/* Selected Lesson Preview Bar */}
        {selectedLesson && (() => {
          const unlocked = isLessonUnlocked(selectedLesson, lessonsProgress, settings.freeExplore);
          return (
            <div className="glass-strong sticky bottom-2 z-20 flex flex-col justify-between gap-4 rounded-3xl p-4 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <Sparkles size={14} className="text-lotus" />
                  <span className="text-sm font-extrabold text-ink">
                    Level {selectedLesson.order}:{' '}
                    {settings.language === 'my' ? selectedLesson.titleMy : selectedLesson.titleEn}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted">
                  {settings.language === 'my'
                    ? selectedLesson.introTipMy
                    : selectedLesson.introTipEn}
                </p>

                {selectedLesson.newKeys.length > 0 && (
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted">
                      {t.journey.newKeys}:
                    </span>
                    {selectedLesson.newKeys.slice(0, 12).map((k) => {
                      const meta = getCharMeta(k);
                      return (
                        <span
                          key={k}
                          className="rounded-lg border border-lotus/30 bg-lotus-soft px-2 py-0.5 font-myanmar text-sm font-bold text-lotus"
                        >
                          {meta.display}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex shrink-0 flex-col items-end gap-1.5">
                <div className="text-[10px] font-bold text-muted">
                  {t.journey.target}: ★ {selectedLesson.starThresholds.one.accuracy}% · ★★{' '}
                  {selectedLesson.starThresholds.two.accuracy}% · ★★★{' '}
                  {selectedLesson.starThresholds.three.accuracy}%
                </div>
                <button
                  type="button"
                  disabled={!unlocked}
                  onClick={() =>
                    openPractice({
                      kind: 'lesson',
                      lessonId: selectedLesson.id,
                      exerciseIndex: 0
                    })
                  }
                  className="flex items-center gap-2 rounded-2xl bg-lotus px-5 py-2.5 text-xs font-extrabold text-white shadow-lg shadow-lotus/25 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Play size={14} fill="currentColor" />
                  <span>{unlocked ? t.journey.practiceNow : t.journey.locked}</span>
                </button>
              </div>
            </div>
          );
        })()}
      </div>
    </motion.div>
  );
};
