import type { LayoutId } from '@shared/types';
import type { TypingOrderMode } from './myanmarUnicode';

export type FingerId =
  | 'left-pinky'
  | 'left-ring'
  | 'left-middle'
  | 'left-index'
  | 'thumb'
  | 'right-index'
  | 'right-middle'
  | 'right-ring'
  | 'right-pinky';

export type HandSide = 'left' | 'right' | 'both';

export interface KeyBinding {
  code: string;        // Physical KeyboardEvent.code
  label: string;       // US QWERTY unshifted legend
  shiftLabel: string;  // US QWERTY shifted legend
  row: 0 | 1 | 2 | 3;  // 0: numbers, 1: QWERTY, 2: ASDF, 3: ZXCV
  finger: FingerId;
  hand: 'left' | 'right';
  unshifted: string;
  shifted: string;
}

export interface KeyboardLayout {
  id: LayoutId;
  nameEn: string;
  nameMy: string;
  orderMode: TypingOrderMode;
  descriptionEn: string;
  descriptionMy: string;
  keys: KeyBinding[];
}

export interface KeyLookupResult {
  code: string;
  label: string;
  shift: boolean;
  shiftCode: 'ShiftLeft' | 'ShiftRight' | null;
  finger: FingerId;
  hand: 'left' | 'right';
  output: string;
}

/**
 * Standard 47 printable US ANSI key layout derived from Myanmar3 / Pyidaungsu
 * (`sil_myanmar_my3` / `KBDMYAN.DLL` lineage).
 *
 * Key properties verified:
 * - Covers ALL 34 consonants (က–အ), ဿ, independent vowels (ဣ ဤ ဥ ဦ ဧ ဩ ဪ),
 *   signs (၌ ၍ ၎ ၏), all 4 medials (ျ ြ ွ ှ), all dependent vowels (ါ ာ ိ ီ ု ူ ေ ဲ ံ),
 *   tones & controls (့ း ် ္), Myanmar digits (၀–၉), and punctuation (၊ ။).
 * - `f` outputs Asat (် U+103A); `Shift+F` outputs Virama (္ U+1039) for stacking.
 * - `0` outputs Myanmar Zero (၀ U+1040); `Shift+W` outputs Consonant Wa (ဝ U+101D).
 */
