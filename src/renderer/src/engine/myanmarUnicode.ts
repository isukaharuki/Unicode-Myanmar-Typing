/**
 * Myanmar Unicode helpers & syllable cluster segmenter.
 * Handles Myanmar block (U+1000..U+109F), Virama stacking (U+1039),
 * Kinzi (U+1004 U+103A U+1039), medials, dependent vowels, asat, tones,
 * digits, punctuation, and mixed Latin/whitespace text.
 */

export const MYANMAR_VIRAMA = '\u1039'; // ္
export const MYANMAR_ASAT = '\u103A'; // ်
export const MYANMAR_NGA = '\u1004'; // င
export const MYANMAR_VOWEL_U = '\u102F'; // ု
export const MYANMAR_E = '\u1031'; // ေ
export const MYANMAR_ANUSVARA = '\u1036'; // ံ
export const MYANMAR_AUKMYIT = '\u1037'; // ့
export const MYANMAR_MEDIAL_RA = '\u103C'; // ြ
export const MYANMAR_MEDIAL_YA = '\u103B'; // ျ
export const MYANMAR_MEDIAL_WA = '\u103D'; // ွ
export const MYANMAR_MEDIAL_HA = '\u103E'; // ှ
export const MYANMAR_KINZI = '\u1004\u103A\u1039'; // င်္

export function isMyanmarCodePoint(cp: number): boolean {
  return (
    (cp >= 0x1000 && cp <= 0x109f) ||
    (cp >= 0xa9e0 && cp <= 0xa9ff) ||
    (cp >= 0xaa60 && cp <= 0xaa7f)
  );
}

export function isMyanmarConsonant(ch: string): boolean {
  if (!ch) return false;
  const cp = ch.codePointAt(0)!;
  return (cp >= 0x1000 && cp <= 0x1021) || cp === 0x103f; // က..အ + ဿ
}

export function isIndependentVowel(ch: string): boolean {
  if (!ch) return false;
  const cp = ch.codePointAt(0)!;
  return cp >= 0x1023 && cp <= 0x102a; // ဣ ဤ ဥ ဦ ဧ ဨ ဩ ဪ
}

export function isMyanmarMedial(ch: string): boolean {
  if (!ch) return false;
  const cp = ch.codePointAt(0)!;
  return cp >= 0x103b && cp <= 0x103e; // ျ ြ ွ ှ
}

export function isMyanmarDependentVowel(ch: string): boolean {
  if (!ch) return false;
  const cp = ch.codePointAt(0)!;
  return (cp >= 0x102b && cp <= 0x1032) || cp === 0x1036; // ါ ာ ိ ီ ု ူ ေ ဲ ံ
}

export function isMyanmarToneOrAsat(ch: string): boolean {
  if (!ch) return false;
  const cp = ch.codePointAt(0)!;
  return cp === 0x1037 || cp === 0x1038 || cp === 0x103a; // ့ း ်
}

export function isMyanmarCombiningMark(ch: string): boolean {
  return (
    ch === MYANMAR_VIRAMA ||
    isMyanmarMedial(ch) ||
    isMyanmarDependentVowel(ch) ||
    isMyanmarToneOrAsat(ch)
  );
}

export function isMyanmarDigit(ch: string): boolean {
  if (!ch) return false;
  const cp = ch.codePointAt(0)!;
  return cp >= 0x1040 && cp <= 0x1049;
}

export function isMyanmarPunctuationOrSymbol(ch: string): boolean {
  if (!ch) return false;
  const cp = ch.codePointAt(0)!;
  return cp >= 0x104a && cp <= 0x104f; // ၊ ။ ၌ ၍ ၎ ၏
}

export interface SyllableCluster {
  index: number;
  text: string;
  start: number; // inclusive index in Array.from(text) code-point array
  end: number;   // exclusive index
  isWhitespace: boolean;
  isNewline: boolean;
  isMyanmar: boolean;
}

/**
 * Splits text into intact Myanmar syllable clusters (preserving HarfBuzz shaping),
 * while keeping spaces, newlines, punctuation, and ASCII characters as single tokens
 * so Free-flow typing highlights cleanly without detaching combining marks.
 */
