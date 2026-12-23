import type { StarThresholds } from '@/engine/typingSession';

export type RealmId =
  | 'lotus-bud'
  | 'cloud-pagoda'
  | 'starlight-scriptorium'
  | 'lantern-village'
  | 'moonlit-pavilion';

export interface RealmDefinition {
  id: RealmId;
  order: number;
  titleEn: string;
  titleMy: string;
  tierLabelEn: string;
  tierLabelMy: string;
  descriptionEn: string;
  descriptionMy: string;
  accentHex: string;
  softHex: string;
}

export interface LessonDefinition {
  id: string;
  realmId: RealmId;
  order: number; // 1..32
  titleEn: string;
  titleMy: string;
  subtitleEn: string;
  subtitleMy: string;
  introTipEn: string;
  introTipMy: string;
  newKeys: string[]; // Myanmar characters introduced
  exercises: string[];
  starThresholds: StarThresholds;
}

export const REALMS: RealmDefinition[] = [
  {
    id: 'lotus-bud',
    order: 1,
    titleEn: 'Lotus Bud Sanctuary',
    titleMy: 'ကြာဖူး ရိပ်သာ',
    tierLabelEn: 'Basic',
    tierLabelMy: 'အခြေခံ',
    descriptionEn: 'Calmly build home-row finger memory with vowels, asat, medials, and tones.',
    descriptionMy: 'မူလတန်း လက်ကွက်များဖြင့် သရ၊ အသတ်၊ ယပင့်၊ ရရစ် နှင့် သံတံဆိပ်များကို စတင်လေ့ကျင့်ပါ။',
    accentHex: '#5DA694',
    softHex: 'rgba(93, 166, 148, 0.16)'
  },
  {
    id: 'cloud-pagoda',
    order: 2,
    titleEn: 'Cloud Pagoda Terrace',
    titleMy: 'တိမ်စေတီ ရှုခင်းခန်း',
    tierLabelEn: 'Fundamentals',
    tierLabelMy: 'အခြေခံကျကျ',
    descriptionEn: 'Master every Myanmar consonant across top, bottom, and shifted rows.',
    descriptionMy: 'အပေါ်တန်း၊ အောက်တန်း နှင့် Shift ဗျည်းအားလုံးကို မှန်ကန်စွာ ကျွမ်းကျင်အောင် လေ့ကျင့်ပါ။',
    accentHex: '#8E7AD6',
    softHex: 'rgba(142, 122, 214, 0.16)'
  },
  {
    id: 'starlight-scriptorium',
    order: 3,
    titleEn: 'Starlight Scriptorium',
    titleMy: 'ကြယ်ရောင် စာပေခန်း',
    tierLabelEn: 'Medials & Stacking',
    tierLabelMy: 'ဗျည်းဆင့်နှင့် သင်္ကေတ',
    descriptionEn: 'Unlock stacked Pali consonants (ပါဠ်ဆင့်), Kinzi, rare letters, and independent vowels.',
    descriptionMy: 'ပါဠ်ဆင့်များ၊ ကင်းစီး၊ ရှားပါးအက္ခရာများနှင့် သီးခြားသရများကို တိကျစွာ ရိုက်နှိပ်ပါ။',
    accentHex: '#6F8CD6',
    softHex: 'rgba(111, 140, 214, 0.16)'
  },
  {
    id: 'lantern-village',
    order: 4,
    titleEn: 'Lantern Village Courtyard',
    titleMy: 'မီးပုံးရွာ ရင်ပြင်',
    tierLabelEn: 'Words & Phrases',
    tierLabelMy: 'စကားလုံးနှင့် စာကြောင်း',
    descriptionEn: 'Flow smoothly through digits, punctuation, daily vocabulary, and kind conversations.',
    descriptionMy: 'မြန်မာဂဏန်း၊ ပုဒ်ဖြတ်များ၊ နေ့စဉ်သုံးစကားလုံးများနှင့် စာကြောင်းတိုများကို ချောမွေ့စွာ ရိုက်ပါ။',
    accentHex: '#D4A154',
    softHex: 'rgba(212, 161, 84, 0.18)'
  },
  {
    id: 'moonlit-pavilion',
    order: 5,
    titleEn: 'Moonlit Garden Pavilion',
    titleMy: 'လရောင်ဥယျာဉ် နားနေခန်း',
    tierLabelEn: 'Advanced Mastery',
    tierLabelMy: 'အဆင့်မြင့် ကျွမ်းကျင်မှု',
    descriptionEn: 'Type poetic proverbs, formal prose, reports with numbers, and the grand mastery scroll.',
    descriptionMy: 'စကားပုံများ၊ တရားဝင်စာပိုဒ်များ၊ ဂဏန်းပါအစီရင်ခံစာများနှင့် အဆင့်မြင့်စမ်းသပ်ချက်များကို အောင်မြင်ပါ။',
    accentHex: '#B67CD4',
    softHex: 'rgba(182, 124, 212, 0.18)'
  }
];

const BASIC_STARS: StarThresholds = {
  one: { accuracy: 80, spm: 8 },
  two: { accuracy: 90, spm: 16 },
  three: { accuracy: 96, spm: 26 }
};

const FUND_STARS: StarThresholds = {
  one: { accuracy: 82, spm: 10 },
  two: { accuracy: 91, spm: 18 },
  three: { accuracy: 96, spm: 28 }
};

const STACK_STARS: StarThresholds = {
  one: { accuracy: 82, spm: 10 },
  two: { accuracy: 91, spm: 18 },
  three: { accuracy: 96, spm: 28 }
};

const WORD_STARS: StarThresholds = {
  one: { accuracy: 85, spm: 14 },
  two: { accuracy: 93, spm: 24 },
  three: { accuracy: 97, spm: 36 }
};

const ADV_STARS: StarThresholds = {
  one: { accuracy: 86, spm: 18 },
  two: { accuracy: 94, spm: 28 },
  three: { accuracy: 98, spm: 42 }
};

