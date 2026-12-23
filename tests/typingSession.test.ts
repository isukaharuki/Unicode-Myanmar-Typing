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

describe('typingSession (Free-flow contract)', () => {
  it('ALWAYS advances cursor on wrong keystrokes and marks syllable as error without breaking clusters', () => {
    // Default `e-first`: `ကေ သ` expects ['ေ', 'က', ' ', 'သ']
    let session = createTypingSession('ကေ သ');
    expect(session.targetChars).toEqual(['ေ', 'က', ' ', 'သ']);
    const step1 = commitSessionOutput(session, 'ေ', 1000);
    session = step1.nextState;
    expect(step1.hadError).toBe(false);

    // Deliberately mistype ိ instead of က
    const step2 = commitSessionOutput(session, 'ိ', 1200);
    session = step2.nextState;
    expect(step2.hadError).toBe(true);
    expect(session.typedChars).toEqual(['ေ', 'ိ']); // cursor advanced!

    const states = computeSyllableStates(session);
    expect(states[0].cluster.text).toBe('ကေ');
    expect(states[0].state).toBe('error');
    expect(states[1].cluster.text).toBe(' ');
    expect(states[1].state).toBe('active'); // cursor advanced cleanly onto space before 'သ'
    expect(states[2].state).toBe('pending');

    // Backspace fixes mistake
    session = applySessionBackspace(session);
    expect(session.typedChars).toEqual(['ေ']);
    const breakdown = computeActiveSyllableBreakdown(session);
    expect(breakdown[0].expectedChar).toBe('ေ');
    expect(breakdown[0].status).toBe('matched');
    expect(breakdown[1].expectedChar).toBe('က');
    expect(breakdown[1].status).toBe('cursor');

    // Type correct consonant & complete
    const step3 = commitSessionOutput(session, 'က သ', 2000);
    session = step3.nextState;
    expect(step3.completed).toBe(true);
    const metrics = computeSessionMetrics(session, 2000);
    expect(metrics.uncorrectedErrors).toBe(0);
    expect(metrics.backspaceCount).toBe(1);
    expect(metrics.accuracy).toBeLessThan(100); // historical mistake still reflected in accuracy
  });

  it('types ရောင် as ေ + ရာင် by default while preserving canonical Unicode cluster text', () => {
    let session = createTypingSession('ရောင်');
    expect(session.targetChars).toEqual(['ေ', 'ရ', 'ာ', 'င', '်']);
    expect(session.syllables[0].text).toBe('ရော'); // HarfBuzz shaping stays intact!
    const res = commitSessionOutput(session, 'ေရာင်', 1500);
    expect(res.hadError).toBe(false);
    expect(res.completed).toBe(true);

    // Strict logical order mode remains available for OS IME / Unicode-order learners
    const logicalSession = createTypingSession('ရောင်', { kind: 'full' }, 'logical');
    expect(logicalSession.targetChars).toEqual(['ရ', 'ေ', 'ာ', 'င', '်']);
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