const BASE_KEYS: KeyBinding[] = [
  // Row 0 — Numbers & symbols
  { code: 'Backquote', label: '`', shiftLabel: '~', row: 0, finger: 'left-pinky', hand: 'left', unshifted: '`', shifted: '~' },
  { code: 'Digit1', label: '1', shiftLabel: '!', row: 0, finger: 'left-pinky', hand: 'left', unshifted: '၁', shifted: 'ဍ' },
  { code: 'Digit2', label: '2', shiftLabel: '@', row: 0, finger: 'left-ring', hand: 'left', unshifted: '၂', shifted: 'ဎ' },
  { code: 'Digit3', label: '3', shiftLabel: '#', row: 0, finger: 'left-middle', hand: 'left', unshifted: '၃', shifted: 'ဋ' },
  { code: 'Digit4', label: '4', shiftLabel: '$', row: 0, finger: 'left-index', hand: 'left', unshifted: '၄', shifted: '$' },
  { code: 'Digit5', label: '5', shiftLabel: '%', row: 0, finger: 'left-index', hand: 'left', unshifted: '၅', shifted: '%' },
  { code: 'Digit6', label: '6', shiftLabel: '^', row: 0, finger: 'right-index', hand: 'right', unshifted: '၆', shifted: '/' },
  { code: 'Digit7', label: '7', shiftLabel: '&', row: 0, finger: 'right-index', hand: 'right', unshifted: '၇', shifted: 'ရ' },
  { code: 'Digit8', label: '8', shiftLabel: '*', row: 0, finger: 'right-middle', hand: 'right', unshifted: '၈', shifted: '*' },
  { code: 'Digit9', label: '9', shiftLabel: '(', row: 0, finger: 'right-ring', hand: 'right', unshifted: '၉', shifted: '(' },
  { code: 'Digit0', label: '0', shiftLabel: ')', row: 0, finger: 'right-pinky', hand: 'right', unshifted: '၀', shifted: ')' },
  { code: 'Minus', label: '-', shiftLabel: '_', row: 0, finger: 'right-pinky', hand: 'right', unshifted: '-', shifted: '_' },
  { code: 'Equal', label: '=', shiftLabel: '+', row: 0, finger: 'right-pinky', hand: 'right', unshifted: '=', shifted: '+' },

  // Row 1 — QWERTY
  { code: 'KeyQ', label: 'Q', shiftLabel: 'Q', row: 1, finger: 'left-pinky', hand: 'left', unshifted: 'ဆ', shifted: 'ဈ' },
  { code: 'KeyW', label: 'W', shiftLabel: 'W', row: 1, finger: 'left-ring', hand: 'left', unshifted: 'တ', shifted: 'ဝ' },
  { code: 'KeyE', label: 'E', shiftLabel: 'E', row: 1, finger: 'left-middle', hand: 'left', unshifted: 'န', shifted: 'ဣ' },
  { code: 'KeyR', label: 'R', shiftLabel: 'R', row: 1, finger: 'left-index', hand: 'left', unshifted: 'မ', shifted: '၎' },
  { code: 'KeyT', label: 'T', shiftLabel: 'T', row: 1, finger: 'left-index', hand: 'left', unshifted: 'အ', shifted: 'ဤ' },
  { code: 'KeyY', label: 'Y', shiftLabel: 'Y', row: 1, finger: 'right-index', hand: 'right', unshifted: 'ပ', shifted: '၌' },
  { code: 'KeyU', label: 'U', shiftLabel: 'U', row: 1, finger: 'right-index', hand: 'right', unshifted: 'က', shifted: 'ဥ' },
  { code: 'KeyI', label: 'I', shiftLabel: 'I', row: 1, finger: 'right-middle', hand: 'right', unshifted: 'င', shifted: '၍' },
  { code: 'KeyO', label: 'O', shiftLabel: 'O', row: 1, finger: 'right-ring', hand: 'right', unshifted: 'သ', shifted: 'ဿ' },
  { code: 'KeyP', label: 'P', shiftLabel: 'P', row: 1, finger: 'right-pinky', hand: 'right', unshifted: 'စ', shifted: 'ဏ' },
  { code: 'BracketLeft', label: '[', shiftLabel: '{', row: 1, finger: 'right-pinky', hand: 'right', unshifted: 'ဟ', shifted: 'ဧ' },
  { code: 'BracketRight', label: ']', shiftLabel: '}', row: 1, finger: 'right-pinky', hand: 'right', unshifted: 'ဩ', shifted: 'ဪ' },
  { code: 'Backslash', label: '\\', shiftLabel: '|', row: 1, finger: 'right-pinky', hand: 'right', unshifted: '၏', shifted: '၊' },

  // Row 2 — Home Row (ASDF)
  { code: 'KeyA', label: 'A', shiftLabel: 'A', row: 2, finger: 'left-pinky', hand: 'left', unshifted: 'ေ', shifted: 'ဗ' },
  { code: 'KeyS', label: 'S', shiftLabel: 'S', row: 2, finger: 'left-ring', hand: 'left', unshifted: 'ျ', shifted: 'ှ' },
  { code: 'KeyD', label: 'D', shiftLabel: 'D', row: 2, finger: 'left-middle', hand: 'left', unshifted: 'ိ', shifted: 'ီ' },
  { code: 'KeyF', label: 'F', shiftLabel: 'F', row: 2, finger: 'left-index', hand: 'left', unshifted: '်', shifted: '္' },
  { code: 'KeyG', label: 'G', shiftLabel: 'G', row: 2, finger: 'left-index', hand: 'left', unshifted: 'ါ', shifted: 'ွ' },
  { code: 'KeyH', label: 'H', shiftLabel: 'H', row: 2, finger: 'right-index', hand: 'right', unshifted: '့', shifted: 'ံ' },
  { code: 'KeyJ', label: 'J', shiftLabel: 'J', row: 2, finger: 'right-index', hand: 'right', unshifted: 'ြ', shifted: 'ဲ' },
  { code: 'KeyK', label: 'K', shiftLabel: 'K', row: 2, finger: 'right-middle', hand: 'right', unshifted: 'ု', shifted: 'ဒ' },
  { code: 'KeyL', label: 'L', shiftLabel: 'L', row: 2, finger: 'right-ring', hand: 'right', unshifted: 'ူ', shifted: 'ဓ' },
  { code: 'Semicolon', label: ';', shiftLabel: ':', row: 2, finger: 'right-pinky', hand: 'right', unshifted: 'း', shifted: 'ဂ' },
  { code: 'Quote', label: "'", shiftLabel: '"', row: 2, finger: 'right-pinky', hand: 'right', unshifted: "'", shifted: '"' },

  // Row 3 — Bottom Row (ZXCV)
  { code: 'KeyZ', label: 'Z', shiftLabel: 'Z', row: 3, finger: 'left-pinky', hand: 'left', unshifted: 'ဖ', shifted: 'ဇ' },
  { code: 'KeyX', label: 'X', shiftLabel: 'X', row: 3, finger: 'left-ring', hand: 'left', unshifted: 'ထ', shifted: 'ဌ' },
  { code: 'KeyC', label: 'C', shiftLabel: 'C', row: 3, finger: 'left-middle', hand: 'left', unshifted: 'ခ', shifted: 'ဃ' },
  { code: 'KeyV', label: 'V', shiftLabel: 'V', row: 3, finger: 'left-index', hand: 'left', unshifted: 'လ', shifted: 'ဠ' },
  { code: 'KeyB', label: 'B', shiftLabel: 'B', row: 3, finger: 'left-index', hand: 'left', unshifted: 'ဘ', shifted: 'ယ' },
  { code: 'KeyN', label: 'N', shiftLabel: 'N', row: 3, finger: 'right-index', hand: 'right', unshifted: 'ည', shifted: 'ဉ' },
  { code: 'KeyM', label: 'M', shiftLabel: 'M', row: 3, finger: 'right-index', hand: 'right', unshifted: 'ာ', shifted: 'ဦ' },
  { code: 'Comma', label: ',', shiftLabel: '<', row: 3, finger: 'right-middle', hand: 'right', unshifted: ',', shifted: '၊' },
  { code: 'Period', label: '.', shiftLabel: '>', row: 3, finger: 'right-ring', hand: 'right', unshifted: '.', shifted: '။' },
  { code: 'Slash', label: '/', shiftLabel: '?', row: 3, finger: 'right-pinky', hand: 'right', unshifted: '။', shifted: '?' }
];

