import type { CustomSessionMode, WeakKeyStat } from '@shared/types';
import {
  getCharMeta,
  isMyanmarCombiningMark,
  normalizeTargetText,
  reorderClusterForTypingOrder,
  segmentMyanmarSyllables,
  type SyllableCluster,
  type TypingOrderMode
} from './myanmarUnicode';

export type SessionStatus = 'idle' | 'running' | 'paused' | 'completed';
export type SyllableStateKind = 'pending' | 'active' | 'correct' | 'error';

export interface SyllableRenderState {
  cluster: SyllableCluster;
  state: SyllableStateKind;
  hasMismatch: boolean;
  typedSlice: string;
  typedDisplay: string;
  remainingDisplay: string;
  isFullyTyped: boolean;
}

export interface BreakdownChip {
  index: number;
  expectedChar: string;
  actualChar?: string;
  displayExpected: string;
  displayActual?: string;
  nameEn: string;
  nameMy: string;
  isCombining: boolean;
  status: 'matched' | 'wrong' | 'cursor' | 'upcoming';
}

export interface SessionMetrics {
  elapsedMs: number;
  remainingMs: number | null;
  progressRatio: number; // 0..1
  wpm: number;
  cpm: number;
  spm: number;
  accuracy: number;
  correctChars: number;
  totalTypedChars: number;
  totalKeystrokes: number;
  mistakeKeystrokes: number;
  uncorrectedErrors: number;
  backspaceCount: number;
  combo: number;
  maxCombo: number;
}

export interface StarThresholds {
  one: { accuracy: number; spm: number };
  two: { accuracy: number; spm: number };
  three: { accuracy: number; spm: number };
}

export interface TypingSessionState {
  targetText: string;
  targetChars: string[];
  syllables: SyllableCluster[];
  typedChars: string[];
  pendingErrorChar: string | null;
  status: SessionStatus;
  startedAt: number | null;
  pausedAt: number | null;
  accumulatedPauseMs: number;
  endedAt: number | null;
  totalKeystrokes: number;
  mistakeKeystrokes: number;
  backspaceCount: number;
  combo: number;
  maxCombo: number;
  weakKeyDeltas: Record<string, WeakKeyStat>;
  mode: CustomSessionMode;
  orderMode: TypingOrderMode;
  targetSyllableLimit: number | null;
}

export function createTypingSession(
  rawText: string,
  mode: CustomSessionMode = { kind: 'full' },
  orderMode: TypingOrderMode = 'e-first'
): TypingSessionState {
  let targetText = normalizeTargetText(rawText);
  let allSyllables = segmentMyanmarSyllables(targetText);
  let targetSyllableLimit: number | null = null;

  if (mode.kind === 'syllables') {
    targetSyllableLimit = mode.count;
    let nonWsSeen = 0;
    let cutCharIndex = Array.from(targetText).length;
    for (const cluster of allSyllables) {
      if (!cluster.isWhitespace) nonWsSeen += 1;
      if (nonWsSeen >= mode.count) {
        cutCharIndex = cluster.end;
        break;
      }
    }
    targetText = Array.from(targetText).slice(0, cutCharIndex).join('').trim();
    allSyllables = segmentMyanmarSyllables(targetText);
  }

  // Reorder each syllable cluster's expected keystrokes to match typing order (e.g. `ေ` first)
  // while keeping `cluster.text` in canonical Myanmar Unicode for crisp HarfBuzz rendering!
  const targetChars: string[] = [];
  const typingSyllables: SyllableCluster[] = [];
  for (const cluster of allSyllables) {
    const rawClusterChars = Array.from(cluster.text);
    const ordered = cluster.isMyanmar
      ? reorderClusterForTypingOrder(rawClusterChars, orderMode)
      : rawClusterChars;
    const start = targetChars.length;
    targetChars.push(...ordered);
    typingSyllables.push({
      ...cluster,
      start,
      end: targetChars.length
    });
  }

  return {
    targetText,
    targetChars,
    syllables: typingSyllables,
    typedChars: [],
    pendingErrorChar: null,
    status: 'idle',
    startedAt: null,
    pausedAt: null,
    accumulatedPauseMs: 0,
    endedAt: null,
    totalKeystrokes: 0,
    mistakeKeystrokes: 0,
    backspaceCount: 0,
    combo: 0,
    maxCombo: 0,
    weakKeyDeltas: {},
    mode,
    orderMode,
    targetSyllableLimit
  };
}

