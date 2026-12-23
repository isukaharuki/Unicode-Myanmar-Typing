import React from 'react';
import { motion } from 'framer-motion';
import type { LayoutId, UiLanguage } from '@shared/types';
import {
  getFingerLabel,
  getLayout,
  type FingerId,
  type KeyBinding,
  type KeyLookupResult
} from '@/engine/keymaps';
import { useTranslations } from '@/i18n';

interface VirtualKeyboardProps {
  layoutId: LayoutId;
  language: UiLanguage;
  nextHint: KeyLookupResult | null;
  lastFlash: { code: string; ok: boolean; stamp: number } | null;
  showFingerGuide: boolean;
  englishPassthrough?: boolean;
}

const FINGER_BG_VAR: Record<FingerId, string> = {
  'left-pinky': 'var(--finger-pinky)',
  'left-ring': 'var(--finger-ring)',
  'left-middle': 'var(--finger-middle)',
  'left-index': 'var(--finger-index)',
  thumb: 'var(--finger-thumb)',
  'right-index': 'var(--finger-index)',
  'right-middle': 'var(--finger-middle)',
  'right-ring': 'var(--finger-ring)',
  'right-pinky': 'var(--finger-pinky)'
};

interface HandSvgProps {
  side: 'left' | 'right';
  activeFinger: FingerId | null;
}

const HandSilhouette: React.FC<HandSvgProps> = ({ side, activeFinger }) => {
  const isLeft = side === 'left';
  const fingers: { id: FingerId; x: number; y: number; h: number }[] = isLeft
    ? [
        { id: 'left-pinky', x: 14, y: 36, h: 42 },
        { id: 'left-ring', x: 34, y: 20, h: 56 },
        { id: 'left-middle', x: 54, y: 12, h: 64 },
        { id: 'left-index', x: 74, y: 22, h: 54 },
        { id: 'thumb', x: 96, y: 58, h: 32 }
      ]
    : [
        { id: 'thumb', x: 14, y: 58, h: 32 },
        { id: 'right-index', x: 36, y: 22, h: 54 },
        { id: 'right-middle', x: 56, y: 12, h: 64 },
        { id: 'right-ring', x: 76, y: 20, h: 56 },
        { id: 'right-pinky', x: 96, y: 36, h: 42 }
      ];

  return (
    <svg width="118" height="114" viewBox="0 0 124 120" className="opacity-90" aria-hidden="true">
      {/* Soft palm */}
      <rect
        x={isLeft ? 14 : 26}
        y="66"
        width="82"
        height="42"
        rx="20"
        fill="var(--surface-soft)"
        stroke="var(--surface-border)"
        strokeWidth="1.5"
      />
      {fingers.map((f) => {
        const isLit = activeFinger === f.id;
        return (
          <g key={f.id}>
            <rect
              x={f.x}
              y={f.y}
              width={f.id === 'thumb' ? 16 : 15}
              height={f.h}
              rx="8"
              fill={isLit ? 'var(--accent-lotus)' : FINGER_BG_VAR[f.id]}
              stroke={isLit ? 'var(--accent-gold)' : 'var(--surface-border)'}
              strokeWidth={isLit ? 2 : 1.2}
              opacity={isLit ? 0.95 : 0.72}
              style={{
                transition: 'fill 160ms ease, stroke 160ms ease, opacity 160ms ease',
                filter: isLit ? 'drop-shadow(0 0 8px rgba(196, 181, 253, 0.75))' : 'none'
              }}
            />
            {isLit && (
              <circle cx={f.x + (f.id === 'thumb' ? 8 : 7.5)} cy={f.y + 8} r="3" fill="white" opacity="0.9" />
            )}
          </g>
        );
      })}
    </svg>
  );
};

