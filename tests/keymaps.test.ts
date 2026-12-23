import { describe, expect, it } from 'vitest';
import { LESSONS } from '@/data/curriculum';
import { findKeyForChar, getLayout } from '@/engine/keymaps';

describe('keymaps', () => {
  it('maps every single Myanmar consonant, vowel, medial, digit, and punctuation mark', () => {
    const required = [
      // All 34 consonants + ဿ
      ...'ကခဂဃငစဆဇဈဉညဋဌဍဎဏတထဒဓနပဖဗဘမယရလဝသဟဠအဿ',
      // Independent vowels & literary symbols
      ...'ဣဤဥဦဧဩဪ၌၍၎၏',
      // Medials, dependent vowels, tone marks, asat, virama
      ...'ျြွှါာိီုူေဲံ့း်္',
      // Myanmar digits & punctuation
      ...'၀၁၂၃၄၅၆၇၈၉၊။'
    ];

    for (const layoutId of ['pyidaungsu-my3', 'windows-visual', 'unicode-logical'] as const) {
      const missing = required.filter((ch) => !findKeyForChar(layoutId, ch));
      expect(missing, `Missing keys on ${layoutId}: ${missing.join(' ')}`).toEqual([]);
    }
  });

  it('uses opposite-hand Shift key for ergonomic touch typing', () => {
    const dHint = findKeyForChar('pyidaungsu-my3', 'ဒ'); // Shift + K (right hand)
    expect(dHint?.shift).toBe(true);
    expect(dHint?.shiftCode).toBe('ShiftLeft');

    const baHint = findKeyForChar('pyidaungsu-my3', 'ဗ'); // Shift + A (left hand)
    expect(baHint?.shift).toBe(true);
    expect(baHint?.shiftCode).toBe('ShiftRight');
  });

  it('has 47 printable keys per layout with unique codes', () => {
    const layout = getLayout('pyidaungsu-my3');
    expect(layout.keys.length).toBe(47);
    const codes = new Set(layout.keys.map((k) => k.code));
    expect(codes.size).toBe(47);
  });

  it('ensures 100% of characters across all 47 curriculum levels are reachable on pyidaungsu-my3', () => {
    expect(LESSONS.length).toBe(47);
    expect(new Set(LESSONS.map((l) => l.id)).size).toBe(47);
    expect(LESSONS.map((l) => l.order)).toEqual(Array.from({ length: 47 }, (_, i) => i + 1));

    const unreachable: string[] = [];
    for (const lesson of LESSONS) {
      for (const drill of lesson.exercises) {
        for (const ch of Array.from(drill)) {
          if (!findKeyForChar('pyidaungsu-my3', ch)) {
            unreachable.push(`${lesson.id}: "${ch}" (U+${ch.codePointAt(0)!.toString(16).toUpperCase()})`);
          }
        }
      }
    }
    expect(unreachable).toEqual([]);
  });
});