export const KEYBOARD_LAYOUTS: Record<LayoutId, KeyboardLayout> = {
  'pyidaungsu-my3': {
    id: 'pyidaungsu-my3',
    nameEn: 'Pyidaungsu / Myanmar3 (ေ-First)',
    nameMy: 'ပြည်ထောင်စု / Myanmar3 (ေ အရင်ရိုက်)',
    orderMode: 'e-first',
    descriptionEn:
      'Everyday Myanmar typing order: type ေ (A) before the consonant (ရောင် → ေ+ရာင်), ် before ့ (ဖြင့် → ဖ+ြ+င+်+့), and ံ before ု (သုံး → သ+ံ+ု+း).',
    descriptionMy:
      'မြန်မာလူမျိုးများ အသုံးများသောအစဉ် — ေ (A) ကို ဗျည်းရှေ့ (ရောင် → ေ+ရာင်)၊ ် ကို ့ ရှေ့ (ဖြင့် → ဖ+ြ+င+်+့) နှင့် ံ ကို ု ရှေ့ (သုံး → သ+ံ+ု+း) ရိုက်ပါ။',
    keys: BASE_KEYS
  },
  'windows-visual': {
    id: 'windows-visual',
    nameEn: 'Windows Visual Order (ေ & ြ First)',
    nameMy: 'Windows မြင်ကွင်းအစဉ် (ေ နှင့် ြ အရင်)',
    orderMode: 'visual',
    descriptionEn:
      'Type both ေ (A) and ြ (J) before the consonant in visual order (e.g. ကြေ → ေ + ြ + က).',
    descriptionMy:
      'သဝေထိုး (A) နှင့် ရရစ် (J) နှစ်ခုလုံးကို ဗျည်းရှေ့မှ အရင်ရိုက်ပါ (ဥပမာ ကြေ → ေ + ြ + က)။',
    keys: BASE_KEYS
  },
  'unicode-logical': {
    id: 'unicode-logical',
    nameEn: 'Strict Unicode Logical Order',
    nameMy: 'ယူနီကုဒ် သိမ်းဆည်းအစဉ် (Consonant First)',
    orderMode: 'logical',
    descriptionEn:
      'Type consonants first before ေ and medials (ရောင် → ရ+ေ+ာ+င+်), while still typing ် before ့ (င့် → င+်+့, န့် → န+်+့).',
    descriptionMy:
      'ဗျည်းကို အရင်ဆုံးရိုက်နှိပ်ရသည် (ရောင် → ရ+ေ+ာ+င+်)။ သို့သော် ့် တွင် ် ကို ့ ရှေ့မှ ရိုက်ပါ (င့် → င+်+့၊ န့် → န+်+့)။',
    keys: BASE_KEYS
  }
};

