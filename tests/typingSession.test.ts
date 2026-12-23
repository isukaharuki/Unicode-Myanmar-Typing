import { describe, expect, it } from 'vitest';
import {
  applySessionBackspace,
  calculateStars,
  commitSessionOutput,
  computeActiveSyllableBreakdown,
  computeSessionMetrics,
  computeSyllableStates,
  createTypingSession
} from '@/engine/typingSession';

describe('typingSession (per-keystroke progress & stop-on-error)', () => {
  it('updates သည် progressively (သ -> သည + ◌် -> သည်) and holds red on mistypes until fixed', () => {
    let session = createTypingSession('သည်');
    expect(session.targetChars).toEqual(['သ', 'ည', '်']);
    expect(session.syllables.map((s) => s.text)).toEqual(['သ', 'ည်']);

    // Step 1: type သ
    const step1 = commitSessionOutput(session, 'သ', 1000);
    session = step1.nextState;
    expect(step1.hadError).toBe(false);
    let states = computeSyllableStates(session);
    expect(states[0].state).toBe('correct');
    expect(states[0].typedDisplay).toBe('သ');
    expect(states[1].state).toBe('active');
    expect(states[1].typedDisplay).toBe('');
    expect(states[1].remainingDisplay).toBe('ည်');

    // Step 2: type ည -> immediately updates to show ည typed and ◌် remaining
    const step2 = commitSessionOutput(session, 'ည', 1200);
    session = step2.nextState;
    expect(step2.hadError).toBe(false);
    states = computeSyllableStates(session);
    expect(states[1].state).toBe('active');
    expect(states[1].typedDisplay).toBe('ည');
    expect(states[1].remainingDisplay).toBe('\u25CC်');

    // Step 3: mistype က instead of ် -> shows red and stays stuck on ်
    const err1 = commitSessionOutput(session, 'က', 1400);
    session = err1.nextState;
    expect(err1.hadError).toBe(true);
    expect(session.typedChars).toEqual(['သ', 'ည']);
    expect(session.pendingErrorChar).toBe('က');
    states = computeSyllableStates(session);
    expect(states[1].state).toBe('error');
    expect(states[1].hasMismatch).toBe(true);
    expect(states[1].typedDisplay).toBe('ည');
    expect(states[1].remainingDisplay).toBe('\u25CC်');

    const breakdownErr = computeActiveSyllableBreakdown(session);
    expect(breakdownErr[0].status).toBe('matched');
    expect(breakdownErr[1].status).toBe('wrong');
    expect(breakdownErr[1].expectedChar).toBe('်');
    expect(breakdownErr[1].actualChar).toBe('က');
    expect(computeSessionMetrics(session, 1400).uncorrectedErrors).toBe(1);

    // Another wrong key keeps cursor stuck and updates displayed wrong char
    const err2 = commitSessionOutput(session, 'မ', 1500);
    session = err2.nextState;
    expect(session.typedChars).toEqual(['သ', 'ည']);
    expect(session.pendingErrorChar).toBe('မ');
    expect(session.mistakeKeystrokes).toBe(2);

    // First Backspace clears the red error without deleting ည
    session = applySessionBackspace(session);
    expect(session.pendingErrorChar).toBeNull();
    expect(session.typedChars).toEqual(['သ', 'ည']);

    // Second Backspace removes ည as before
    session = applySessionBackspace(session);
    expect(session.typedChars).toEqual(['သ']);
    states = computeSyllableStates(session);
    expect(states[1].typedDisplay).toBe('');
    expect(states[1].remainingDisplay).toBe('ည်');

    // Re-type ည and ် to finish သည် cleanly
    const finish = commitSessionOutput(session, 'ည်', 2000);
    session = finish.nextState;
    expect(finish.hadError).toBe(false);
    expect(finish.completed).toBe(true);
    states = computeSyllableStates(session);
    expect(states[0].state).toBe('correct');
    expect(states[1].state).toBe('correct');
    expect(states[1].typedDisplay).toBe('ည်');

    const metrics = computeSessionMetrics(session, 2000);
    expect(metrics.uncorrectedErrors).toBe(0);
    expect(metrics.backspaceCount).toBe(2);
    expect(metrics.accuracy).toBeLessThan(100);
  });

  it('clears pending error immediately when the correct key is typed without Backspace', () => {
    let session = createTypingSession('ကေ သ');
    const err = commitSessionOutput(session, 'ိ', 1000);
    session = err.nextState;
    expect(session.pendingErrorChar).toBe('ိ');
    expect(session.typedChars).toEqual([]);

    const ok = commitSessionOutput(session, 'ေ', 1200);
    session = ok.nextState;
    expect(ok.hadError).toBe(false);
    expect(session.pendingErrorChar).toBeNull();
    expect(session.typedChars).toEqual(['ေ']);

    // Stops mid-batch when a multi-char output hits a wrong char (e.g. windows-visual mode)
    const partial = commitSessionOutput(session, 'ကခ', 1400);
    session = partial.nextState;
    expect(partial.hadError).toBe(true);
    expect(session.typedChars).toEqual(['ေ', 'က']);
    expect(session.pendingErrorChar).toBe('ခ');
  });

  it('renders e-first typed prefixes in canonical Myanmar order (ကျေး -> ◌ေ -> ကေ -> ကျေ -> ကျေး)', () => {
    let session = createTypingSession('ကျေး');
    expect(session.targetChars).toEqual(['ေ', 'က', 'ျ', 'း']);

    session = commitSessionOutput(session, 'ေ', 1000).nextState;
    expect(computeSyllableStates(session)[0].typedDisplay).toBe('\u25CCေ');
    expect(computeSyllableStates(session)[0].remainingDisplay).toBe('ကျး');

    session = commitSessionOutput(session, 'က', 1100).nextState;
    expect(computeSyllableStates(session)[0].typedDisplay).toBe('ကေ');
    expect(computeSyllableStates(session)[0].remainingDisplay).toBe('\u25CCျ\u25CCး');

    session = commitSessionOutput(session, 'ျ', 1200).nextState;
    expect(computeSyllableStates(session)[0].typedDisplay).toBe('ကျေ');
    expect(computeSyllableStates(session)[0].remainingDisplay).toBe('\u25CCး');

    session = commitSessionOutput(session, 'း', 1300).nextState;
    expect(computeSyllableStates(session)[0].typedDisplay).toBe('ကျေး');
    expect(computeSyllableStates(session)[0].state).toBe('correct');
  });

  it('types ရောင် as ေ + ရာင် by default while preserving canonical Unicode cluster text', () => {
    let session = createTypingSession('ရောင်');
    expect(session.targetChars).toEqual(['ေ', 'ရ', 'ာ', 'င', '်']);
    expect(session.syllables[0].text).toBe('ရော');
    const res = commitSessionOutput(session, 'ေရာင်', 1500);
    expect(res.hadError).toBe(false);
    expect(res.completed).toBe(true);

    const logicalSession = createTypingSession('ရောင်', { kind: 'full' }, 'logical');
    expect(logicalSession.targetChars).toEqual(['ရ', 'ေ', 'ာ', 'င', '်']);
  });

  it('types ဖြင့် as ဖ+ြ+င+်+့ and သုံး as သ+ံ+ု+း with matching remaining marks', () => {
    let s1 = createTypingSession('ဖြင့်');
    expect(s1.targetChars).toEqual(['ဖ', 'ြ', 'င', '်', '့']);
    s1 = commitSessionOutput(s1, 'ဖြင', 1000).nextState;
    expect(computeSyllableStates(s1)[1].typedDisplay).toBe('င');
    expect(computeSyllableStates(s1)[1].remainingDisplay).toBe('\u25CC်\u25CC့');
    s1 = commitSessionOutput(s1, '်', 1100).nextState;
    expect(computeSyllableStates(s1)[1].typedDisplay).toBe('င်');
    expect(computeSyllableStates(s1)[1].remainingDisplay).toBe('\u25CC့');
    const done1 = commitSessionOutput(s1, '့', 1200);
    expect(done1.hadError).toBe(false);
    expect(done1.completed).toBe(true);
    expect(computeSyllableStates(done1.nextState)[1].typedDisplay).toBe('င့်');

    let s2 = createTypingSession('သုံး');
    expect(s2.targetChars).toEqual(['သ', 'ံ', 'ု', 'း']);
    s2 = commitSessionOutput(s2, 'သ', 1000).nextState;
    expect(computeSyllableStates(s2)[0].typedDisplay).toBe('သ');
    expect(computeSyllableStates(s2)[0].remainingDisplay).toBe('\u25CCံ\u25CCု\u25CCး');
    s2 = commitSessionOutput(s2, 'ံ', 1100).nextState;
    expect(computeSyllableStates(s2)[0].typedDisplay).toBe('သံ');
    expect(computeSyllableStates(s2)[0].remainingDisplay).toBe('\u25CCု\u25CCး');
    s2 = commitSessionOutput(s2, 'ု', 1200).nextState;
    expect(computeSyllableStates(s2)[0].typedDisplay).toBe('သုံ');
    expect(computeSyllableStates(s2)[0].remainingDisplay).toBe('\u25CCး');
    const done2 = commitSessionOutput(s2, 'း', 1300);
    expect(done2.hadError).toBe(false);
    expect(done2.completed).toBe(true);
    expect(computeSyllableStates(done2.nextState)[0].typedDisplay).toBe('သုံး');
  });

  it('truncates custom practice cleanly in syllable-count mode', () => {
    const session = createTypingSession('ကေ ခါ ငိ စု ဆေ', {
      kind: 'syllables',
      count: 3
    });
    expect(session.targetText).toBe('ကေ ခါ ငိ');
  });

  it('calculates stars according to level thresholds', () => {
    const thresholds = {
      one: { accuracy: 80, spm: 8 },
      two: { accuracy: 90, spm: 16 },
      three: { accuracy: 96, spm: 26 }
    };

    const base = {
      elapsedMs: 10000,
      remainingMs: null,
      progressRatio: 1,
      wpm: 20,
      cpm: 100,
      spm: 28,
      accuracy: 97,
      correctChars: 50,
      totalTypedChars: 50,
      totalKeystrokes: 50,
      mistakeKeystrokes: 1,
      uncorrectedErrors: 0,
      backspaceCount: 1,
      combo: 10,
      maxCombo: 20
    };

    expect(calculateStars(base, thresholds)).toBe(3);
    expect(calculateStars({ ...base, accuracy: 92, spm: 18 }, thresholds)).toBe(2);
    expect(calculateStars({ ...base, accuracy: 85, spm: 9 }, thresholds)).toBe(1);
    expect(calculateStars({ ...base, accuracy: 70, spm: 30 }, thresholds)).toBe(0);
  });
});