/**
 * Stop-on-error commit: advances `typedChars` only when the key matches the expected code point.
 * On a mismatch, sets `pendingErrorChar` and keeps the cursor stuck until corrected or cleared via Backspace.
 */
export function commitSessionOutput(
  state: TypingSessionState,
  output: string,
  now: number = Date.now()
): { nextState: TypingSessionState; hadError: boolean; completed: boolean; comboMilestone: boolean } {
  if (state.status === 'completed' || output.length === 0) {
    return { nextState: state, hadError: false, completed: state.status === 'completed', comboMilestone: false };
  }

  let startedAt = state.startedAt;
  let status: SessionStatus = state.status;
  let accumulatedPauseMs = state.accumulatedPauseMs;
  let pausedAt = state.pausedAt;

  if (status === 'idle') {
    startedAt = now;
    status = 'running';
  } else if (status === 'paused' && pausedAt !== null) {
    accumulatedPauseMs += now - pausedAt;
    pausedAt = null;
    status = 'running';
  }

  const incoming = Array.from(output);
  const typedChars = [...state.typedChars];
  let pendingErrorChar = state.pendingErrorChar;
  let totalKeystrokes = state.totalKeystrokes;
  let mistakeKeystrokes = state.mistakeKeystrokes;
  let combo = state.combo;
  let maxCombo = state.maxCombo;
  let hadError = false;
  let comboMilestone = false;
  const weakKeyDeltas: Record<string, WeakKeyStat> = { ...state.weakKeyDeltas };

  for (const ch of incoming) {
    if (typedChars.length >= state.targetChars.length) break;

    const idx = typedChars.length;
    const expected = state.targetChars[idx];
    totalKeystrokes += 1;

    const prevDelta = weakKeyDeltas[expected] ?? { hits: 0, misses: 0 };
    if (ch === expected) {
      pendingErrorChar = null;
      typedChars.push(ch);
      combo += 1;
      if (combo > maxCombo) maxCombo = combo;
      if (combo === 10 || combo === 25 || combo === 50 || (combo > 50 && combo % 50 === 0)) {
        comboMilestone = true;
      }
      weakKeyDeltas[expected] = { hits: prevDelta.hits + 1, misses: prevDelta.misses };
    } else {
      pendingErrorChar = ch;
      hadError = true;
      mistakeKeystrokes += 1;
      combo = 0;
      weakKeyDeltas[expected] = { hits: prevDelta.hits, misses: prevDelta.misses + 1 };
      break;
    }
  }

  const completedByLength = typedChars.length >= state.targetChars.length && state.targetChars.length > 0;
  const elapsed = startedAt !== null ? Math.max(0, now - startedAt - accumulatedPauseMs) : 0;
  const completedByTimer = state.mode.kind === 'timed' && elapsed >= state.mode.seconds * 1000;
  const completed = completedByLength || completedByTimer;

  return {
    nextState: {
      ...state,
      typedChars,
      pendingErrorChar: completed ? null : pendingErrorChar,
      status: completed ? 'completed' : status,
      startedAt,
      pausedAt,
      accumulatedPauseMs,
      endedAt: completed ? now : state.endedAt,
      totalKeystrokes,
      mistakeKeystrokes,
      combo,
      maxCombo,
      weakKeyDeltas
    },
    hadError,
    completed,
    comboMilestone
  };
}

export function applySessionBackspace(state: TypingSessionState): TypingSessionState {
  if (state.status === 'completed') {
    return state;
  }
  if (state.pendingErrorChar !== null) {
    return {
      ...state,
      pendingErrorChar: null,
      backspaceCount: state.backspaceCount + 1
    };
  }
  if (state.typedChars.length === 0) {
    return state;
  }
  return {
    ...state,
    typedChars: state.typedChars.slice(0, -1),
    backspaceCount: state.backspaceCount + 1
  };
}

export function completeSessionByTimer(
  state: TypingSessionState,
  now: number = Date.now()
): TypingSessionState {
  if (state.status === 'completed') return state;
  return {
    ...state,
    status: 'completed',
    endedAt: now
  };
}