export function segmentMyanmarSyllables(input: string): SyllableCluster[] {
  const chars = Array.from(input);
  const clusters: SyllableCluster[] = [];
  let i = 0;

  while (i < chars.length) {
    const start = i;
    const ch = chars[i];

    if (ch === '\n') {
      clusters.push({
        index: clusters.length,
        text: ch,
        start,
        end: start + 1,
        isWhitespace: true,
        isNewline: true,
        isMyanmar: false
      });
      i += 1;
      continue;
    }

    if (ch === ' ' || ch === '\t') {
      clusters.push({
        index: clusters.length,
        text: ch,
        start,
        end: start + 1,
        isWhitespace: true,
        isNewline: false,
        isMyanmar: false
      });
      i += 1;
      continue;
    }

    // Check Kinzi sequence at start of syllable: င + ် + ္ + base consonant...
    const hasKinzi =
      i + 3 < chars.length &&
      chars[i] === MYANMAR_NGA &&
      chars[i + 1] === MYANMAR_ASAT &&
      chars[i + 2] === MYANMAR_VIRAMA &&
      isMyanmarConsonant(chars[i + 3]);

    if (hasKinzi) {
      i += 4; // consume င်္ + base consonant
      while (i < chars.length) {
        if (chars[i] === MYANMAR_VIRAMA && i + 1 < chars.length && isMyanmarConsonant(chars[i + 1])) {
          i += 2;
        } else if (isMyanmarCombiningMark(chars[i])) {
          i += 1;
        } else {
          break;
        }
      }
      clusters.push({
        index: clusters.length,
        text: chars.slice(start, i).join(''),
        start,
        end: i,
        isWhitespace: false,
        isNewline: false,
        isMyanmar: true
      });
      continue;
    }

    // Consonant or Independent Vowel starts a Myanmar syllable cluster
    if (isMyanmarConsonant(ch) || isIndependentVowel(ch)) {
      i += 1;
      let sawAsat = false;
      while (i < chars.length) {
        const next = chars[i];
        // Stacked consonant via Virama (e.g. က္က, ဋ္ဌ, တ္တ)
        if (next === MYANMAR_VIRAMA && i + 1 < chars.length && isMyanmarConsonant(chars[i + 1])) {
          i += 2;
          sawAsat = false;
          continue;
        }
        // Asat-killed final consonant (e.g. က + ် in လက်, မြတ်) joins syllable if not followed by vowel/medial?
        // Wait: in Myanmar orthography, a killed consonant (like တ + ် in တ်) belongs to the previous syllable
        // ONLY when followed by nothing or another syllable; for typing breakdown clarity, grouping CV+marks
        // and keeping C+် as its own crisp syllable keeps breakdown strips short (3–5 chips max) and readable!
        if (isMyanmarCombiningMark(next)) {
          i += 1;
          if (next === MYANMAR_ASAT) sawAsat = true;
          if (sawAsat && next !== MYANMAR_VIRAMA && !isMyanmarToneOrAsat(next) && !isMyanmarDependentVowel(next)) {
            break;
          }
          continue;
        }
        break;
      }
      clusters.push({
        index: clusters.length,
        text: chars.slice(start, i).join(''),
        start,
        end: i,
        isWhitespace: false,
        isNewline: false,
        isMyanmar: true
      });
      continue;
    }

    // Standalone combining mark (e.g., Basic home-row drills like "ေ ိ ု ူ" or "ျ ြ")
    if (isMyanmarCombiningMark(ch)) {
      i += 1;
      clusters.push({
        index: clusters.length,
        text: ch,
        start,
        end: i,
        isWhitespace: false,
        isNewline: false,
        isMyanmar: true
      });
      continue;
    }

    const cp = ch.codePointAt(0)!;
    clusters.push({
      index: clusters.length,
      text: ch,
      start,
      end: i + 1,
      isWhitespace: false,
      isNewline: false,
      isMyanmar: isMyanmarCodePoint(cp)
    });
    i += 1;
  }

  return clusters;
}

/**
 * Normalizes line breaks, removes BOM/zero-width noise, and collapses excessive blank lines
 * without mutating valid Myanmar Unicode code points.
 */