export const LESSONS: LessonDefinition[] = [
  // ── REALM 1: LOTUS BUD SANCTUARY (Basic — Home Row) ────────────────────────
  {
    id: 'l01-home-left',
    realmId: 'lotus-bud',
    order: 1,
    titleEn: 'Left Home Row Breeze',
    titleMy: 'ဘယ်လက် မူလတန်း လေပြေ',
    subtitleEn: 'ေ  ျ  ိ  ်  (A S D F)',
    subtitleMy: 'သဝေထိုး၊ ယပင့်၊ လုံးကြီးတင်၊ အသတ်',
    introTipEn: 'Rest your left fingers on A S D F. Each key gently adds a vowel, medial, or asat.',
    introTipMy: 'ဘယ်လက်ချောင်းများကို A S D F ပေါ်တွင် ညင်သာစွာ တင်ထားပြီး လက်ချောင်းတစ်ချောင်းချင်းစီ ရိုက်နှိပ်ပါ။',
    newKeys: ['ေ', 'ျ', 'ိ', '်'],
    exercises: [
      'ေ ေ ျ ျ ိ ိ ် ် ေ ျ ိ ် ် ိ ျ ေ',
      'ေ ျ ိ ် ေ ိ ျ ် ိ ေ ် ျ ေ ် ျ ိ'
    ],
    starThresholds: BASIC_STARS
  },
  {
    id: 'l02-home-right',
    realmId: 'lotus-bud',
    order: 2,
    titleEn: 'Right Home Row Ripples',
    titleMy: 'ညာလက် မူလတန်း လှိုင်းကြက်ခွပ်',
    subtitleEn: 'ြ  ု  ူ  း  (J K L ;)',
    subtitleMy: 'ရရစ်၊ တစ်ချောင်းငင်၊ နှစ်ချောင်းငင်၊ ဝစ္စပေါက်',
    introTipEn: 'Rest your right fingers on J K L ; to master medials, lower vowels, and visarga.',
    introTipMy: 'ညာလက်ချောင်းများကို J K L ; ပေါ်တွင် တင်ထားပြီး ရရစ်၊ ု၊ ူ နှင့် း တို့ကို လေ့ကျင့်ပါ။',
    newKeys: ['ြ', 'ု', 'ူ', 'း'],
    exercises: [
      'ြ ြ ု ု ူ ူ း း ြ ု ူ း း ူ ု ြ',
      'ြ ူ ု း ု ြ း ူ ြ း ူ ု ူ ြ ု း'
    ],
    starThresholds: BASIC_STARS
  },
  {
    id: 'l03-home-center',
    realmId: 'lotus-bud',
    order: 3,
    titleEn: 'Lotus Center Reaches',
    titleMy: 'ကြာဝတ်ဆံ အလယ်ခလုတ်များ',
    subtitleEn: 'ါ  ့  (G H)',
    subtitleMy: 'မောက်ချ (ါ) နှင့် အောက်မြစ် (့)',
    introTipEn: 'Reach inward with your index fingers: left index taps G (ါ), right index taps H (့).',
    introTipMy: 'ဘယ်လက်ညှိုးဖြင့် G (ါ) ကိုလည်းကောင်း၊ ညာလက်ညှိုးဖြင့် H (့) ကိုလည်းကောင်း လှမ်းနှိပ်ပါ။',
    newKeys: ['ါ', '့'],
    exercises: [
      '် ါ ါ ် ြ ့ ့ ြ ါ ့ ေ ိ ု ူ း',
      'ါ ့ ် ြ ျ ု ိ ူ ေ း ါ ် ့ ြ'
    ],
    starThresholds: BASIC_STARS
  },
  {
    id: 'l04-home-shift-vowels',
    realmId: 'lotus-bud',
    order: 4,
    titleEn: 'Twin Moon Vowels',
    titleMy: 'လမင်းအစုံ သရသင်္ကေတများ',
    subtitleEn: 'ှ  ီ  ွ  ံ  ဲ  (Shift + S D G H J)',
    subtitleMy: 'ဟထိုး၊ လုံးကြီးတင်ဆန်ခတ်၊ ဝဆွဲ၊ သေးသေးတင်၊ နောက်ပစ်',
    introTipEn: 'Hold Shift with the opposite hand to unlock the upper home-row marks gently.',
    introTipMy: 'Shift ကို ဆန့်ကျင်ဘက်လက်ဖြင့် ဖိထားပြီး အပေါ်သင်္ကေတများကို ညင်သာစွာ ရိုက်ပါ။',
    newKeys: ['ှ', 'ီ', 'ွ', 'ံ', 'ဲ'],
    exercises: [
      'ှ ီ ွ ံ ဲ ှ ီ ွ ံ ဲ ိ ီ ု ူ ့ ံ',
      'ေ ဲ ျ ှ ါ ွ ့ ံ ြ ဲ ိ ီ း ှ ွ'
    ],
    starThresholds: BASIC_STARS
  },
  {
    id: 'l05-first-syllables',
    realmId: 'lotus-bud',
    order: 5,
    titleEn: 'First Blooming Consonants',
    titleMy: 'ပထမဦးဆုံး ဗျည်းပန်းပွင့်များ',
    subtitleEn: 'က  င  သ  မ  (U I O R)',
    subtitleMy: 'က၊ င၊ သ၊ မ နှင့် သရတွဲစပ်ခြင်း',
    introTipEn:
      'Type ေ (A) FIRST before the consonant (e.g. ေ + က = ကေ, ေ + ရာင် = ရောင်). Other vowels like ိ ီ ု ူ follow the consonant!',
    introTipMy:
      'သဝေထိုး ေ (A) ကို ဗျည်းရှေ့မှ အရင်ရိုက်ပါ (ဥပမာ ေ + က = ကေ၊ ေ + ရာင် = ရောင်)။ ကျန်သရများကို ဗျည်းနောက်မှ ရိုက်ပါ။',
    newKeys: ['က', 'င', 'သ', 'မ'],
    exercises: [
      'က ကိ ကီ ကု ကူ ကေ ကဲ င ငိ ငု သ သိ သု မ မိ မု',
      'ကံ က့ ကး ငေ ငဲ သေ သဲ မေ မဲ ကုသ မုသ သိက မိက'
    ],
    starThresholds: BASIC_STARS
  },
  {
    id: 'l06-home-flow-review',
    realmId: 'lotus-bud',
    order: 6,
    titleEn: 'Sanctuary Breath Review',
    titleMy: 'ရိပ်သာ ပြန်လည်လေ့ကျင့်ခန်း',
    subtitleEn: 'Smooth rhythm with က င သ မ + home marks',
    subtitleMy: 'က င သ မ နှင့် မူလတန်းသရအားလုံး စုစည်းလေ့ကျင့်မှု',
    introTipEn: 'Keep a steady, peaceful rhythm. Notice how free-flow highlights any missed vowel cleanly.',
    introTipMy: 'စိတ်အေးအေးထားပြီး စည်းချက်မှန်မှန် ရိုက်နှိပ်ပါ။ အမှားရှိပါက Backspace ဖြင့် ပြင်ဆင်နိုင်ပါသည်။',
    newKeys: [],
    exercises: [
      'ကေ ကေး ကံ ကိ ကီ ကု ကူ ကြ ကြေ ကြဲ မြ မြေ သိ သေ သေး',
      'ကသ မသ ငသ ကုံ သုံ မုံ ကွ ကွဲ သွ သွေ မှ မှီ ငှ ငှဲ'
    ],
    starThresholds: BASIC_STARS
  },

  // ── REALM 2: CLOUD PAGODA TERRACE (Fundamentals — Full Alphabet) ───────────
  {
    id: 'l07-top-left',
    realmId: 'cloud-pagoda',
    order: 7,
    titleEn: 'Cloud Steps: Left Top Row',
    titleMy: 'တိမ်လှေကား — ဘယ်ဘက်အပေါ်တန်း',
    subtitleEn: 'ဆ  တ  န  မ  အ  (Q W E R T)',
    subtitleMy: 'ဆ၊ တ၊ န၊ မ၊ အ ဗျည်းများ',
    introTipEn: 'Lift gently from A S D F up to Q W E R T, then return home between bursts.',
    introTipMy: 'A S D F မှ Q W E R T သို့ ညင်သာစွာ လှမ်းနှိပ်ပြီး မူလတန်းသို့ ပြန်ထားပါ။',
    newKeys: ['ဆ', 'တ', 'န', 'အ'],
    exercises: [
      'ဆ တ န မ အ ဆတ နမ အဆ တန မအ အတ ဆန',
      'ဆိ တိ နိ မိ အိ ဆု တု နု မု အု ဆေ တေ နေ မေ အေ'
    ],
    starThresholds: FUND_STARS
  },
  {
    id: 'l08-top-right',
    realmId: 'cloud-pagoda',
    order: 8,
    titleEn: 'Cloud Steps: Right Top Row',
    titleMy: 'တိမ်လှေကား — ညာဘက်အပေါ်တန်း',
    subtitleEn: 'ပ  က  င  သ  စ  ဟ  (Y U I O P [)',
    subtitleMy: 'ပ၊ က၊ င၊ သ၊ စ၊ ဟ ဗျည်းများ',
    introTipEn: 'Notice how ပ (Y) and က (U) share your right index finger—keep wrists relaxed.',
    introTipMy: 'ပ (Y) နှင့် က (U) ကို ညာလက်ညှိုးဖြင့် သက်သောင့်သက်သာ လှမ်းနှိပ်ပါ။',
    newKeys: ['ပ', 'စ', 'ဟ'],
    exercises: [
      'ပ က င သ စ ဟ ပက ငသ စဟ ကပ သင ဟစ',
      'ပိ ကိ ငိ သိ စိ ဟိ ပေ ကေ ငေ သေ စေ ဟေ ပု စု ဟု'
    ],
    starThresholds: FUND_STARS
  },
  {
    id: 'l09-bottom-left',
    realmId: 'cloud-pagoda',
    order: 9,
    titleEn: 'Terrace Breeze: Left Bottom Row',
    titleMy: 'ရှုခင်းခန်း — ဘယ်ဘက်အောက်တန်း',
    subtitleEn: 'ဖ  ထ  ခ  လ  ဘ  (Z X C V B)',
    subtitleMy: 'ဖ၊ ထ၊ ခ၊ လ၊ ဘ ဗျည်းများ',
    introTipEn: 'Curl fingers softly down to Z X C V B while keeping the palm floating lightly.',
    introTipMy: 'လက်ဖဝါးကို သက်သာစွာထားပြီး Z X C V B သို့ လက်ချောင်းများ ဆင်းနှိပ်ပါ။',
    newKeys: ['ဖ', 'ထ', 'ခ', 'လ', 'ဘ'],
    exercises: [
      'ဖ ထ ခ လ ဘ ဖထ ခလ ဘဖ ထခ လဘ',
      'ဖေ ထေ ခေ လေ ဘေ ဖု ထု ခု လု ဘု ဖိ ထိ ခိ လိ ဘိ'
    ],
    starThresholds: FUND_STARS
  },
  {
    id: 'l10-bottom-right-aa',
    realmId: 'cloud-pagoda',
    order: 10,
    titleEn: 'Twin Aa: ါ vs ာ Mastery',
    titleMy: 'မောက်ချ (ါ) နှင့် ဝိုက်ချ (ာ) ခွဲခြားခြင်း',
    subtitleEn: 'ည  ာ  (N M)  vs  ါ  (G)',
    subtitleMy: 'ည၊ ဝိုက်ချ (ာ) နှင့် မောက်ချ (ါ)',
    introTipEn: 'In Unicode, ါ (G) pairs with tall-curved letters (က ခ ဂ င ဒ ပ ဝ), while ာ (M) pairs with the rest!',
    introTipMy: 'ယူနီကုဒ်တွင် က ခ ဂ င ဒ ပ ဝ တို့နှင့် မောက်ချ ါ (G) တွဲသုံးပြီး ကျန်ဗျည်းများနှင့် ဝိုက်ချ ာ (M) တွဲသုံးရသည်။',
    newKeys: ['ည', 'ာ'],
    exercises: [
      'ည ညာ ညိ ညီ ညု ညူ ညေ ညဲ ကါ ခါ ငါ ပါ တာ နာ မာ လာ',
      'ကါ ခါ ငါ ပါ ဘာ ညာ သာ ဟာ ဆာ စာ ထာ ဖာ အာ ညာတ မာန'
    ],
    starThresholds: FUND_STARS
  },
  {
    id: 'l11-shift-left-consonants',
    realmId: 'cloud-pagoda',
    order: 11,
    titleEn: 'Skyward Shift: Left Hand',
    titleMy: 'Shift ဗျည်းများ — ဘယ်လက်',
    subtitleEn: 'ဈ  ဝ  ဗ  ဇ  ဌ  ဃ  ဠ  ယ',
    subtitleMy: 'ဈ၊ ဝ၊ ဗ၊ ဇ၊ ဌ၊ ဃ၊ ဠ၊ ယ (Shift)',
    introTipEn: 'Use your RIGHT Shift key for left-hand letters so both hands stay balanced.',
    introTipMy: 'ဘယ်လက်အက္ခရာများကို Shift ဖြင့် ရိုက်ရာတွင် ညာလက် Shift ခလုတ်ကို ဖိသုံးပါ။',
    newKeys: ['ဈ', 'ဝ', 'ဗ', 'ဇ', 'ဌ', 'ဃ', 'ဠ', 'ယ'],
    exercises: [
      'ဈ ဝ ဗ ဇ ဌ ဃ ဠ ယ ဝါ ဗာ ဇာ ယာ ဌာ',
      'ဝေ ဗေ ဇေ ယေ ဝိ ဗိ ဇိ ယိ ဈေး ဝါသ ယာဉ် ဇာတိ'
    ],
    starThresholds: FUND_STARS
  },
  {
    id: 'l12-shift-right-consonants',
    realmId: 'cloud-pagoda',
    order: 12,
    titleEn: 'Skyward Shift: Right Hand',
    titleMy: 'Shift ဗျည်းများ — ညာလက်',
    subtitleEn: 'ဏ  ဒ  ဓ  ဂ  ဉ  (Shift + P K L ; N)',
    subtitleMy: 'ဏ၊ ဒ၊ ဓ၊ ဂ၊ ဉ (Shift)',
    introTipEn: 'Use your LEFT Shift key for right-hand consonants: ဒ (K), ဓ (L), ဂ (;), ဏ (P), ဉ (N).',
    introTipMy: 'ညာလက် Shift ဗျည်းများဖြစ်သော ဒ ဓ ဂ ဏ ဉ တို့အတွက် ဘယ်လက် Shift ခလုတ်ကို ဖိပါ။',
    newKeys: ['ဏ', 'ဒ', 'ဓ', 'ဂ', 'ဉ'],
    exercises: [
      'ဒ ဓ ဂ ဏ ဉ ဒါ ဂါ ဒေ ဓေ ဂေ ဉာ ဏိ',
      'ဒုက္ခ ဓမ္မ ဂုဏ် ဉာဏ် ပညာ ဒီနေ့ ဂီတ ဒေသ ဓာတ်'
    ],
    starThresholds: FUND_STARS
  },
  {
    id: 'l13-ra-and-wa-zero',
    realmId: 'cloud-pagoda',
    order: 13,
    titleEn: 'Curved Ra & True Wa',
    titleMy: 'ရကောက် (ရ) နှင့် ဝလုံး (ဝ) သန့်ရှင်းစွာရိုက်ခြင်း',
    subtitleEn: 'ရ  (Shift + 7)  vs  ဝ  (Shift + W)  vs  ၀  (0)',
    subtitleMy: 'ရ (Shift+7)၊ ဝ (Shift+W) နှင့် သုည ၀ (0)',
    introTipEn: 'Never confuse digit ၀ (0) with consonant ဝ (Shift+W)! Unicode search & sorting depend on this.',
    introTipMy: 'ဂဏန်းသုည ၀ (0) နှင့် ဗျည်း ဝလုံး (Shift+W) ကို မရောထွေးမိအောင် အမြဲဂရုပြုပါ။',
    newKeys: ['ရ', '၀'],
    exercises: [
      'ရ ရာ ရိ ရီ ရု ရူ ရေ ရဲ ဝ ဝါ ဝိ ဝီ ဝု ဝူ ဝေ ဝဲ',
      'ရေ ဝေ ရာသီ ဝါသနာ ရတနာ ဝန်ထမ်း ရိုးရာ ဝိညာဉ်'
    ],
    starThresholds: FUND_STARS
  },
  {
    id: 'l14-pagoda-full-alphabet',
    realmId: 'cloud-pagoda',
    order: 14,
    titleEn: 'Full Pagoda Alphabet Roll',
    titleMy: 'တိမ်စေတီ ဗျည်းအားလုံး စုစည်းလေ့ကျင့်မှု',
    subtitleEn: 'All core Myanmar consonants in melodic groups',
    subtitleMy: 'က မှ အ အထိ ဗျည်းအားလုံးကို အစဉ်လိုက် လေ့ကျင့်ပါ',
    introTipEn: 'Type the traditional Myanmar alphabet calmly—let each consonant ring in harmony.',
    introTipMy: 'က မှ အ အထိ မြန်မာဗျည်းစဉ်ကို ညင်သာတိကျစွာ ရိုက်နှိပ်လေ့ကျင့်ပါ။',
    newKeys: [],
    exercises: [
      'က ခ ဂ ဃ င စ ဆ ဇ ဈ ဉ ည တ ထ ဒ ဓ န ပ ဖ ဗ ဘ မ ယ ရ လ ဝ သ ဟ ဠ အ',
      'ကာ ခါ ဂါ ငါ စာ ဆာ ဇာ ညာ တာ ထာ ဒါ နာ ပါ ဖာ ဗာ ဘာ မာ ယာ ရာ လာ ဝါ သာ ဟာ အာ'
    ],
    starThresholds: FUND_STARS
  },

  // ── REALM 3: STARLIGHT SCRIPTORIUM (Medials, Stacking & Rare) ───────────────
  {
    id: 'l15-ya-pint-ra-yit',
    realmId: 'starlight-scriptorium',
    order: 15,
    titleEn: 'Ya-Pint & Ya-Yit Weaving',
    titleMy: 'ယပင့် (ျ) နှင့် ရရစ် (ြ) ယှက်နွယ်ခြင်း',
    subtitleEn: 'ကျ ချ ပျ မျ  •  ကြ ခြ ပြ မြ',
    subtitleMy: 'ယပင့် (S) နှင့် ရရစ် (J) အသုံးချပုံ',
    introTipEn:
      'Keep typing ေ (A) before the consonant, while medials (ျ ြ) follow right after the consonant (e.g. ကျေး → ေ က ျ း).',
    introTipMy:
      'သဝေထိုး ေ (A) ကို ဗျည်းရှေ့မှ အရင်ရိုက်ပြီး ယပင့်/ရရစ်ကို ဗျည်းနောက်မှ ရိုက်ပါ (ဥပမာ ကျေး → ေ က ျ း)။',
    newKeys: [],
    exercises: [
      'ကျ ချ ပျ ဖျ ဗျ မျ လျ ကျေး ချိန် ပျော် မြန် ကြ ခြ ပြ ဖြ မြ',
      'ကျောင်း ချစ် ကြာ ကြယ် ပြုံး မြစ် မြေကြီး ပြည်သူ'
    ],
    starThresholds: STACK_STARS
  },
  {
    id: 'l16-wa-swe-ha-htoe',
    realmId: 'starlight-scriptorium',
    order: 16,
    titleEn: 'Wa-Swe & Ha-Htoe Harmony',
    titleMy: 'ဝဆွဲ (ွ) နှင့် ဟထိုး (ှ) သဟဇာတ',
    subtitleEn: 'ကွ တွ နွ မွ  •  နှ မှ လှ ရှ  •  ကျွ မြှ ပြွ',
    subtitleMy: 'ဗျည်းတွဲ အသံနူးညံ့သည့် မေဒီယယ်များ',
    introTipEn: 'Order rule for stacked medials: Ya/Ra (ျ ြ) → Wa (ွ) → Ha (ှ). Example: မ + ြ + ှ = မြှ.',
    introTipMy: 'မေဒီယယ်အစဉ်: ျ/ြ → ွ → ှ ။ ဥပမာ မ + ြ + ှ = မြှ ၊ က + ျ + ွ = ကျွ။',
    newKeys: [],
    exercises: [
      'ကွ ခွ ဂွ စွ ဆွ တွ ထွ နွ ပွ မွ ရွ လွ သွ',
      'နှ မှ လှ ရှ ညှ ကျွ ချွ ပြွ မြွ မြှ လျှ နွှ မှော်'
    ],
    starThresholds: STACK_STARS
  },
  {
    id: 'l17-asat-finals',
    realmId: 'starlight-scriptorium',
    order: 17,
    titleEn: 'Asat Final Breath',
    titleMy: 'အသတ် (်) အဆုံးသတ် လက်ကွက်များ',
    subtitleEn: 'က် င် စ် ည် တ် န် ပ် မ် ယ်',
    subtitleMy: 'အသတ်ပါသော စာလုံးအတွဲများ',
    introTipEn: 'Every closed Burmese syllable ends cleanly with F (်). Watch the breakdown chips for crisp order.',
    introTipMy: 'အသတ် (်) ကို F ခလုတ်ဖြင့် ရိုက်နှိပ်ပြီး နေ့စဉ်သုံး အသတ်စကားလုံးများကို လေ့ကျင့်ပါ။',
    newKeys: [],
    exercises: [
      'လက် မင်း စိတ် ပြည် မတ် ပန်း အိပ် အိမ် လွယ် ချစ်',
      'ကောင်းမြတ် ငြိမ်းချမ်း ပျော်ရွှင် စိတ်ရှည် လှပသော မနက်ခင်း'
    ],
    starThresholds: STACK_STARS
  },
  {
    id: 'l18-tone-order',
    realmId: 'starlight-scriptorium',
    order: 18,
    titleEn: 'Tone Marks in Logical Order',
    titleMy: 'သံတံဆိပ်များ (့ ံ း ဲ) မှန်ကန်သောအစဉ်',
    subtitleEn: 'သေးသေးတင် (ံ)  •  အောက်မြစ် (့)  •  ဝစ္စပေါက် (း)',
    subtitleMy: 'အစဉ်မမှားအောင် လေ့ကျင့်ခြင်း',
    introTipEn: 'After vowels: place ံ first, then ့, then း. Notice how HarfBuzz shapes every tone crisply!',
    introTipMy: 'သရများပြီးနောက် ံ → ့ → း အစဉ်အတိုင်း ရိုက်နှိပ်ပါ။',
    newKeys: [],
    exercises: [
      'ကံ က့ ကး လုံး လုံ နေ့ လေး မေး ငေး ပေး သွေး အေး',
      'ချမ်းသာ စိတ်ချမ်းသာ အလှမ်းဝေး လှည်းတန်း မြို့နယ် ကြယ်စင်'
    ],
    starThresholds: STACK_STARS
  },
  {
    id: 'l19-virama-stacking',
    realmId: 'starlight-scriptorium',
    order: 19,
    titleEn: 'Pali Stacked Consonants',
    titleMy: 'ပါဠ်ဆင့် စာလုံးဆင့်များ (Shift + F)',
    subtitleEn: 'က္က  တ္တ  ဒ္ဓ  န္ဒ  မ္ဘ  ဋ္ဌ  ဿ',
    subtitleMy: 'Virama (္) နှင့် သကြီး (ဿ)',
    introTipEn: 'Press Shift+F (Virama ္) between two consonants to stack them: တ + ္ + တ = တ္တ.',
    introTipMy: 'ဗျည်းနှစ်လုံးကြားတွင် Shift+F (္) ကို ထည့်ရိုက်ပါက စာလုံးဆင့် ဖြစ်သွားပါမည်။ ဥပမာ တ + ္ + တ = တ္တ။',
    newKeys: ['္', 'ဋ', 'ဍ', 'ဎ', 'ဿ'],
    exercises: [
      'မေတ္တာ သစ္စာ ဗုဒ္ဓ ဓမ္မ ဒုက္ခ စက္ကူ ကမ္ဘာ သတ္တိ',
      'ပြဿနာ ဥက္ကဋ္ဌ မန္တလေး အဋ္ဌမ ဝိဇ္ဇာ ပညာသိပ္ပံ ဣဋ္ဌာရုံ'
    ],
    starThresholds: STACK_STARS
  },
  {
    id: 'l20-kinzi-scriptorium',
    realmId: 'starlight-scriptorium',
    order: 20,
    titleEn: 'Kinzi Sky Marks',
    titleMy: 'ကင်းစီး (င်္) ရိုက်နှိပ်နည်း',
    subtitleEn: 'င + ် + ္ + base  →  င်္ဂ  င်္ခ  င်္သ',
    subtitleMy: 'အင်္ဂါ၊ မင်္ဂလာ၊ သင်္ကြန်၊ အင်္ဂလိပ်',
    introTipEn: 'To write Kinzi (င်္), type င (I) + ် (F) + ္ (Shift+F), then the consonant underneath!',
    introTipMy: 'ကင်းစီး (င်္) ရိုက်ရန် င (I) + ် (F) + ္ (Shift+F) ရိုက်ပြီးမှ အောက်ဗျည်းကို ဆက်ရိုက်ပါ။',
    newKeys: [],
    exercises: [
      'မင်္ဂလာ အင်္ဂါ သင်္ကြန် သင်္ခန်းစာ အင်္ကျီ သင်္ဘော လင်္ကာ',
      'မင်္ဂလာပါ သင်္ချာ ပညာသင်ကြားရေး အင်္ဂလန် သင်္ကေတ'
    ],
    starThresholds: STACK_STARS
  },
  {
    id: 'l21-independent-vowels',
    realmId: 'starlight-scriptorium',
    order: 21,
    titleEn: 'Independent Vowels & Literary Signs',
    titleMy: 'သီးခြားသရများနှင့် စာပေသင်္ကေတများ',
    subtitleEn: 'ဣ ဤ ဥ ဦ ဧ ဩ ဪ  •  ၌ ၍ ၎ ၏',
    subtitleMy: 'ရှေးရိုးရာ သီးခြားသရနှင့် ပုဒ်သင်္ကေတများ',
    introTipEn: 'All independent vowels & literary words live on the shifted top row—one keystroke each!',
    introTipMy: 'သီးခြားသရများနှင့် ၌ ၍ ၎ ၏ တို့ကို အပေါ်တန်း Shift ခလုတ်များဖြင့် တိုက်ရိုက်ရိုက်နိုင်ပါသည်။',
    newKeys: ['ဣ', 'ဤ', 'ဥ', 'ဦ', 'ဧ', 'ဩ', 'ဪ', '၌', '၍', '၎', '၏'],
    exercises: [
      'ဣ ဤ ဥ ဦ ဧ ဩ ဪ ၌ ၍ ၎ ၏',
      'ဤစာ ဦးလေး ဧည့်သည် ဥယျာဉ် ဩဘာ ၍၏ အိမ်၌ လည်း၎င်း'
    ],
    starThresholds: STACK_STARS
  },

  // ── REALM 4: LANTERN VILLAGE COURTYARD (Words & Phrases) ───────────────────
  {
    id: 'l22-digits-punctuation',
    realmId: 'lantern-village',
    order: 22,
    titleEn: 'Lantern Digits & Pause Marks',
    titleMy: 'မြန်မာဂဏန်းများနှင့် ပုဒ်ဖြတ်ပုဒ်ရပ်',
    subtitleEn: '၁ ၂ ၃ ၄ ၅ ၆ ၇ ၈ ၉ ၀  •  ၊  ။',
    subtitleMy: 'ဂဏန်း ၀ မှ ၉၊ ပုဒ်ကလေး (၊) နှင့် ပုဒ်မ (။)',
    introTipEn: 'Use Shift+, for ၊ (pause) and / or Shift+. for ။ (full stop). Digits live cleanly on 1–0!',
    introTipMy: 'ပုဒ်ကလေး (၊) အတွက် Shift+, နှင့် ပုဒ်မ (။) အတွက် / သို့မဟုတ် Shift+. ကို အသုံးပြုပါ။',
    newKeys: ['၁', '၂', '၃', '၄', '၅', '၆', '၇', '၈', '၉', '၀', '၊', '။'],
    exercises: [
      '၁ ၂ ၃ ၄ ၅ ၆ ၇ ၈ ၉ ၀ ၁၀ ၂၅ ၃၆၅ ၂၀၂၆',
      '၁၂၊ ၂၄၊ ၃၆၊ ၄၈။ ၇ နာရီ၊ ၃၀ မိနစ်။ ၁၀၀% အောင်မြင်သည်။'
    ],
    starThresholds: WORD_STARS
  },
  {
    id: 'l23-everyday-words',
    realmId: 'lantern-village',
    order: 23,
    titleEn: 'Courtyard Everyday Words',
    titleMy: 'နေ့စဉ်သုံး အခြေခံစကားလုံးများ',
    subtitleEn: 'High-frequency nouns & calm daily words',
    subtitleMy: 'အသုံးများသော နာမ်နှင့် စကားလုံးများ',
    introTipEn: 'Keep eyes ahead of the active syllable and let fingers glide softly from word to word.',
    introTipMy: 'လက်ရှိစာလုံးအပြင် ရှေ့စာလုံးကို ကြိုမြင်ထားပြီး လက်ချောင်းများကို ညင်သာစွာ လှုပ်ရှားပါ။',
    newKeys: [],
    exercises: [
      'မိဘ ဆရာ မိတ်ဆွေ အိမ် ကျောင်း ရေ လေ မြေ မိုး နေ လ ကြယ်',
      'ပန်းပွင့် ဥယျာဉ် စာအုပ် စာကြည့်တိုက် လက်ဖက်ရည် မနက်စာ အချိန် နှလုံးသား'
    ],
    starThresholds: WORD_STARS
  },
  {
    id: 'l24-compound-verbs',
    realmId: 'lantern-village',
    order: 24,
    titleEn: 'Action & Kindness Verbs',
    titleMy: 'ကြိယာနှင့် ကြင်နာမှု စကားလုံးများ',
    subtitleEn: 'Expressive Burmese verb pairs',
    subtitleMy: 'အသုံးများသော ကြိယာတွဲများ',
    introTipEn: 'Notice repeating vowel patterns across compound words—trust your muscle memory.',
    introTipMy: 'ပေါင်းစပ်ကြိယာများတွင် တူညီသော သရတွဲများကို မှတ်သားပြီး ချောမွေ့စွာ ရိုက်နှိပ်ပါ။',
    newKeys: [],
    exercises: [
      'လေ့လာ သင်ယူ ဖတ်ရှု ရေးသား စဉ်းစား နားထောင် ကူညီ စောင့်ရှောက်',
      'ကြိုးစားအားထုတ် သည်းခံနိုင် မျှဝေခံစား အားပေးစကား ဂရုစိုက်သည်'
    ],
    starThresholds: WORD_STARS
  },
  {
    id: 'l25-warm-greetings',
    realmId: 'lantern-village',
    order: 25,
    titleEn: 'Warm Village Greetings',
    titleMy: 'နွေးထွေးသော နှုတ်ဆက်စကားများ',
    subtitleEn: 'Polite everyday Myanmar conversations',
    subtitleMy: 'ယဉ်ကျေးသိမ်မွေ့သော နှုတ်ဆက်စကားစုများ',
    introTipEn: 'Practice switching smoothly between consonants, particles, and ။ at the end of thoughts.',
    introTipMy: 'ယဉ်ကျေးသော နေ့စဉ်နှုတ်ဆက်စကားများကို ပုဒ်မ (။) ဖြင့် အဆုံးသတ်ပြီး သက်သာစွာ ရိုက်ပါ။',
    newKeys: [],
    exercises: [
      'မင်္ဂလာပါ။ နေကောင်းပါသလား။ ကျေးဇူးအများကြီး တင်ပါတယ်။',
      'ကောင်းသော မနက်ခင်းပါ။ ဒီနေ့ အဆင်ပြေပါစေ။ စိတ်ချမ်းသာပါစေ။'
    ],
    starThresholds: WORD_STARS
  },
  {
    id: 'l26-nature-phrases',
    realmId: 'lantern-village',
    order: 26,
    titleEn: 'Garden & Lantern Phrases',
    titleMy: 'ဥယျာဉ်နှင့် မီးပုံးရောင် စာစုများ',
    subtitleEn: 'Descriptive phrases with rich medials',
    subtitleMy: 'မေဒီယယ်စုံလင်သော သဘာဝဖော်ပြချက်များ',
    introTipEn: 'Breathe gently between sentences and enjoy the musical chimes as syllables flow.',
    introTipMy: 'စာကြောင်းတစ်ကြောင်းပြီးတိုင်း အသက်မှန်မှန်ရှူပြီး သာယာသော အသံလေးများနှင့်အတူ ရိုက်ပါ။',
    newKeys: [],
    exercises: [
      'ငြိမ်းချမ်းသော ညချမ်းမှာ ကြယ်ကလေးများ လင်းလက်နေကြသည်။',
      'လရောင်အောက်က ကြာပန်းလေးများ လေညင်းနှင့်အတူ ညင်သာစွာ ယိမ်းနွဲ့နေသည်။'
    ],
    starThresholds: WORD_STARS
  },
  {
    id: 'l27-short-dialogues',
    realmId: 'lantern-village',
    order: 27,
    titleEn: 'Courtyard Tea Dialogues',
    titleMy: 'လက်ဖက်ရည်ဝိုင်း စကားစမြည်',
    subtitleEn: 'Natural multi-clause Burmese sentences',
    subtitleMy: 'သဘာဝကျသော စကားပြောစာကြောင်းများ',
    introTipEn: 'Watch spacing between Burmese phrases—spaces help readability without clutter.',
    introTipMy: 'ပုဒ်ဖြတ်နှင့် စကားလုံးကြား အကွာအဝေးကို မျှတစွာထားပြီး အမြန်နှုန်းထက် တိကျမှုကို ဦးစားပေးပါ။',
    newKeys: [],
    exercises: [
      'မင်း ဒီနေ့ စာရိုက်လေ့ကျင့်ပြီးပြီလား။ ဟုတ်ကဲ့၊ မနက်ခင်းက ဆယ့်ငါးမိနစ် လေ့ကျင့်ပြီးပါပြီ။',
      'တဖြည်းဖြည်း လေ့ကျင့်သွားရင် မကြာခင်မှာပဲ မှန်မှန်ကန်ကန်နဲ့ မြန်မြန်ဆန်ဆန် ရိုက်နိုင်လာမှာပါ။'
    ],
    starThresholds: WORD_STARS
  },

  // ── REALM 5: MOONLIT GARDEN PAVILION (Advanced Mastery) ─────────────────────
  {
    id: 'l28-proverbs',
    realmId: 'moonlit-pavilion',
    order: 28,
    titleEn: 'Wisdom of Proverbs',
    titleMy: 'မြန်မာ့ပညာရှိ စကားပုံများ',
    subtitleEn: 'Timeless proverbs packed with tricky clusters',
    subtitleMy: 'စာလုံးအစဉ်နှင့် သတ်ပုံစုံလင်သော စကားပုံများ',
    introTipEn: 'Classic proverbs test rhythm, stacked letters, and precise tone marks together.',
    introTipMy: 'စကားပုံများသည် စာလုံးပေါင်းသတ်ပုံနှင့် စည်းချက်ညီညာမှုကို အကောင်းဆုံး လေ့ကျင့်ပေးပါသည်။',
    newKeys: [],
    exercises: [
      'ပညာရွှေအိုး လူမခိုး။ ဇွဲရှိလျှင် အောင်မြင်မည်။ ဖြည်းဖြည်းနှင့် မှန်မှန် သွားပါ။',
      'စိတ်ရှည်လက်ရှည် လေ့လာပါက မဖြစ်နိုင်သော အရာမရှိပေ။ အချိန်သည် ရွှေထက် တန်ဖိုးရှိ၏။'
    ],
    starThresholds: ADV_STARS
  },
  {
    id: 'l29-formal-prose',
    realmId: 'moonlit-pavilion',
    order: 29,
    titleEn: 'Pavilion Formal Prose',
    titleMy: 'တရားဝင် စာပေနှင့် သတင်းစာပိုဒ်',
    subtitleEn: 'Literary markers (၏ ၍ ၌ ၎င်း) in full sentences',
    subtitleMy: 'စာပေသင်္ကေတများ ပါဝင်သော တရားဝင်စာပိုဒ်များ',
    introTipEn: 'Smooth transitions between literary verbs and formal endings build office-exam fluency.',
    introTipMy: 'ရုံးသုံးနှင့် စာမေးပွဲအဆင့် စာပိုဒ်များကို တိကျစွာ ရိုက်နိုင်ရန် အာရုံစိုက်လေ့ကျင့်ပါ။',
    newKeys: [],
    exercises: [
      'ယနေ့ခေတ် နည်းပညာတိုးတက်မှုနှင့်အတူ မြန်မာယူနီကုဒ်စနစ်သည် ရုံးလုပ်ငန်းများနှင့် ပညာရေးကဏ္ဍများ၌ ကျယ်ပြန့်စွာ အသုံးပြုလျက် ရှိပါသည်။',
      'စာပေရေးသားရာတွင် မှန်ကန်သော အက္ခရာအစဉ်ကို လိုက်နာ၍ ရိုက်နှိပ်ခြင်းဖြင့် ရှာဖွေမှုနှင့် အချက်အလက်စီမံခန့်ခွဲမှုကို ပိုမိုလွယ်ကူစေ၏။'
    ],
    starThresholds: ADV_STARS
  },
  {
    id: 'l30-numbers-reports',
    realmId: 'moonlit-pavilion',
    order: 30,
    titleEn: 'Reports, Dates & Figures',
    titleMy: 'အစီရင်ခံစာ၊ ရက်စွဲနှင့် ကိန်းဂဏန်းများ',
    subtitleEn: 'Digits, percentages, parentheses, and dates',
    subtitleMy: 'ရက်စွဲ၊ ရာခိုင်နှုန်း၊ ကွင်းစကွင်းပိတ်နှင့် ပုဒ်ဖြတ်များ',
    introTipEn: 'Reach accurately to the number row while keeping your base posture anchored on home row.',
    introTipMy: 'ဂဏန်းတန်းသို့ လှမ်းနှိပ်ပြီးတိုင်း မူလတန်းသို့ လက်ချောင်းများ ပြန်ချထားပါ။',
    newKeys: [],
    exercises: [
      '၂၀၂၆ ခုနှစ်၊ ၁၂ လပိုင်း ၂၂ ရက်နေ့တွင် ကျောင်းသား ၁၅၀ ဦး အနက် ၉၅% အောင်မြင်ခဲ့ကြသည်။',
      'နေ့စဉ် မိနစ် ၂၀ မှ ၃၀ အထိ (တစ်ပတ်လျှင် ၅ ရက်) ပုံမှန်လေ့ကျင့်ပါက ၁၀၀% တိုးတက်လာမည် ဖြစ်သည်။'
    ],
    starThresholds: ADV_STARS
  },
  {
    id: 'l31-endurance-garden',
    realmId: 'moonlit-pavilion',
    order: 31,
    titleEn: 'Moonlit Endurance Scroll',
    titleMy: 'လရောင် ရှည်လျားစာပိုဒ် လေ့ကျင့်ခန်း',
    subtitleEn: 'Sustained focus & calm accuracy across a full paragraph',
    subtitleMy: 'စာပိုဒ်ရှည်တွင် အာရုံစူးစိုက်မှုနှင့် တိကျမှု ထိန်းသိမ်းခြင်း',
    introTipEn: 'Stay relaxed, avoid tensing your shoulders, and keep mistakes corrected quickly when needed.',
    introTipMy: 'ပခုံးနှင့် လက်ကောက်ဝတ်များကို သက်သောင့်သက်သာထားပြီး အာရုံစူးစိုက်ကာ ဆက်တိုက်ရိုက်နှိပ်ပါ။',
    newKeys: [],
    exercises: [
      'ညချမ်းအချိန် လရောင်အောက်က ငြိမ်းချမ်းသော ကြာကန်ကြီးဘေးမှာ လေညင်းလေး တိုက်ခတ်နေပါသည်။ ရေပြင်ပေါ်တွင် ကြယ်ကလေးများ၏ အရိပ်လေးများ လင်းလက်နေပြီး ပိုးစုန်းကြူးလေးများကလည်း ဥယျာဉ်အနှံ့ ပျံသန်းနေကြ၏။ ထိုကဲ့သို့ အေးချမ်းသော ပတ်ဝန်းကျင်မျိုးတွင် မိမိ၏ အာရုံကို စုစည်း၍ မြန်မာစာလုံးလေးများကို စိတ်ရှည်ရှည် ရိုက်နှိပ်လေ့ကျင့်ခြင်းသည် စိတ်နှလုံးကိုလည်း ကြည်လင်အေးချမ်းစေပါသည်။'
    ],
    starThresholds: ADV_STARS
  },
  {
    id: 'l32-grand-mastery',
    realmId: 'moonlit-pavilion',
    order: 32,
    titleEn: 'Grand Lotus Mastery Trial',
    titleMy: 'ကြာပန်း နောက်ဆုံးအဆင့် ကျွမ်းကျင်မှုစာမေးပွဲ',
    subtitleEn: 'Stacked conjuncts, Kinzi, proverbs, digits & poetic prose',
    subtitleMy: 'ပါဠ်ဆင့်၊ ကင်းစီး၊ ဂဏန်းနှင့် အလင်္ကာစာပိုဒ် အစုံအလင်',
    introTipEn: 'This final scroll weaves together everything from all five realms. Breathe softly and enjoy your mastery!',
    introTipMy: 'နယ်ပယ်ငါးခုလုံးမှ သင်ယူခဲ့သမျှကို စုစည်းထားသော နောက်ဆုံးစာမေးပွဲ ဖြစ်ပါသည်။ အောင်မြင်ပါစေ။',
    newKeys: [],
    exercises: [
      'မင်္ဂလာပါ။ ဤနောက်ဆုံးစာပိုဒ်သည် မြန်မာယူနီကုဒ် လက်ကွက်၏ ဗျည်း၊ သရ၊ မေဒီယယ်၊ အသတ်၊ ပါဠ်ဆင့် (မေတ္တာ၊ သစ္စာ၊ ကမ္ဘာ၊ ဓမ္မ) နှင့် ကင်းစီး (အင်္ဂါ၊ သင်္ကြန်) အားလုံးကို စုစည်းထား၏။ ၂၀၂၆ ခုနှစ်တွင် ပညာဗဟုသုတများကို မျှဝေရင်း ၉၈% တိကျမှုဖြင့် အောင်မြင်စွာ ရိုက်နှိပ်နိုင်ပါစေကြောင်း ဆုမွန်ကောင်း တောင်းလိုက်ပါသည်။'
    ],
    starThresholds: ADV_STARS
  }
];

export function getLessonById(id: string): LessonDefinition | undefined {
  return LESSONS.find((l) => l.id === id);
}

export function getRealmById(id: RealmId): RealmDefinition | undefined {
  return REALMS.find((r) => r.id === id);
}

export function getNextLesson(currentId: string): LessonDefinition | undefined {
  const idx = LESSONS.findIndex((l) => l.id === currentId);
  if (idx < 0 || idx + 1 >= LESSONS.length) return undefined;
  return LESSONS[idx + 1];
}

export function isLessonUnlocked(
  lesson: LessonDefinition,
  progressLessons: Record<string, { stars: number }>,
  freeExplore: boolean
): boolean {
  if (freeExplore || lesson.order === 1) return true;
  const prev = LESSONS.find((l) => l.order === lesson.order - 1);
  if (!prev) return true;
  return (progressLessons[prev.id]?.stars ?? 0) >= 1;
}