export function getActiveSyllableIndex(state: TypingSessionState): number {
  const cursor = state.typedChars.length;
  if (state.syllables.length === 0) return -1;
  for (let i = 0; i < state.syllables.length; i += 1) {
    const s = state.syllables[i];
    if (cursor >= s.start && cursor < s.end) {
      return i;
    }
  }
  return state.syllables.length - 1;
}

function formatClusterFragment(chars: string[]): string {
  if (chars.length === 0) return '';
  const hasBase = chars.some((ch) => !isMyanmarCombiningMark(ch));
  if (!hasBase) {
    return chars.map((ch) => `\u25CC${ch}`).join('');
  }
  return isMyanmarCombiningMark(chars[0]) ? `\u25CC${chars.join('')}` : chars.join('');
}

function splitPartialClusterForDisplay(
  canonicalClusterText: string,
  typedInOrder: string[],
  remainingInOrder: string[]
): { typedDisplay: string; remainingDisplay: string } {
  const remainingCounts = new Map<string, number>();
  for (const ch of typedInOrder) {
    remainingCounts.set(ch, (remainingCounts.get(ch) ?? 0) + 1);
  }

  const typedCanonical: string[] = [];
  const untypedCanonical: string[] = [];

  for (const ch of Array.from(canonicalClusterText)) {
    const count = remainingCounts.get(ch) ?? 0;
    if (count > 0) {
      remainingCounts.set(ch, count - 1);
      typedCanonical.push(ch);
    } else {
      untypedCanonical.push(ch);
    }
  }

  const remainingHasBase = untypedCanonical.some((ch) => !isMyanmarCombiningMark(ch));
  return {
    typedDisplay: formatClusterFragment(typedCanonical),
    // Keep shaped base fragments in canonical order, while standalone remaining marks follow typing order
    // (e.g. `ဖြင့်` -> `◌်◌့`, `သုံး` -> `◌ံ◌ု◌း`).
    remainingDisplay: formatClusterFragment(
      remainingHasBase ? untypedCanonical : remainingInOrder
    )
  };
}

/**
 * Computes per-keystroke visual state per syllable cluster while keeping shaped Myanmar glyphs intact
 * for completed and pending parts (e.g. သ -> သည + ◌် -> သည်).
 */
export function computeSyllableStates(state: TypingSessionState): SyllableRenderState[] {
  const cursor = state.typedChars.length;
  const activeIdx = getActiveSyllableIndex(state);

  return state.syllables.map((cluster, idx) => {
    const isFullyTyped = cursor >= cluster.end;
    const isPartiallyTyped = cursor > cluster.start && cursor < cluster.end;
    const isCurrentActive = idx === activeIdx && cursor < state.targetChars.length;
    const hasMismatch = isCurrentActive && state.pendingErrorChar !== null;

    if (isFullyTyped) {
      return {
        cluster,
        state: 'correct',
        hasMismatch: false,
        typedSlice: state.typedChars.slice(cluster.start, cluster.end).join(''),
        typedDisplay: cluster.text,
        remainingDisplay: '',
        isFullyTyped: true
      };
    }

    if (isPartiallyTyped) {
      const typedSliceChars = state.typedChars.slice(cluster.start, cursor);
      const remainingSliceChars = state.targetChars.slice(cursor, cluster.end);
      const { typedDisplay, remainingDisplay } = splitPartialClusterForDisplay(
        cluster.text,
        typedSliceChars,
        remainingSliceChars
      );
      return {
        cluster,
        state: hasMismatch ? 'error' : 'active',
        hasMismatch,
        typedSlice: typedSliceChars.join(''),
        typedDisplay,
        remainingDisplay,
        isFullyTyped: false
      };
    }

    return {
      cluster,
      state: hasMismatch ? 'error' : isCurrentActive ? 'active' : 'pending',
      hasMismatch,
      typedSlice: '',
      typedDisplay: '',
      remainingDisplay: cluster.text,
      isFullyTyped: false
    };
  });
}

/**
 * Computes per-code-point chips inside the active syllable cluster so learners see exact
 * logical Unicode sequence and any mistyped key holding the cursor in place.
 */