export function normalizeTargetText(raw: string): string {
  return raw
    .replace(/^\uFEFF/, '')
    .replace(/\r\n?/g, '\n')
    .replace(/\u00A0/g, ' ')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/\u200B/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .split('\n')
    .map((line) => line.trim())
    .filter((line, idx, arr) => line.length > 0 || (idx > 0 && idx < arr.length - 1))
    .join('\n')
    .trim();
}

export function countMyanmarMetrics(text: string): {
  codePoints: number;
  syllables: number;
  words: number;
} {
  const normalized = normalizeTargetText(text);
  if (!normalized) return { codePoints: 0, syllables: 0, words: 0 };
  const chars = Array.from(normalized);
  const clusters = segmentMyanmarSyllables(normalized);
  const nonWsClusters = clusters.filter((c) => !c.isWhitespace);
  const words = normalized.split(/\s+/).filter(Boolean).length;
  return {
    codePoints: chars.length,
    syllables: nonWsClusters.length,
    words
  };
}

export interface CharMeta {
  nameEn: string;
  nameMy: string;
  display: string; // dotted circle prefix for standalone combining marks so HarfBuzz displays them clearly
  isCombining: boolean;
}

const CHAR_META_MAP: Record<string, { nameEn: string; nameMy: string }> = {
  'က': { nameEn: 'Ka', nameMy: 'ကကြီး' },
  'ခ': { nameEn: 'Kha', nameMy: 'ခခွေး' },
  'ဂ': { nameEn: 'Ga', nameMy: 'ဂငယ်' },
  'ဃ': { nameEn: 'Gha', nameMy: 'ဃကြီး' },
  'င': { nameEn: 'Nga', nameMy: 'င' },
  'စ': { nameEn: 'Ca', nameMy: 'စလုံး' },
  'ဆ': { nameEn: 'Cha', nameMy: 'ဆလိမ်' },
  'ဇ': { nameEn: 'Ja', nameMy: 'ဇကွဲ' },
  'ဈ': { nameEn: 'Jha', nameMy: 'ဈမျဉ်းဆွဲ' },
  'ဉ': { nameEn: 'Nnya', nameMy: 'ဉလေး' },
  'ည': { nameEn: 'Nya', nameMy: 'ညကြီး' },
  'ဋ': { nameEn: 'Tta', nameMy: 'ဋသန်လျင်းချိတ်' },
  'ဌ': { nameEn: 'Ttha', nameMy: 'ဌဝမ်းဘဲ' },
  'ဍ': { nameEn: 'Dda', nameMy: 'ဍရင်ကောက်' },
  'ဎ': { nameEn: 'Ddha', nameMy: 'ဎရေမှုတ်' },
  'ဏ': { nameEn: 'Nna', nameMy: 'ဏကြီး' },
  'တ': { nameEn: 'Ta', nameMy: 'တဝမ်းပူ' },
  'ထ': { nameEn: 'Tha', nameMy: 'ထဆင်ထူး' },
  'ဒ': { nameEn: 'Da', nameMy: 'ဒထွေး' },
  'ဓ': { nameEn: 'Dha', nameMy: 'ဓအောက်ခြိုက်' },
  'န': { nameEn: 'Na', nameMy: 'နငယ်' },
  'ပ': { nameEn: 'Pa', nameMy: 'ပစောက်' },
  'ဖ': { nameEn: 'Pha', nameMy: 'ဖဦးထုပ်' },
  'ဗ': { nameEn: 'Ba', nameMy: 'ဗထက်ခြိုက်' },
  'ဘ': { nameEn: 'Bha', nameMy: 'ဘကုန်း' },
  'မ': { nameEn: 'Ma', nameMy: 'မ' },
  'ယ': { nameEn: 'Ya', nameMy: 'ယပက်လက်' },
  'ရ': { nameEn: 'Ra', nameMy: 'ရကောက်' },
  'လ': { nameEn: 'La', nameMy: 'လ' },
  'ဝ': { nameEn: 'Wa', nameMy: 'ဝ' },
  'သ': { nameEn: 'Sa/Tha', nameMy: 'သ' },
  'ဟ': { nameEn: 'Ha', nameMy: 'ဟ' },
  'ဠ': { nameEn: 'Lla', nameMy: 'ဠကြီး' },
  'အ': { nameEn: 'A', nameMy: 'အ' },
  'ဿ': { nameEn: 'Great Sa', nameMy: 'သကြီး' },
  'ဣ': { nameEn: 'Indep. I', nameMy: 'ဣ' },
  'ဤ': { nameEn: 'Indep. II', nameMy: 'ဤ' },
  'ဥ': { nameEn: 'Indep. U', nameMy: 'ဥ' },
  'ဦ': { nameEn: 'Indep. UU', nameMy: 'ဦ' },
  'ဧ': { nameEn: 'Indep. E', nameMy: 'ဧ' },
  'ဩ': { nameEn: 'Indep. O', nameMy: 'ဩ' },
  'ဪ': { nameEn: 'Indep. AU', nameMy: 'ဪ' },
  'ါ': { nameEn: 'Tall Aa', nameMy: 'မောက်ချ' },
  'ာ': { nameEn: 'Aa', nameMy: 'ဝိုက်ချ' },
  'ိ': { nameEn: 'Vowel I', nameMy: 'လုံးကြီးတင်' },
  'ီ': { nameEn: 'Vowel II', nameMy: 'လုံးကြီးတင်ဆန်ခတ်' },
  'ု': { nameEn: 'Vowel U', nameMy: 'တစ်ချောင်းငင်' },
  'ူ': { nameEn: 'Vowel UU', nameMy: 'နှစ်ချောင်းငင်' },
  'ေ': { nameEn: 'Vowel E', nameMy: 'သဝေထိုး' },
  'ဲ': { nameEn: 'Vowel Ai', nameMy: 'နောက်ပစ်' },
  'ံ': { nameEn: 'Anusvara', nameMy: 'သေးသေးတင်' },
  '့': { nameEn: 'Aukmyit', nameMy: 'အောက်မြစ်' },
  'း': { nameEn: 'Visarga', nameMy: 'ဝစ္စပေါက်' },
  '္': { nameEn: 'Virama (Stack)', nameMy: 'ပါဠ်ဆင့်' },
  '်': { nameEn: 'Asat', nameMy: 'အသတ်' },
  'ျ': { nameEn: 'Ya-pint', nameMy: 'ယပင့်' },
  'ြ': { nameEn: 'Ya-yit', nameMy: 'ရရစ်' },
  'ွ': { nameEn: 'Wa-swe', nameMy: 'ဝဆွဲ' },
  'ှ': { nameEn: 'Ha-htoe', nameMy: 'ဟထိုး' },
  '၊': { nameEn: 'Comma (MY)', nameMy: 'ပုဒ်ကလေး' },
  '။': { nameEn: 'Period (MY)', nameMy: 'ပုဒ်မ' },
  '၌': { nameEn: 'Locative', nameMy: '၌' },
  '၍': { nameEn: 'Alternation', nameMy: '၍' },
  '၎': { nameEn: 'Aforementioned', nameMy: '၎' },
  '၏': { nameEn: 'Genitive', nameMy: '၏' },
  ' ': { nameEn: 'Space', nameMy: 'ခြား' },
  '\n': { nameEn: 'Enter', nameMy: 'လိုင်းဆင်း' }
};