// Precomputed lookup indices per layout
const codeIndexByLayout = new Map<LayoutId, Map<string, KeyBinding>>();
const charIndexByLayout = new Map<LayoutId, Map<string, KeyLookupResult>>();

function buildIndices(layout: KeyboardLayout): void {
  const codeMap = new Map<string, KeyBinding>();
  const charMap = new Map<string, KeyLookupResult>();

  for (const binding of layout.keys) {
    codeMap.set(binding.code, binding);

    if (binding.unshifted && !charMap.has(binding.unshifted)) {
      charMap.set(binding.unshifted, {
        code: binding.code,
        label: binding.label,
        shift: false,
        shiftCode: null,
        finger: binding.finger,
        hand: binding.hand,
        output: binding.unshifted
      });
    }
    if (binding.shifted && !charMap.has(binding.shifted)) {
      charMap.set(binding.shifted, {
        code: binding.code,
        label: binding.label,
        shift: true,
        // Proper touch-typing ergonomic opposite-hand Shift recommendation
        shiftCode: binding.hand === 'left' ? 'ShiftRight' : 'ShiftLeft',
        finger: binding.finger,
        hand: binding.hand,
        output: binding.shifted
      });
    }
  }

  // Space & Enter special keys
  charMap.set(' ', {
    code: 'Space',
    label: 'Space',
    shift: false,
    shiftCode: null,
    finger: 'thumb',
    hand: 'right',
    output: ' '
  });
  charMap.set('\n', {
    code: 'Enter',
    label: 'Enter',
    shift: false,
    shiftCode: null,
    finger: 'right-pinky',
    hand: 'right',
    output: '\n'
  });

  codeIndexByLayout.set(layout.id, codeMap);
  charIndexByLayout.set(layout.id, charMap);
}

for (const layout of Object.values(KEYBOARD_LAYOUTS)) {
  buildIndices(layout);
}

export function getLayout(layoutId: LayoutId): KeyboardLayout {
  return KEYBOARD_LAYOUTS[layoutId];
}

export function getKeyBinding(layoutId: LayoutId, code: string): KeyBinding | undefined {
  return codeIndexByLayout.get(layoutId)?.get(code);
}

export function findKeyForChar(layoutId: LayoutId, ch: string): KeyLookupResult | null {
  return charIndexByLayout.get(layoutId)?.get(ch) ?? null;
}

export function getFingerLabel(finger: FingerId, lang: 'en' | 'my'): string {
  const labels: Record<FingerId, { en: string; my: string }> = {
    'left-pinky': { en: 'Left Pinky', my: 'ဘယ်လက်သန်း' },
    'left-ring': { en: 'Left Ring', my: 'ဘယ်လက်သူကြွယ်' },
    'left-middle': { en: 'Left Middle', my: 'ဘယ်လက်ခလယ်' },
    'left-index': { en: 'Left Index', my: 'ဘယ်လက်ညှိုး' },
    thumb: { en: 'Thumb', my: 'လက်မ' },
    'right-index': { en: 'Right Index', my: 'ညာလက်ညှိုး' },
    'right-middle': { en: 'Right Middle', my: 'ညာလက်ခလယ်' },
    'right-ring': { en: 'Right Ring', my: 'ညာလက်သူကြွယ်' },
    'right-pinky': { en: 'Right Pinky', my: 'ညာလက်သန်း' }
  };
  return labels[finger][lang];
}
