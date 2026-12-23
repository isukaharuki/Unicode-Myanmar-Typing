import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  RotateCcw,
  Maximize2,
  Minimize2,
  Shuffle,
  Keyboard as KeyboardIcon,
  Globe
} from 'lucide-react';
import {
  resolveFontFamilyCss,
  useAppStore,
  useActiveSettings
} from '@/store/useAppStore';
import { getLessonById, getNextLesson } from '@/data/curriculum';
import {
  applySessionBackspace,
  calculateStars,
  commitSessionOutput,
  completeSessionByTimer,
  computeActiveSyllableBreakdown,
  computeSessionMetrics,
  computeSyllableStates,
  createTypingSession,
  getNextExpectedChar,
  type TypingSessionState
} from '@/engine/typingSession';
import { VirtualInputMapper } from '@/engine/inputMapper';
import { findKeyForChar, getLayout } from '@/engine/keymaps';
import { getCharMeta } from '@/engine/myanmarUnicode';
import { audioEngine } from '@/engine/audioEngine';
import { useTranslations } from '@/i18n';
import { BreakdownStrip } from '@/components/BreakdownStrip';
import { VirtualKeyboard } from '@/components/VirtualKeyboard';
import { ResultsModal } from '@/components/ResultsModal';

function formatClock(ms: number): string {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const PracticePage: React.FC = () => {
  const settings = useActiveSettings();
  const practiceTarget = useAppStore((s) => s.practiceTarget);
  const navigate = useAppStore((s) => s.navigate);
  const openPractice = useAppStore((s) => s.openPractice);
  const recordSession = useAppStore((s) => s.recordSession);
  const t = useTranslations(settings.language);

  const lesson =
    practiceTarget?.kind === 'lesson' ? getLessonById(practiceTarget.lessonId) : undefined;

  const sourceTitle = useMemo(() => {
    if (!practiceTarget) return 'Practice';
    if (practiceTarget.kind === 'lesson') {
      if (!lesson) return 'Practice';
      return `L${lesson.order}: ${settings.language === 'my' ? lesson.titleMy : lesson.titleEn}`;
    }
    if (practiceTarget.kind === 'custom') return practiceTarget.paragraph.title;
    return practiceTarget.title;
  }, [practiceTarget, lesson, settings.language]);

  const initialText = useMemo(() => {
    if (!practiceTarget) return '';
    if (practiceTarget.kind === 'lesson') {
      if (!lesson) return '';
      const idx = practiceTarget.exerciseIndex % lesson.exercises.length;
      return lesson.exercises[idx];
    }
    if (practiceTarget.kind === 'custom') {
      return practiceTarget.paragraph.content;
    }
    return practiceTarget.text;
  }, [practiceTarget, lesson]);

  const initialMode =
    practiceTarget?.kind === 'custom' ? practiceTarget.mode : { kind: 'full' as const };
  const modeKey =
    initialMode.kind === 'timed'
      ? `timed-${initialMode.seconds}`
      : initialMode.kind === 'syllables'
        ? `syllables-${initialMode.count}`
        : 'full';

  const activeOrderMode =
    settings.inputMode === 'os-ime' ? 'logical' : getLayout(settings.layoutId).orderMode;

  const [session, setSession] = useState<TypingSessionState>(() =>
    createTypingSession(initialText, initialMode, activeOrderMode)
  );
  const [zenMode, setZenMode] = useState(false);
  const [nowTick, setNowTick] = useState(() => Date.now());
  const [pendingPrefix, setPendingPrefix] = useState('');
  const [lastFlash, setLastFlash] = useState<{ code: string; ok: boolean; stamp: number } | null>(
    null
  );
  const [englishPassthrough, setEnglishPassthrough] = useState(false);
  const [imeFocused, setImeFocused] = useState(false);

  const mapperRef = useRef<VirtualInputMapper>(new VirtualInputMapper(settings.layoutId));
  const sessionRef = useRef(session);
  sessionRef.current = session;
  const savedCompletionRef = useRef(false);
  const activeClusterRef = useRef<HTMLSpanElement | null>(null);
  const imeInputRef = useRef<HTMLTextAreaElement | null>(null);
  const flashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const imePrevValueRef = useRef('');

  // Keep mapper layout synchronized
  useEffect(() => {
    mapperRef.current.setLayout(settings.layoutId);
    setPendingPrefix('');
  }, [settings.layoutId]);

  // Reset session when target or typing order changes
  useEffect(() => {
    mapperRef.current.resetBuffer();
    setPendingPrefix('');
    setLastFlash(null);
    savedCompletionRef.current = false;
    setSession(createTypingSession(initialText, initialMode, activeOrderMode));
    setNowTick(Date.now());
    if (imeInputRef.current) {
      imeInputRef.current.value = '';
      imePrevValueRef.current = '';
    }
  }, [initialText, practiceTarget?.kind, lesson?.id, modeKey, activeOrderMode]);

  // Gentle timer tick for live clock/SPM updates and timed custom sessions
  useEffect(() => {
    if (session.status !== 'running') return;
    const id = setInterval(() => {
      const now = Date.now();
      setNowTick(now);
      if (session.mode.kind === 'timed' && session.startedAt !== null) {
        const elapsed = now - session.startedAt - session.accumulatedPauseMs;
        if (elapsed >= session.mode.seconds * 1000) {
          setSession((prev) => completeSessionByTimer(prev, now));
        }
      }
    }, 200);
    return () => clearInterval(id);
  }, [session.status, session.mode, session.startedAt, session.accumulatedPauseMs]);

  // Focus hidden textarea automatically in OS IME mode
  useEffect(() => {
    if (settings.inputMode === 'os-ime') {
      imeInputRef.current?.focus();
    }
  }, [settings.inputMode, session.status]);

  // Smoothly keep the active syllable centered in view on long paragraphs
  useEffect(() => {
    activeClusterRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest'
    });
  }, [session.typedChars.length]);

  const metrics = useMemo(() => computeSessionMetrics(session, nowTick), [session, nowTick]);
  const syllableStates = useMemo(() => computeSyllableStates(session), [session]);
  const breakdownChips = useMemo(() => computeActiveSyllableBreakdown(session), [session]);
  const nextExpectedChar = useMemo(() => getNextExpectedChar(session), [session]);
  const nextHint = useMemo(
    () => (nextExpectedChar ? findKeyForChar(settings.layoutId, nextExpectedChar) : null),
    [settings.layoutId, nextExpectedChar]
  );

  const earnedStars = useMemo(() => {
    if (!lesson) return undefined;
    return calculateStars(metrics, lesson.starThresholds);
  }, [lesson, metrics]);

  const weakChars = useMemo(() => {
    return Object.entries(session.weakKeyDeltas)
      .filter(([, stat]) => stat.misses > 0)
      .map(([char, stat]) => ({ char, misses: stat.misses }))
      .sort((a, b) => b.misses - a.misses)
      .slice(0, 5);
  }, [session.weakKeyDeltas]);

  // Persist completed session exactly once
  useEffect(() => {
    if (session.status !== 'completed' || savedCompletionRef.current || !practiceTarget) return;
    if (session.totalKeystrokes === 0) return;

    savedCompletionRef.current = true;
    const stars = lesson ? calculateStars(metrics, lesson.starThresholds) : undefined;
    audioEngine.playCompletionChord(stars ?? 2);

    void recordSession({
      session: {
        sourceType: practiceTarget.kind,
        sourceId:
          practiceTarget.kind === 'lesson'
            ? practiceTarget.lessonId
            : practiceTarget.kind === 'custom'
              ? practiceTarget.paragraph.id
              : 'weak-keys',
        title: sourceTitle,
        completedAt: new Date().toISOString(),
        durationMs: metrics.elapsedMs,
        wpm: metrics.wpm,
        cpm: metrics.cpm,
        spm: metrics.spm,
        accuracy: metrics.accuracy,
        uncorrectedErrors: metrics.uncorrectedErrors,
        totalKeystrokes: metrics.totalKeystrokes,
        stars,
        layoutId: settings.layoutId
      },
      lessonId: practiceTarget.kind === 'lesson' ? practiceTarget.lessonId : undefined,
      customParagraphId:
        practiceTarget.kind === 'custom' ? practiceTarget.paragraph.id : undefined,
      weakKeyDeltas: session.weakKeyDeltas
    });
  }, [session.status, session.totalKeystrokes, session.weakKeyDeltas, lesson, metrics, practiceTarget, recordSession, settings.layoutId, sourceTitle]);

  const triggerFlash = useCallback((code: string, ok: boolean): void => {
    setLastFlash({ code, ok, stamp: Date.now() });
    if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
    flashTimerRef.current = setTimeout(() => {
      setLastFlash(null);
    }, 150);
  }, []);

  const restartSession = useCallback((): void => {
    mapperRef.current.resetBuffer();
    setPendingPrefix('');
    setLastFlash(null);
    savedCompletionRef.current = false;
    setSession(createTypingSession(initialText, initialMode, activeOrderMode));
    setNowTick(Date.now());
    if (imeInputRef.current) {
      imeInputRef.current.value = '';
      imePrevValueRef.current = '';
      imeInputRef.current.focus();
    }
  }, [initialText, initialMode, activeOrderMode]);

  const switchDrill = useCallback((): void => {
    if (!lesson || lesson.exercises.length <= 1 || practiceTarget?.kind !== 'lesson') return;
    openPractice({
      kind: 'lesson',
      lessonId: lesson.id,
      exerciseIndex: (practiceTarget.exerciseIndex + 1) % lesson.exercises.length
    });
  }, [lesson, practiceTarget, openPractice]);

  const commitText = useCallback(
    (text: string, flashCode?: string): void => {
      if (!text) return;
      const now = Date.now();
      setNowTick(now);
      setSession((prev) => {
        const res = commitSessionOutput(prev, text, now);
        if (res.hadError) {
          audioEngine.playMistakeThud();
        } else {
          audioEngine.playKeyChime();
          if (res.comboMilestone) {
            audioEngine.playComboSparkle();
          }
        }
        if (flashCode) {
          triggerFlash(flashCode, !res.hadError);
        }
        return res.nextState;
      });
    },
    [triggerFlash]
  );

  // Global physical keyboard listener for Built-in Virtual Myanmar Mapper
  useEffect(() => {
    if (settings.inputMode !== 'virtual') return;

    const handleKeyDown = (e: KeyboardEvent): void => {
      // Do not hijack keys when typing in modal/input elements
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      // Toggle EN passthrough cleanly with Ctrl+Space
      if (e.ctrlKey && e.code === 'Space') {
        e.preventDefault();
        setEnglishPassthrough((v) => !v);
        return;
      }

      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.code === 'Escape') {
        e.preventDefault();
        if (session.status === 'completed') {
          navigate(practiceTarget?.kind === 'custom' ? 'custom' : 'journey');
        } else if (zenMode) {
          setZenMode(false);
        } else {
          restartSession();
        }
        return;
      }

      if (session.status === 'completed') return;

      if (e.code === 'Backspace') {
        e.preventDefault();
        audioEngine.playBackspace();
        const consumedPrefix = mapperRef.current.handleBackspace();
        if (consumedPrefix) {
          setPendingPrefix(mapperRef.current.getPendingVisualPrefix());
        } else {
          setSession((prev) => applySessionBackspace(prev));
        }
        return;
      }

      if (e.key === 'Shift' || e.key === 'Control' || e.key === 'Alt' || e.key === 'CapsLock') {
        return;
      }

      // EN passthrough mode for mixed paragraphs
      if (englishPassthrough) {
        if (e.key === 'Enter') {
          e.preventDefault();
          commitText('\n', 'Enter');
          return;
        }
        if (e.key.length === 1) {
          e.preventDefault();
          commitText(e.key, e.code);
        }
        return;
      }

      const mapped = mapperRef.current.mapKey(e.code, e.shiftKey);
      if (!mapped) return;

      e.preventDefault();
      setPendingPrefix(mapped.pendingVisualPrefix);

      if (mapped.commitText.length > 0) {
        commitText(mapped.commitText, e.code);
      } else {
        // Buffering visual-order prefix (`ေ` / `ြ`): gentle chime & glow
        audioEngine.playKeyChime();
        triggerFlash(e.code, true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    settings.inputMode,
    englishPassthrough,
    session,
    zenMode,
    navigate,
    practiceTarget,
    restartSession,
    commitText,
    triggerFlash
  ]);

  // OS IME Mode input handler (reads committed Unicode diff and keeps input synchronized on errors)
  const handleImeInput = (e: React.FormEvent<HTMLTextAreaElement>): void => {
    const nativeEvent = e.nativeEvent as InputEvent;
    const textarea = e.currentTarget;
    const val = textarea.value;
    const prev = imePrevValueRef.current;

    if (sessionRef.current.status === 'completed') return;
    if (nativeEvent.isComposing) return;

    if (val.length > prev.length) {
      const added = val.slice(prev.length);
      const now = Date.now();
      setNowTick(now);
      const res = commitSessionOutput(sessionRef.current, added, now);
      if (res.hadError) {
        audioEngine.playMistakeThud();
      } else {
        audioEngine.playKeyChime();
        if (res.comboMilestone) {
          audioEngine.playComboSparkle();
        }
      }
      sessionRef.current = res.nextState;
      setSession(res.nextState);
      const synced = res.nextState.typedChars.join('') + (res.nextState.pendingErrorChar ?? '');
      textarea.value = synced;
      imePrevValueRef.current = synced;
    } else if (val.length < prev.length) {
      const deletedCount = Array.from(prev).length - Array.from(val).length;
      audioEngine.playBackspace();
      let next = sessionRef.current;
      for (let i = 0; i < Math.max(1, deletedCount); i += 1) {
        next = applySessionBackspace(next);
      }
      sessionRef.current = next;
      setSession(next);
      const synced = next.typedChars.join('') + (next.pendingErrorChar ?? '');
      textarea.value = synced;
      imePrevValueRef.current = synced;
    } else {
      imePrevValueRef.current = val;
    }
  };

  if (!practiceTarget) {
    return (
      <div className="flex h-full items-center justify-center p-8 text-center">
        <div className="glass-panel rounded-3xl p-8">
          <p className="text-sm text-muted">Choose a level or custom paragraph to begin.</p>
          <button
            type="button"
            onClick={() => navigate('journey')}
            className="mt-4 rounded-2xl bg-lotus px-5 py-2.5 text-xs font-extrabold text-white"
          >
            {t.nav.journey}
          </button>
        </div>
      </div>
    );
  }

  const nextLessonDef = lesson ? getNextLesson(lesson.id) : undefined;
  const typingFontFamily = resolveFontFamilyCss(settings.typingFont);

  const handleReturn = (): void => {
    navigate(practiceTarget.kind === 'custom' ? 'custom' : 'journey');
  };

  const handleDrillWeakKeys = (): void => {
    const chars = weakChars.map((w) => w.char);
    if (chars.length === 0) return;
    const repeated = [...chars, ...chars, ...chars, ...chars].join(' ');
    openPractice({
      kind: 'weak-keys',
      title: t.home.weakKeysCTA,
      text: repeated
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25 }}
      className="flex h-full flex-col gap-3 overflow-hidden px-5 py-4 lg:px-7"
    >
      {/* Top Minimal HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleReturn}
            className="flex h-9 items-center gap-1.5 rounded-2xl border border-border/80 bg-surface-strong/70 px-3 text-xs font-bold text-ink transition hover:border-lotus/50"
          >
            <ArrowLeft size={14} />
            <span className="hidden sm:inline">{t.practice.backToMap}</span>
          </button>

          <div className="min-w-0">
            <h1 className="truncate font-myanmar text-sm font-extrabold text-ink lg:text-base">
              {sourceTitle}
            </h1>
            {lesson && (
              <p className="hidden text-[11px] text-muted sm:block">
                {settings.language === 'my' ? lesson.introTipMy : lesson.introTipEn}
              </p>
            )}
          </div>
        </div>

        {/* Live Metrics Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="glass-panel flex items-center gap-3 rounded-2xl px-3.5 py-1.5 text-xs">
            <div className="text-center">
              <div className="text-[9px] font-bold uppercase text-muted">{t.practice.spm}</div>
              <div className="font-extrabold text-lotus">{metrics.spm}</div>
            </div>
            <div className="h-5 w-px bg-border/60" />
            <div className="text-center">
              <div className="text-[9px] font-bold uppercase text-muted">{t.practice.wpm}</div>
              <div className="font-extrabold text-ink">{metrics.wpm}</div>
            </div>
            <div className="h-5 w-px bg-border/60" />
            <div className="text-center">
              <div className="text-[9px] font-bold uppercase text-muted">{t.practice.accuracy}</div>
              <div
                className={`font-extrabold ${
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
            <div className="h-5 w-px bg-border/60" />
            <div className="text-center">
              <div className="text-[9px] font-bold uppercase text-muted">{t.practice.time}</div>
              <div className="font-extrabold text-ink">
                {metrics.remainingMs !== null
                  ? formatClock(metrics.remainingMs)
                  : formatClock(metrics.elapsedMs)}
              </div>
            </div>
            {metrics.combo >= 5 && (
              <>
                <div className="h-5 w-px bg-border/60" />
                <div className="text-center">
                  <div className="text-[9px] font-bold uppercase text-muted">
                    {t.practice.combo}
                  </div>
                  <div className="font-extrabold text-gold">{metrics.combo}</div>
                </div>
              </>
            )}
          </div>

          {settings.inputMode === 'virtual' && (
            <button
              type="button"
              onClick={() => setEnglishPassthrough((v) => !v)}
              className={`flex h-9 items-center gap-1 rounded-2xl border px-2.5 text-[11px] font-bold transition ${
                englishPassthrough
                  ? 'border-gold bg-gold-soft text-gold'
                  : 'border-border/70 bg-surface-strong/60 text-muted hover:text-ink'
              }`}
              title={t.practice.passthruTip}
            >
              <Globe size={13} />
              <span>{englishPassthrough ? 'EN' : 'MY'}</span>
            </button>
          )}

          {lesson && lesson.exercises.length > 1 && (
            <button
              type="button"
              onClick={switchDrill}
              className="flex h-9 w-9 items-center justify-center rounded-2xl border border-border/70 bg-surface-strong/70 text-ink transition hover:border-lotus/50 hover:text-lotus"
              title={t.practice.nextExercise}
            >
              <Shuffle size={15} />
            </button>
          )}

          <button
            type="button"
            onClick={restartSession}
            className="flex h-9 w-9 items-center justify-center rounded-2xl border border-border/70 bg-surface-strong/70 text-ink transition hover:border-lotus/50 hover:text-lotus"
            title={t.practice.restart}
          >
            <RotateCcw size={15} />
          </button>

          <button
            type="button"
            onClick={() => setZenMode((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-2xl border border-border/70 bg-surface-strong/70 text-ink transition hover:border-lotus/50 hover:text-lotus"
            title={zenMode ? t.practice.exitZen : t.practice.zenMode}
          >
            {zenMode ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
          </button>
        </div>
      </div>

      {/* Smooth Progress Bar */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-soft/80">
        <motion.div
          animate={{ width: `${Math.round(metrics.progressRatio * 100)}%` }}
          transition={{ duration: 0.16, ease: 'easeOut' }}
          className="h-full rounded-full"
          style={{
            background: 'linear-gradient(90deg, var(--accent-sage) 0%, var(--accent-lotus) 100%)'
          }}
        />
      </div>

      {/* Per-Keystroke Stop-on-Error Typing Canvas */}
      <div
        onClick={() => {
          if (settings.inputMode === 'os-ime') {
            imeInputRef.current?.focus();
          }
        }}
        className={`glass-panel relative flex min-h-[150px] flex-1 flex-col justify-center overflow-hidden rounded-3xl px-7 py-5 ${
          settings.inputMode === 'os-ime' && imeFocused ? 'ring-2 ring-lotus/40' : ''
        }`}
      >
        {/* Hidden textarea strictly for OS IME mode */}
        {settings.inputMode === 'os-ime' && (
          <textarea
            ref={imeInputRef}
            onInput={handleImeInput}
            onFocus={() => setImeFocused(true)}
            onBlur={() => setImeFocused(false)}
            aria-label="Myanmar IME Input"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            className="absolute inset-0 z-10 h-full w-full cursor-text opacity-0"
          />
        )}

        <div className="soft-scroll max-h-full overflow-y-auto pr-1">
          <div
            className="myanmar-typing-text text-left"
            style={{
              fontFamily: typingFontFamily,
              fontSize: `${settings.typingFontSize}px`
            }}
          >
            {syllableStates.map((item) => {
              const { cluster, state } = item;

              if (cluster.isNewline) {
                return (
                  <React.Fragment key={cluster.index}>
                    <span
                      className={`mx-1 inline-block rounded px-1 text-[0.55em] align-middle ${
                        state === 'correct'
                          ? 'text-sage'
                          : state === 'error'
                            ? 'bg-rose-soft text-rose'
                            : state === 'active'
                              ? 'bg-lotus-soft text-lotus'
                              : 'text-muted/40'
                      }`}
                    >
                      ↵
                    </span>
                    <br />
                  </React.Fragment>
                );
              }

              if (cluster.isWhitespace) {
                return (
                  <span
                    key={cluster.index}
                    ref={state === 'active' || state === 'error' ? activeClusterRef : undefined}
                    className={`inline-block rounded-md px-[0.14em] transition-colors ${
                      state === 'error'
                        ? 'bg-rose-soft text-rose ring-2 ring-rose/60 underline decoration-rose/70 error-shake'
                        : state === 'active'
                          ? 'bg-lotus-soft ring-2 ring-lotus/45 caret-pulse'
                          : state === 'correct'
                            ? 'bg-sage-soft/50'
                            : ''
                    }`}
                  >
                    {'\u00A0'}
                  </span>
                );
              }

              // Partially typed or active cluster updates per keystroke (e.g. သ -> သည -> သည်)
              // while completed/pending clusters keep intact canonical HarfBuzz shaping.
              if (state === 'active' || state === 'error') {
                const isError = item.hasMismatch;
                return (
                  <span
                    key={isError ? `${cluster.index}-err-${session.mistakeKeystrokes}` : cluster.index}
                    ref={activeClusterRef}
                    className={`inline-flex items-baseline rounded-xl px-1 transition-all duration-100 ${
                      isError
                        ? 'bg-rose-soft ring-2 ring-rose/60 error-shake'
                        : 'bg-lotus-soft ring-2 ring-lotus/45 shadow-glow'
                    }`}
                  >
                    {item.typedDisplay && (
                      <span className="text-sage">{item.typedDisplay}</span>
                    )}
                    <span
                      className={
                        isError
                          ? 'text-rose underline decoration-rose/80 decoration-2 underline-offset-4'
                          : item.typedDisplay
                            ? 'text-lotus'
                            : 'text-ink'
                      }
                    >
                      {item.remainingDisplay}
                    </span>
                  </span>
                );
              }

              return (
                <span
                  key={cluster.index}
                  className={`inline-block transition-all duration-100 ${
                    state === 'correct' ? 'text-sage' : 'text-muted/75'
                  }`}
                >
                  {cluster.text}
                </span>
              );
            })}
          </div>
        </div>

        {/* Gentle subtle footer cue inside canvas */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted">
          {session.pendingErrorChar !== null && nextExpectedChar !== null ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-rose/40 bg-rose-soft px-2.5 py-0.5 font-bold text-rose">
              <span>{t.practice.wrongKeyHint}:</span>
              <span className="font-myanmar text-xs">
                {getCharMeta(session.pendingErrorChar).display}
              </span>
              <span className="opacity-70">·</span>
              <span>{t.practice.expectedKeyHint}:</span>
              <span className="font-myanmar text-xs">
                {getCharMeta(nextExpectedChar).display}
              </span>
            </span>
          ) : (
            <span>
              {settings.inputMode === 'os-ime'
                ? t.practice.osImeTip
                : t.practice.freeFlowTip}
            </span>
          )}
          {settings.inputMode === 'os-ime' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-lotus-soft px-2.5 py-0.5 font-bold text-lotus">
              <KeyboardIcon size={12} />
              {t.practice.osImeLabel}
            </span>
          )}
        </div>
      </div>

      {/* Active Syllable Logical Code-Point Breakdown Strip */}
      {settings.showBreakdownStrip && !zenMode && (
        <BreakdownStrip
          chips={breakdownChips}
          layoutId={settings.layoutId}
          language={settings.language}
          pendingVisualPrefix={pendingPrefix}
        />
      )}

      {/* Animated On-Screen Virtual Keyboard & Translucent Finger Guide */}
      {settings.showKeyboard && !zenMode && (
        <VirtualKeyboard
          layoutId={settings.layoutId}
          language={settings.language}
          nextHint={englishPassthrough ? null : nextHint}
          lastFlash={lastFlash}
          showFingerGuide={settings.showFingerGuide}
          englishPassthrough={englishPassthrough}
        />
      )}

      {/* Completion Results Sanctuary Modal */}
      <AnimatePresence>
        {session.status === 'completed' && (
          <ResultsModal
            title={sourceTitle}
            isLesson={practiceTarget.kind === 'lesson'}
            isCustom={practiceTarget.kind === 'custom'}
            metrics={metrics}
            stars={earnedStars}
            thresholds={lesson?.starThresholds}
            weakChars={weakChars}
            language={settings.language}
            hasNextLesson={Boolean(nextLessonDef)}
            onRetry={restartSession}
            onReturn={handleReturn}
            onDrillWeakKeys={handleDrillWeakKeys}
            onNextLesson={() => {
              if (nextLessonDef) {
                openPractice({
                  kind: 'lesson',
                  lessonId: nextLessonDef.id,
                  exerciseIndex: 0
                });
              }
            }}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
};