export type TypingOrderMode = 'e-first' | 'visual' | 'logical';

/**
 * Converts a single canonical Myanmar Unicode syllable cluster's code points
 * into the user's expected physical typing order while keeping rendered Unicode intact.
 *
 * - `'e-first'` (default): matches everyday Myanmar typing — `ေ` is typed BEFORE
 *   the consonant (e.g. `ရောင်` -> `ေ ရ ာ င ်`, `ကျေး` -> `ေ က ျ း`, `ပြော` -> `ေ ပ ြ ာ`,
 *   `သင်္ဘော` -> `င ် ္ ေ ဘ ာ`), `်` before `့` (`ဖြင့်` -> `ဖ ြ င ် ့`), and
 *   `ံ` before `ု` (`သုံး` -> `သ ံ ု း`).
 * - `'visual'`: moves both `ေ` and `ြ` before the consonant (`ကြေ` -> `ေ ြ က`), plus
 *   `်` before `့` and `ံ` before `ု`.
 * - `'logical'`: keeps consonants before `ေ`/medials and `ု` before `ံ`, while still
 *   expecting `်` before `့` (`င့်` -> `င ် ့`, `န့်` -> `န ် ့`, `ခ့်` -> `ခ ် ့`, `လ့်` -> `လ ် ့`).
 */
