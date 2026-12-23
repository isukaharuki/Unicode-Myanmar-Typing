import { describe, expect, it } from 'vitest';
import {
  countMyanmarMetrics,
  getCharMeta,
  normalizeTargetText,
  reorderClusterForTypingOrder,
  segmentMyanmarSyllables
} from '@/engine/myanmarUnicode';

describe('myanmarUnicode', () => {
  it('segments plain Myanmar words and preserves syllable clusters', () => {
    const clusters = segmentMyanmarSyllables('မေတ္တာ သစ္စာ');
    const texts = clusters.map((c) => c.text);
    expect(texts).toEqual(['မေ', 'တ္တာ', ' ', 'သ', 'စ္စာ']);
  });

  it('keeps Kinzi attached to its following base consonant', () => {
    const clusters = segmentMyanmarSyllables('မင်္ဂလာ');
    expect(clusters.map((c) => c.text)).toEqual(['မ', 'င်္ဂ', 'လာ']);
  });

  it('keeps stacked Pali conjuncts intact (ဋ္ဌ, က္က, ဒ္ဓ)', () => {
    const clusters = segmentMyanmarSyllables('ဥက္ကဋ္ဌ ဗုဒ္ဓ');
    expect(clusters.map((c) => c.text)).toEqual(['ဥ', 'က္က', 'ဋ္ဌ', ' ', 'ဗု', 'ဒ္ဓ']);
  });

  it('handles standalone combining marks for basic home-row drills', () => {
    const clusters = segmentMyanmarSyllables('ေ ျ ိ ်');
    expect(clusters.filter((c) => !c.isWhitespace).map((c) => c.text)).toEqual([
      'ေ',
      'ျ',
      'ိ',
      '်'
    ]);
  });

  it('handles newlines and mixed ASCII text cleanly', () => {
    const clusters = segmentMyanmarSyllables('မင်္ဂလာ\n2026!');
    expect(clusters.some((c) => c.isNewline)).toBe(true);
    expect(clusters.map((c) => c.text).join('')).toBe('မင်္ဂလာ\n2026!');
  });

  it('normalizes CRLF, BOM, and zero-width spaces safely', () => {
    const cleaned = normalizeTargetText('\uFEFFမင်္ဂလာ\u200B\r\n\r\n\r\nပါ။  ');
    expect(cleaned).toBe('မင်္ဂလာ\n\nပါ။');
  });

  it('adds dotted circle display prefix for standalone combining marks', () => {
    const meta = getCharMeta('ေ');
    expect(meta.isCombining).toBe(true);
    expect(meta.display).toBe('\u25CCေ');
    expect(meta.nameEn).toBe('Vowel E');
  });

  it('counts code points, syllables, and words accurately', () => {
    const metrics = countMyanmarMetrics('မင်္ဂလာပါ ၂၀၂၆');
    expect(metrics.words).toBe(2);
    expect(metrics.syllables).toBeGreaterThanOrEqual(7);
    expect(metrics.codePoints).toBe(Array.from('မင်္ဂလာပါ ၂၀၂၆').length);
  });

  it('reorders ေ first for everyday Myanmar typing (ရောင်, ကျေး, ပြော, သင်္ဘော)', () => {
    expect(reorderClusterForTypingOrder(Array.from('ရော'), 'e-first')).toEqual(['ေ', 'ရ', 'ာ']);
    expect(reorderClusterForTypingOrder(Array.from('ကျေး'), 'e-first')).toEqual(['ေ', 'က', 'ျ', 'း']);
    expect(reorderClusterForTypingOrder(Array.from('ပြော'), 'e-first')).toEqual(['ေ', 'ပ', 'ြ', 'ာ']);
    expect(reorderClusterForTypingOrder(Array.from('င်္ဘော'), 'e-first')).toEqual([
      'င',
      '်',
      '္',
      'ေ',
      'ဘ',
      'ာ'
    ]);
    // Visual mode moves both ေ and ြ before the consonant
    expect(reorderClusterForTypingOrder(Array.from('ကြေ'), 'visual')).toEqual(['ေ', 'ြ', 'က']);
    // Logical mode preserves raw storage order
    expect(reorderClusterForTypingOrder(Array.from('ရော'), 'logical')).toEqual(['ရ', 'ေ', 'ာ']);
  });

  it('reorders ့် as ်+့ and ုံ as ံ+ု for everyday Myanmar typing (ဖြင့်, သုံး)', () => {
    expect(reorderClusterForTypingOrder(Array.from('င့်'), 'e-first')).toEqual(['င', '်', '့']);
    expect(reorderClusterForTypingOrder(Array.from('န့်'), 'e-first')).toEqual(['န', '်', '့']);
    expect(reorderClusterForTypingOrder(Array.from('သုံး'), 'e-first')).toEqual(['သ', 'ံ', 'ု', 'း']);
    expect(reorderClusterForTypingOrder(Array.from('ပုံ'), 'e-first')).toEqual(['ပ', 'ံ', 'ု']);
    expect(reorderClusterForTypingOrder(Array.from('ပြုံး'), 'visual')).toEqual([
      'ြ',
      'ပ',
      'ံ',
      'ု',
      'း'
    ]);
    // Logical / OS IME mode still expects ် before ့ (consonant -> ် -> ့), while preserving ု+ံ
    expect(reorderClusterForTypingOrder(Array.from('င့်'), 'logical')).toEqual(['င', '်', '့']);
    expect(reorderClusterForTypingOrder(Array.from('န့်'), 'logical')).toEqual(['န', '်', '့']);
    expect(reorderClusterForTypingOrder(Array.from('ခ့်'), 'logical')).toEqual(['ခ', '်', '့']);
    expect(reorderClusterForTypingOrder(Array.from('လ့်'), 'logical')).toEqual(['လ', '်', '့']);
    expect(reorderClusterForTypingOrder(Array.from('စ်'), 'logical')).toEqual(['စ', '်']);
    expect(reorderClusterForTypingOrder(Array.from('သုံး'), 'logical')).toEqual(['သ', 'ု', 'ံ', 'း']);
  });
});
