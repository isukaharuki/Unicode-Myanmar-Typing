import React from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, ArrowRight, Map, Sparkles, BookOpenText } from 'lucide-react';
import type { SessionMetrics, StarThresholds } from '@/engine/typingSession';
import { getCharMeta } from '@/engine/myanmarUnicode';
import type { UiLanguage } from '@shared/types';
import { useTranslations } from '@/i18n';
import { StarRow } from './StarRow';

interface ResultsModalProps {
  title: string;
  isLesson: boolean;
  isCustom: boolean;
  metrics: SessionMetrics;
  stars?: 0 | 1 | 2 | 3;
  thresholds?: StarThresholds;
  weakChars: { char: string; misses: number }[];
  language: UiLanguage;
  hasNextLesson: boolean;
  onRetry: () => void;
  onNextLesson: () => void;
  onReturn: () => void;
  onDrillWeakKeys: () => void;
}

function formatDuration(ms: number): string {
  const totalSec = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const ResultsModal: React.FC<ResultsModalProps> = ({
  title,
  isLesson,
  isCustom,
  metrics,
  stars = 0,
  thresholds,
  weakChars,
  language,
  hasNextLesson,
  onRetry,
  onNextLesson,
  onReturn,
  onDrillWeakKeys
}) => {
  const t = useTranslations(language);

  const subMessage =
    metrics.accuracy >= 95
      ? t.practice.resultsSubExcellent
      : metrics.accuracy >= 85
        ? t.practice.resultsSubGood
        : t.practice.resultsSubKeepTrying;

  const nextStarGoal =
    isLesson && thresholds
      ? stars === 0
        ? thresholds.one
        : stars === 1
          ? thresholds.two
          : stars === 2
            ? thresholds.three
            : null
      : null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d1022]/45 p-4 backdrop-blur-md"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 12 }}
        transition={{ type: 'spring', stiffness: 320, damping: 26 }}
        className="glass-strong relative w-full max-w-[540px] overflow-hidden rounded-3xl p-6"
      >
        {/* Ambient golden glow orb */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-1/2 h-48 w-72 -translate-x-1/2 rounded-full blur-3xl"
          style={{
            background:
              stars >= 2
                ? 'rgba(244, 208, 139, 0.28)'
                : 'rgba(168, 146, 232, 0.24)'
          }}
        />

        <div className="relative flex flex-col items-center text-center">
          <div className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-lotus-soft px-3 py-1 text-[11px] font-bold text-lotus">
            <Sparkles size={12} />
            <span>{t.practice.resultsTitle}</span>
          </div>

          <h2 className="mt-1 font-myanmar text-xl font-extrabold text-ink">{title}</h2>
          <p className="mt-1 text-xs text-muted">{subMessage}</p>

          {isLesson && (
            <div className="mt-4 flex flex-col items-center gap-1.5">
              <StarRow stars={stars} size={34} animate />
              {nextStarGoal && (
                <p className="text-[11px] font-semibold text-muted">
                  {t.practice.starGoal}:{' '}
                  <span className="text-ink">
                    {nextStarGoal.accuracy}% · {nextStarGoal.spm} SPM
                  </span>
                </p>
              )}
            </div>
          )}

          {/* Metrics Grid */}
          <div className="mt-5 grid w-full grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-2xl border border-border/60 bg-surface-soft/70 p-3">
              <div className="text-[10px] font-bold uppercase tracking-wider text-muted">
                {t.practice.spm}
              </div>
              <div className="mt-1 text-2xl font-extrabold text-lotus">{metrics.spm}</div>
            </div>
            <div className="rounded-2xl border border-border/60 bg-surface-soft/70 p-3">
              <div className="text-[10px] font-bold uppercase tracking-wider text-muted">
                {t.practice.accuracy}
              </div>
              <div
                className={`mt-1 text-2xl font-extrabold ${
                  metrics.accuracy >= 92
                    ? 'text-sage'
                    : metrics.accuracy >= 80
                      ? 'text-gold'
                      : 'text-rose'
                }`}
              >
                {metrics.accuracy}%
              </div>
            </div>
            <div className="rounded-2xl border border-border/60 bg-surface-soft/70 p-3">
              <div className="text-[10px] font-bold uppercase tracking-wider text-muted">
                {t.practice.wpm}
              </div>
              <div className="mt-1 text-2xl font-extrabold text-ink">{metrics.wpm}</div>
            </div>
            <div className="rounded-2xl border border-border/60 bg-surface-soft/70 p-3">
              <div className="text-[10px] font-bold uppercase tracking-wider text-muted">
                {t.practice.time}
              </div>
              <div className="mt-1 text-2xl font-extrabold text-ink">
                {formatDuration(metrics.elapsedMs)}
              </div>
            </div>
          </div>

          {/* Secondary subtle details */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-[11px] font-semibold text-muted">
            <span>
              {t.practice.uncorrected}: <strong className="text-ink">{metrics.uncorrectedErrors}</strong>
            </span>
            <span>
              {t.practice.backspaces}: <strong className="text-ink">{metrics.backspaceCount}</strong>
            </span>
            <span>
              {t.practice.maxCombo}: <strong className="text-gold">{metrics.maxCombo}</strong>
            </span>
          </div>

          {/* Weak Keys Section */}
          <div className="mt-4 w-full rounded-2xl border border-border/50 bg-surface-soft/50 p-3.5 text-left">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
                {t.practice.weakKeysTitle}
              </span>
              {weakChars.length > 0 && (
                <button
                  type="button"
                  onClick={onDrillWeakKeys}
                  className="rounded-full bg-rose-soft px-2.5 py-1 text-[10px] font-bold text-rose transition hover:opacity-85"
                >
                  {t.practice.practiceWeakKeys}
                </button>
              )}
            </div>

            {weakChars.length === 0 ? (
              <p className="text-xs font-medium text-sage">{t.practice.noWeakKeys}</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {weakChars.map((item) => {
                  const meta = getCharMeta(item.char);
                  return (
                    <div
                      key={item.char}
                      className="flex items-center gap-2 rounded-xl border border-rose/35 bg-rose-soft/70 px-3 py-1.5"
                    >
                      <span className="font-myanmar text-lg font-bold text-rose">
                        {meta.display}
                      </span>
                      <div className="leading-tight">
                        <div className="text-[10px] font-bold text-ink">
                          {language === 'my' ? meta.nameMy : meta.nameEn}
                        </div>
                        <div className="text-[9px] font-semibold text-rose">
                          {item.misses}×
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="mt-5 flex w-full flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={onReturn}
              className="flex items-center gap-1.5 rounded-2xl border border-border/80 bg-surface-strong/70 px-4 py-2.5 text-xs font-bold text-ink transition hover:border-lotus/50"
            >
              {isCustom ? <BookOpenText size={14} /> : <Map size={14} />}
              <span>{isCustom ? t.practice.returnToCustom : t.practice.returnToMap}</span>
            </button>

            <button
              type="button"
              onClick={onRetry}
              className="flex items-center gap-1.5 rounded-2xl border border-lotus/35 bg-lotus-soft px-4 py-2.5 text-xs font-bold text-lotus transition hover:opacity-90"
            >
              <RotateCcw size={14} />
              <span>{t.practice.retry}</span>
            </button>

            {isLesson && hasNextLesson && (
              <button
                type="button"
                onClick={onNextLesson}
                className="flex items-center gap-1.5 rounded-2xl bg-lotus px-5 py-2.5 text-xs font-extrabold text-white shadow-lg shadow-lotus/25 transition hover:brightness-105"
              >
                <span>{t.practice.nextLevel}</span>
                <ArrowRight size={14} />
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