export function reorderClusterForTypingOrder(
  clusterChars: string[],
  orderMode: TypingOrderMode
): string[] {
  if (clusterChars.length <= 1) {
    return clusterChars;
  }

  // Always expect `်` before `့` (`consonant -> ် -> ့`) across all modes, including logical / OS IME.
  if (orderMode === 'logical') {
    const next = [...clusterChars];
    let changed = false;
    for (let i = 0; i < next.length - 1; i += 1) {
      if (next[i] === MYANMAR_AUKMYIT && next[i + 1] === MYANMAR_ASAT) {
        next[i] = MYANMAR_ASAT;
        next[i + 1] = MYANMAR_AUKMYIT;
        changed = true;
      }
    }
    return changed ? next : clusterChars;
  }

  // Separate optional leading Kinzi (င + ် + ္) so `ေ` lands right before the base consonant.
  let kinziPrefix: string[] = [];
  let body = clusterChars;
  if (
    clusterChars.length >= 4 &&
    clusterChars[0] === MYANMAR_NGA &&
    clusterChars[1] === MYANMAR_ASAT &&
    clusterChars[2] === MYANMAR_VIRAMA &&
    isMyanmarConsonant(clusterChars[3])
  ) {
    kinziPrefix = clusterChars.slice(0, 3);
    body = clusterChars.slice(3);
  }

  // Only reorder when the cluster starts with a real consonant.
  if (body.length <= 1 || !isMyanmarConsonant(body[0])) {
    return clusterChars;
  }

  const leadingE: string[] = [];
  const leadingRa: string[] = [];
  const rest: string[] = [];

  for (const ch of body) {
    if (ch === MYANMAR_E && leadingE.length === 0) {
      leadingE.push(ch);
    } else if (orderMode === 'visual' && ch === MYANMAR_MEDIAL_RA && leadingRa.length === 0) {
      leadingRa.push(ch);
    } else {
      rest.push(ch);
    }
  }

  // Everyday Myanmar combining-mark typing order:
  // - `့` + `်` (U+1037 U+103A) -> `်` + `့` (e.g. `င့်` -> `င ် ့`, `န့်` -> `န ် ့`)
  // - `ု` + `ံ` (U+102F U+1036) -> `ံ` + `ု` (e.g. `သုံး` -> `သ ံ ု း`, `ပုံ` -> `ပ ံ ု`)
  const reorderedRest = [...rest];
  let changed = leadingE.length > 0 || leadingRa.length > 0;
  for (let i = 0; i < reorderedRest.length - 1; i += 1) {
    const a = reorderedRest[i];
    const b = reorderedRest[i + 1];
    if (
      (a === MYANMAR_AUKMYIT && b === MYANMAR_ASAT) ||
      (a === MYANMAR_VOWEL_U && b === MYANMAR_ANUSVARA)
    ) {
      reorderedRest[i] = b;
      reorderedRest[i + 1] = a;
      changed = true;
    }
  }

  if (!changed) {
    return clusterChars;
  }

  return [...kinziPrefix, ...leadingE, ...leadingRa, ...reorderedRest];
}

export function getCharMeta(ch: string): CharMeta {
  const isCombining = isMyanmarCombiningMark(ch);
  const entry = CHAR_META_MAP[ch];
  const display =
    ch === ' '
      ? '␣'
      : ch === '\n'
        ? '↵'
        : isCombining
          ? `\u25CC${ch}`
          : ch;

  if (entry) {
    return {
      nameEn: entry.nameEn,
      nameMy: entry.nameMy,
      display,
      isCombining
    };
  }

  if (isMyanmarDigit(ch)) {
    const val = ch.codePointAt(0)! - 0x1040;
    return {
      nameEn: `MY ${val}`,
      nameMy: `ဂဏန်း ${ch}`,
      display,
      isCombining: false
    };
  }

  return {
    nameEn: ch,
    nameMy: ch,
    display,
    isCombining
  };
}