export function computeActiveSyllableBreakdown(state: TypingSessionState): BreakdownChip[] {
  const activeIdx = getActiveSyllableIndex(state);
  if (activeIdx < 0) return [];
  const cluster = state.syllables[activeIdx];
  const cursor = state.typedChars.length;
  const chips: BreakdownChip[] = [];

  for (let i = cluster.start; i < cluster.end; i += 1) {
    const expected = state.targetChars[i];
    const meta = getCharMeta(expected);
    let status: BreakdownChip['status'] = 'upcoming';
    let actualChar: string | undefined;
    let displayActual: string | undefined;

    if (i < cursor) {
      status = 'matched';
      actualChar = state.typedChars[i];
    } else if (i === cursor && state.status !== 'completed') {
      if (state.pendingErrorChar !== null) {
        status = 'wrong';
        actualChar = state.pendingErrorChar;
        displayActual = getCharMeta(state.pendingErrorChar).display;
      } else {
        status = 'cursor';
      }
    }

    chips.push({
      index: i,
      expectedChar: expected,
      actualChar,
      displayExpected: meta.display,
      displayActual,
      nameEn: meta.nameEn,
      nameMy: meta.nameMy,
      isCombining: meta.isCombining,
      status
    });
  }

  return chips;
}

export function getNextExpectedChar(state: TypingSessionState): string | null {
  if (state.status === 'completed') return null;
  const idx = state.typedChars.length;
  if (idx >= state.targetChars.length) return null;
  return state.targetChars[idx];
}

export function computeSessionMetrics(
  state: TypingSessionState,
  now: number = Date.now()
): SessionMetrics {
  const referenceNow = state.status === 'completed' && state.endedAt !== null ? state.endedAt : now;
  const elapsedMs =
    state.startedAt !== null
      ? Math.max(0, referenceNow - state.startedAt - state.accumulatedPauseMs)
      : 0;

  const correctChars = state.typedChars.length;
  const uncorrectedErrors = state.pendingErrorChar !== null ? 1 : 0;

  const completedCorrectSyllables = state.syllables.filter(
    (s) => !s.isWhitespace && state.typedChars.length >= s.end
  ).length;

  const minutes = Math.max(elapsedMs / 60000, 1 / 60); // avoid Infinity during first second
  const showSpeed = elapsedMs >= 400 && state.typedChars.length > 0;
  const cpm = showSpeed ? Math.round(correctChars / minutes) : 0;
  const wpm = showSpeed ? Math.round(correctChars / 5 / minutes) : 0;
  const spm = showSpeed ? Math.round(completedCorrectSyllables / minutes) : 0;

  const accuracy =
    state.totalKeystrokes === 0
      ? 100
      : Math.max(
          0,
          Math.min(
            100,
            Math.round(((state.totalKeystrokes - state.mistakeKeystrokes) / state.totalKeystrokes) * 1000) / 10
          )
        );

  const remainingMs =
    state.mode.kind === 'timed'
      ? Math.max(0, state.mode.seconds * 1000 - elapsedMs)
      : null;

  const progressRatio =
    state.mode.kind === 'timed'
      ? Math.min(1, elapsedMs / (state.mode.seconds * 1000))
      : state.targetChars.length > 0
        ? Math.min(1, state.typedChars.length / state.targetChars.length)
        : 0;

  return {
    elapsedMs,
    remainingMs,
    progressRatio,
    wpm,
    cpm,
    spm,
    accuracy,
    correctChars,
    totalTypedChars: state.typedChars.length,
    totalKeystrokes: state.totalKeystrokes,
    mistakeKeystrokes: state.mistakeKeystrokes,
    uncorrectedErrors,
    backspaceCount: state.backspaceCount,
    combo: state.combo,
    maxCombo: state.maxCombo
  };
}

export function calculateStars(
  metrics: SessionMetrics,
  thresholds: StarThresholds
): 0 | 1 | 2 | 3 {
  if (metrics.accuracy >= thresholds.three.accuracy && metrics.spm >= thresholds.three.spm) {
    return 3;
  }
  if (metrics.accuracy >= thresholds.two.accuracy && metrics.spm >= thresholds.two.spm) {
    return 2;
  }
  if (metrics.accuracy >= thresholds.one.accuracy && metrics.spm >= thresholds.one.spm) {
    return 1;
  }
  return 0;
}
