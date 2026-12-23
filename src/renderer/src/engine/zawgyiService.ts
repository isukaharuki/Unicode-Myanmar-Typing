import rabbit from 'rabbit-node';
import { isMyanmarCodePoint } from './myanmarUnicode';

export type ZawgyiConfidence = 'none' | 'low' | 'medium' | 'high';

export interface ZawgyiDetectionResult {
  isLikelyZawgyi: boolean;
  probability: number;
  confidence: ZawgyiConfidence;
  hasMyanmarScript: boolean;
}

// Zawgyi-only / strong Zawgyi structural patterns:
// 1. Visual-order leading vowel E (ေ) at start or before consonant/medial
const ZG_LEADING_E = /(?:^|[\s\u104A\u104B.,!?;:()"'“”‘’])[\u1031\u103B\u103C\u107E-\u1084][\u1000-\u1021]/g;
// 2. Zawgyi Asat uses U+1039 (Virama) before space/punctuation/vowel/end instead of U+103A
const ZG_VIRAMA_AS_ASAT = /[\u1000-\u1021]\u1039(?:$|[\s\u104A\u104B.,!?;:()"'\u102B-\u1038])/g;
// 3. Zawgyi-specific glyph code points (legacy stacked consonants, alt medials, tall U/UU)
const ZG_EXCLUSIVE_POINTS = /[\u1033\u1034\u105A\u1060-\u108F\u1090-\u1097][\u1000-\u1021]?/g;
const ZG_RARE_POINTS = /[\u1033\u1034\u105A\u1060-\u107D\u107E-\u1085\u1086-\u1097]/g;
// 4. Zawgyi puts consonant + ေ after space? More importantly consonant + U+1039 + consonant is ambiguous;
//    U+1031 immediately before consonant with NO U+103A anywhere is classic Zawgyi.
const ZG_E_BEFORE_CONS = /\u1031[\u1000-\u1021][\u102B-\u1030\u1032-\u103A]/g;
// 5. Zawgyi encodes Kinzi with U+1064 or U+108B..U+108E and medial Ra with U+107E..U+1084
const ZG_MEDIAL_RA_RANGE = /[\u107E-\u1084]/g;
// 6. Zawgyi encodes ါ် (tall aa + asat) as U+105A or uses U+103A before U+1037/U+1038 in different ways
const ZG_ZERO_AS_WA = /\u1040[\u102B-\u1032\u103A-\u103E]/g;

// Strong Unicode-only structural patterns:
// 1. Standard Asat U+103A (rarely present in Zawgyi except U+103A used as tone/dot or modern hybrid)
const UNI_ASAT_CLUSTER = /[\u1000-\u1021]\u103A/g;
// 2. Consonant followed by medial (ျ ြ ွ ှ) then vowel/asat
const UNI_CONS_MEDIAL = /[\u1000-\u1021][\u103B-\u103E]+/g;
// 3. Consonant followed by dependent vowel E (ေ)
const UNI_CONS_E = /[\u1000-\u1021\u103B-\u103E]\u1031/g;
// 4. Canonical Kinzi (င + ် + ္)
const UNI_KINZI = /\u1004\u103A\u1039[\u1000-\u1021]/g;
// 5. Great Sa U+103F (ဿ)
const UNI_GREAT_SA = /\u103F/g;
// 6. Standard Virama stacking between consonants without trailing space
const UNI_STACK = /[\u1000-\u1021]\u1039[\u1000-\u1021]/g;

function countMatches(re: RegExp, input: string): number {
  const m = input.match(re);
  return m ? m.length : 0;
}

function containsMyanmarScript(text: string): boolean {
  for (const ch of text) {
    const cp = ch.codePointAt(0);
    if (cp !== undefined && isMyanmarCodePoint(cp)) return true;
  }
  return false;
}

/**
 * Pure TypeScript Zawgyi vs Myanmar Unicode structural detector.
 * Works identically in Electron renderer & Node/Vitest with zero native or build-time dependencies.
 */
export function detectZawgyi(text: string): ZawgyiDetectionResult {
  const trimmed = text.trim();
  if (!trimmed || !containsMyanmarScript(trimmed)) {
    return {
      isLikelyZawgyi: false,
      probability: 0,
      confidence: 'none',
      hasMyanmarScript: false
    };
  }

  let logOdds = -1.2; // Slight prior toward Unicode for modern texts

  // Zawgyi evidence (+)
  logOdds += countMatches(ZG_RARE_POINTS, trimmed) * 2.6;
  logOdds += countMatches(ZG_MEDIAL_RA_RANGE, trimmed) * 2.8;
  logOdds += countMatches(ZG_LEADING_E, trimmed) * 2.2;
  logOdds += countMatches(ZG_VIRAMA_AS_ASAT, trimmed) * 2.4;
  logOdds += countMatches(ZG_EXCLUSIVE_POINTS, trimmed) * 1.4;
  logOdds += countMatches(ZG_E_BEFORE_CONS, trimmed) * 0.9;
  logOdds += countMatches(ZG_ZERO_AS_WA, trimmed) * 1.5;

  // Unicode evidence (-)
  logOdds -= countMatches(UNI_ASAT_CLUSTER, trimmed) * 1.8;
  logOdds -= countMatches(UNI_CONS_MEDIAL, trimmed) * 1.2;
  logOdds -= countMatches(UNI_CONS_E, trimmed) * 1.8;
  logOdds -= countMatches(UNI_KINZI, trimmed) * 3.0;
  logOdds -= countMatches(UNI_GREAT_SA, trimmed) * 2.2;
  logOdds -= countMatches(UNI_STACK, trimmed) * 0.4;

  const rawProb = 1 / (1 + Math.exp(-logOdds));
  const probability = Math.round(rawProb * 1000) / 1000;

  let confidence: ZawgyiConfidence = 'none';
  if (probability >= 0.9) {
    confidence = 'high';
  } else if (probability >= 0.7) {
    confidence = 'medium';
  } else if (probability >= 0.45) {
    confidence = 'low';
  }

  return {
    isLikelyZawgyi: probability >= 0.7,
    probability,
    confidence,
    hasMyanmarScript: true
  };
}

/**
 * Converts legacy Zawgyi text to clean standard Myanmar Unicode using `rabbit-node`.
 */
export function convertZawgyiToUnicode(text: string): string {
  if (!text) return '';
  try {
    return rabbit.zg2uni(text);
  } catch {
    return text;
  }
}
