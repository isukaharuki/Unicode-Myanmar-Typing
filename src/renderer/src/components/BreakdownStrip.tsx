import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import type { BreakdownChip } from '@/engine/typingSession';
import { findKeyForChar } from '@/engine/keymaps';
import type { LayoutId, UiLanguage } from '@shared/types';
import { useTranslations } from '@/i18n';

interface BreakdownStripProps {
  chips: BreakdownChip[];
  layoutId: LayoutId;
  language: UiLanguage;
  pendingVisualPrefix: string;
}

export const BreakdownStrip: React.FC<BreakdownStripProps> = ({
  chips,
  layoutId,
  language,
  pendingVisualPrefix
}) => {
  const t = useTranslations(language);

  if (chips.length === 0) return null;

  return (
    <div className="glass-panel flex flex-wrap items-center justify-center gap-2 rounded-2xl px-4 py-2.5">
      <span className="mr-1 text-[11px] font-bold uppercase tracking-wider text-muted">
        {t.practice.breakdownTitle}
      </span>

      {pendingVisualPrefix && (
        <span className="inline-flex items-center gap-1 rounded-xl border border-gold/50 bg-gold-soft px-2.5 py-1 text-xs font-bold text-gold">
          <span>{pendingVisualPrefix}</span>
          <span className="text-[10px] opacity-85">({t.practice.pendingVisual})</span>
        </span>
      )}

      <div className="flex flex-wrap items-center gap-1.5">
        {chips.map((chip, idx) => {
          const hint = findKeyForChar(layoutId, chip.expectedChar);
          const keyLabel = hint ? (hint.shift ? `Shift+${hint.label}` : hint.label) : chip.expectedChar;

          const toneClass =
            chip.status === 'matched'
              ? 'border-sage/40 bg-sage-soft text-sage'
              : chip.status === 'wrong'
                ? 'border-rose/50 bg-rose-soft text-rose'
                : chip.status === 'cursor'
                  ? 'border-lotus/60 bg-lotus-soft text-ink shadow-glow'
                  : 'border-border/60 bg-surface-strong/50 text-muted';

          return (
            <React.Fragment key={chip.index}>
              <motion.div
                layout="position"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex items-center gap-2 rounded-xl border px-2.5 py-1 transition ${toneClass}`}
              >
                <span className="font-myanmar text-lg font-semibold leading-none">
                  {chip.displayExpected}
                </span>
                <div className="leading-tight">
                  <div className="text-[10px] font-bold">
                    {language === 'my' ? chip.nameMy : chip.nameEn}
                  </div>
                  <div className="text-[9px] font-bold opacity-75">
                    {chip.status === 'wrong' && chip.displayActual
                      ? `≠ ${chip.displayActual}`
                      : keyLabel}
                  </div>
                </div>
              </motion.div>
              {idx < chips.length - 1 && (
                <ArrowRight size={11} className="text-muted/50" />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