export const VirtualKeyboard: React.FC<VirtualKeyboardProps> = ({
  layoutId,
  language,
  nextHint,
  lastFlash,
  showFingerGuide,
  englishPassthrough = false
}) => {
  const layout = getLayout(layoutId);
  const t = useTranslations(language);

  const rows: KeyBinding[][] = [[], [], [], []];
  for (const k of layout.keys) {
    rows[k.row].push(k);
  }

  const activeShiftCode = nextHint?.shiftCode ?? null;
  const activeShiftFinger: FingerId | null =
    activeShiftCode === 'ShiftLeft'
      ? 'left-pinky'
      : activeShiftCode === 'ShiftRight'
        ? 'right-pinky'
        : null;

  const leftActiveFinger =
    nextHint?.finger.startsWith('left-') || nextHint?.finger === 'thumb'
      ? nextHint.finger
      : activeShiftFinger === 'left-pinky'
        ? 'left-pinky'
        : null;
  const rightActiveFinger =
    nextHint?.finger.startsWith('right-') || nextHint?.finger === 'thumb'
      ? nextHint.finger
      : activeShiftFinger === 'right-pinky'
        ? 'right-pinky'
        : null;

  const renderKey = (binding: KeyBinding) => {
    const isTarget = nextHint?.code === binding.code;
    const isFlashing = lastFlash?.code === binding.code;
    const showShiftChar = isTarget && nextHint?.shift;
    const isHomeKey = binding.code === 'KeyF' || binding.code === 'KeyJ';

    let styleClass = 'border-[var(--key-border)] bg-[var(--key-bg)] text-ink';
    if (isFlashing) {
      styleClass = lastFlash.ok
        ? 'border-sage bg-sage-soft text-sage'
        : 'border-rose bg-rose-soft text-rose';
    } else if (isTarget) {
      styleClass = 'border-lotus bg-lotus-soft text-ink shadow-glow';
    }

    return (
      <motion.div
        key={binding.code}
        animate={isFlashing ? { y: 2, scale: 0.96 } : isTarget ? { y: -1 } : { y: 0, scale: 1 }}
        transition={{ duration: 0.1 }}
        className={`relative flex h-11 min-w-0 flex-1 flex-col justify-between rounded-xl border px-1.5 py-1 shadow-key transition-colors ${styleClass}`}
        style={
          showFingerGuide && !isTarget && !isFlashing
            ? { backgroundImage: `linear-gradient(180deg, ${FINGER_BG_VAR[binding.finger]} 0%, transparent 100%)` }
            : undefined
        }
      >
        {/* Top row: shifted Myanmar + QWERTY legend */}
        <div className="flex items-center justify-between text-[9px] leading-none">
          <span
            className={`font-myanmar ${
              showShiftChar ? 'text-[12px] font-bold text-lotus' : 'text-muted/85'
            }`}
          >
            {englishPassthrough ? binding.shiftLabel : binding.shifted}
          </span>
          <span className="font-bold text-muted/65">{binding.label}</span>
        </div>

        {/* Main row: unshifted Myanmar character */}
        <div className="flex items-center justify-center leading-none">
          <span
            className={`font-myanmar text-[15px] font-semibold ${
              isTarget && !showShiftChar ? 'text-lotus' : 'text-ink'
            }`}
          >
            {englishPassthrough ? binding.label.toLowerCase() : binding.unshifted}
          </span>
        </div>

        {/* Tactile home-row bump under F & J */}
        {isHomeKey && (
          <span className="absolute bottom-[2px] left-1/2 h-[2px] w-3 -translate-x-1/2 rounded-full bg-lotus/60" />
        )}
      </motion.div>
    );
  };

  return (
    <div className="glass-panel flex flex-col gap-2 rounded-3xl p-3.5">
      {/* Subtle top guide bar */}
      <div className="flex items-center justify-between px-1 text-[11px] font-bold text-muted">
        <div className="flex items-center gap-2">
          <span>
            {language === 'my' ? layout.nameMy : layout.nameEn}
          </span>
          {englishPassthrough && (
            <span className="rounded-full bg-gold-soft px-2 py-0.5 text-[10px] text-gold">
              {t.practice.englishPassthrough}
            </span>
          )}
        </div>
        {nextHint && (
          <div className="flex items-center gap-2">
            {nextHint.shift && (
              <span className="rounded-full bg-gold-soft px-2 py-0.5 text-[10px] text-gold">
                {t.practice.shiftHint}
              </span>
            )}
            <span className="text-lotus">
              {t.practice.fingerLabel}: {getFingerLabel(nextHint.finger, language)}
            </span>
          </div>
        )}
      </div>

      {/* Keyboard + optional flanking translucent hands */}
      <div className="flex items-end justify-center gap-3">
        {showFingerGuide && (
          <div className="hidden xl:block">
            <HandSilhouette side="left" activeFinger={leftActiveFinger} />
          </div>
        )}

        <div className="flex w-full max-w-[780px] flex-col gap-1.5">
          {/* Row 0: Numbers */}
          <div className="flex gap-1.5">
            {rows[0].map(renderKey)}
            <div className="flex h-11 w-[72px] shrink-0 items-center justify-center rounded-xl border border-[var(--key-border)] bg-[var(--key-bg)] text-[10px] font-bold text-muted shadow-key">
              ⌫ Back
            </div>
          </div>

          {/* Row 1: Top row */}
          <div className="flex gap-1.5">
            <div className="flex h-11 w-[56px] shrink-0 items-center justify-center rounded-xl border border-[var(--key-border)] bg-[var(--key-bg)] text-[10px] font-bold text-muted shadow-key">
              Tab
            </div>
            {rows[1].map(renderKey)}
          </div>

          {/* Row 2: Home row */}
          <div className="flex gap-1.5">
            <div className="flex h-11 w-[68px] shrink-0 items-center justify-center rounded-xl border border-[var(--key-border)] bg-[var(--key-bg)] text-[10px] font-bold text-muted shadow-key">
              Caps
            </div>
            {rows[2].map(renderKey)}
            <div
              className={`flex h-11 w-[82px] shrink-0 items-center justify-center rounded-xl border text-[10px] font-bold shadow-key transition ${
                nextHint?.code === 'Enter'
                  ? 'border-lotus bg-lotus-soft text-lotus shadow-glow'
                  : 'border-[var(--key-border)] bg-[var(--key-bg)] text-muted'
              }`}
            >
              ↵ Enter
            </div>
          </div>

          {/* Row 3: Bottom row */}
          <div className="flex gap-1.5">
            <div
              className={`flex h-11 w-[92px] shrink-0 items-center justify-center rounded-xl border text-[10px] font-bold shadow-key transition ${
                activeShiftCode === 'ShiftLeft'
                  ? 'border-gold bg-gold-soft text-gold shadow-glow'
                  : 'border-[var(--key-border)] bg-[var(--key-bg)] text-muted'
              }`}
            >
              ⇧ Shift
            </div>
            {rows[3].map(renderKey)}
            <div
              className={`flex h-11 w-[98px] shrink-0 items-center justify-center rounded-xl border text-[10px] font-bold shadow-key transition ${
                activeShiftCode === 'ShiftRight'
                  ? 'border-gold bg-gold-soft text-gold shadow-glow'
                  : 'border-[var(--key-border)] bg-[var(--key-bg)] text-muted'
              }`}
            >
              ⇧ Shift
            </div>
          </div>

          {/* Row 4: Spacebar */}
          <div className="flex justify-center gap-1.5">
            <motion.div
              animate={lastFlash?.code === 'Space' ? { y: 2, scale: 0.98 } : { y: 0, scale: 1 }}
              className={`flex h-9 w-[54%] items-center justify-center rounded-xl border text-[11px] font-bold shadow-key transition ${
                nextHint?.code === 'Space'
                  ? 'border-lotus bg-lotus-soft text-lotus shadow-glow'
                  : lastFlash?.code === 'Space'
                    ? lastFlash.ok
                      ? 'border-sage bg-sage-soft text-sage'
                      : 'border-rose bg-rose-soft text-rose'
                    : 'border-[var(--key-border)] bg-[var(--key-bg)] text-muted'
              }`}
            >
              Space ␣
            </motion.div>
          </div>
        </div>

        {showFingerGuide && (
          <div className="hidden xl:block">
            <HandSilhouette side="right" activeFinger={rightActiveFinger} />
          </div>
        )}
      </div>
    </div>
  );
};
