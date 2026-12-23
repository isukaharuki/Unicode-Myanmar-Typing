export type ThemeMode = 'light' | 'dark' | 'system';
export type UiLanguage = 'en' | 'my';
export type LayoutId = 'pyidaungsu-my3' | 'windows-visual' | 'unicode-logical';
export type InputMode = 'virtual' | 'os-ime';
export type AmbientMotionMode = 'full' | 'minimal' | 'off';
export type TypingFontPreference = 'noto-sans-myanmar' | 'pyidaungsu' | 'myanmar-text';

export type AvatarId =
  | 'lotus'
  | 'crescent'
  | 'lantern'
  | 'blossom'
  | 'star'
  | 'bamboo';

export type CustomSessionMode =
  | { kind: 'full' }
  | { kind: 'timed'; seconds: 60 | 180 | 300 }
  | { kind: 'syllables'; count: 20 | 50 | 100 };

export interface AppSettings {
  theme: ThemeMode;
  language: UiLanguage;
  layoutId: LayoutId;
  inputMode: InputMode;
  ambientMotion: AmbientMotionMode;
  typingFontSize: number; // 24..44
  typingFont: TypingFontPreference;
  freeExplore: boolean;
  showBreakdownStrip: boolean;
  showKeyboard: boolean;
  showFingerGuide: boolean;
  sfxEnabled: boolean;
  sfxVolume: number; // 0..1
  ambientEnabled: boolean; // default false
  ambientVolume: number; // 0..1
}

export interface Profile {
  id: string;
  name: string;
  avatarId: AvatarId;
  createdAt: string;
  lastActiveAt: string;
  settings: AppSettings;
}

export interface LessonProgress {
  stars: 0 | 1 | 2 | 3;
  bestWpm: number;
  bestSpm: number;
  bestAccuracy: number;
  attempts: number;
  lastPracticedAt: string;
}

export interface WeakKeyStat {
  hits: number;
  misses: number;
}

export interface SessionRecord {
  id: string;
  sourceType: 'lesson' | 'custom' | 'weak-keys';
  sourceId: string;
  title: string;
  completedAt: string;
  durationMs: number;
  wpm: number;
  cpm: number;
  spm: number;
  accuracy: number;
  uncorrectedErrors: number;
  totalKeystrokes: number;
  stars?: 0 | 1 | 2 | 3;
  layoutId: LayoutId;
}

export interface CustomParagraph {
  id: string;
  title: string;
  content: string;
  tags: string[];
  wordCount: number;
  syllableCount: number;
  createdAt: string;
  updatedAt: string;
  bestWpm: number;
  bestSpm: number;
  bestAccuracy: number;
  attempts: number;
  wasConvertedFromZawgyi?: boolean;
}

export interface ProfileProgress {
  lessons: Record<string, LessonProgress>;
  sessions: SessionRecord[];
  customParagraphs: CustomParagraph[];
  weakKeys: Record<string, WeakKeyStat>;
  totalKeystrokes: number;
  totalMinutes: number;
  streakDays: number;
  lastStreakDate: string | null; // YYYY-MM-DD local date
}

export interface StoreData {
  schemaVersion: 1;
  activeProfileId: string;
  profiles: Profile[];
  progressByProfile: Record<string, ProfileProgress>;
}

export interface ImportedFileResult {
  canceled: boolean;
  fileName?: string;
  content?: string;
  error?: string;
}

export interface BackupResult {
  canceled: boolean;
  filePath?: string;
  profile?: Profile;
  progress?: ProfileProgress;
  error?: string;
}

export interface RecordSessionPayload {
  profileId: string;
  session: Omit<SessionRecord, 'id'>;
  lessonId?: string;
  customParagraphId?: string;
  weakKeyDeltas: Record<string, WeakKeyStat>;
}

export interface CreateProfilePayload {
  name: string;
  avatarId: AvatarId;
}

export interface UpdateProfilePayload {
  id: string;
  name?: string;
  avatarId?: AvatarId;
}

export interface SaveCustomParagraphPayload {
  profileId: string;
  id?: string;
  title: string;
  content: string;
  tags: string[];
  wordCount: number;
  syllableCount: number;
  wasConvertedFromZawgyi?: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  language: 'en',
  layoutId: 'pyidaungsu-my3',
  inputMode: 'virtual',
  ambientMotion: 'full',
  typingFontSize: 32,
  typingFont: 'noto-sans-myanmar',
  freeExplore: false,
  showBreakdownStrip: true,
  showKeyboard: true,
  showFingerGuide: true,
  sfxEnabled: true,
  sfxVolume: 0.45,
  ambientEnabled: false,
  ambientVolume: 0.2
};

export const STARTER_CUSTOM_PARAGRAPHS: Omit<CustomParagraph, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'starter-moonlit-pond',
    title: 'လရောင်အောက်က ကြာကန် (Moonlit Lotus Pond)',
    content:
      'ညချမ်းအချိန်မှာ လရောင်သည် ကြာကန်ရေပြင်ပေါ်သို့ ငြိမ်းချမ်းစွာ ကျရောက်နေသည်။ လေညင်းလေး တိုက်ခတ်လိုက်တိုင်း ကြာပန်းရနံ့သင်းသင်းက စိတ်နှလုံးကို အေးချမ်းစေသည်။ စာလုံးတစ်လုံးချင်းစီကို စိတ်ရှည်ရှည်နှင့် မှန်ကန်စွာ လေ့ကျင့်ရင်း မြန်မာယူနီကုဒ် လက်ကွက်ကို ကျွမ်းကျင်လာပါလိမ့်မည်။',
    tags: ['peaceful', 'beginner-friendly'],
    wordCount: 17,
    syllableCount: 116,
    bestWpm: 0,
    bestSpm: 0,
    bestAccuracy: 0,
    attempts: 0
  },
  {
    id: 'starter-morning-cloud',
    title: 'မနက်ခင်း တိမ်တိုက်ဥယျာဉ် (Morning Cloud Garden)',
    content:
      'နံနက်ခင်း နေရောင်ခြည်နွေးနွေးလေး ပေါ်ထွက်လာသောအခါ တောင်တန်းများကြားမှ တိမ်တိုက်ဖြူဖြူလေးများ ဖြည်းဖြည်းချင်း လွင့်မျောသွားကြသည်။ ငှက်ကလေးများ၏ သာယာသော တေးသံကို နားထောင်ရင်း နေ့သစ်တစ်ခုကို အေးချမ်းပျော်ရွှင်စွာ စတင်လိုက်ကြပါစို့။',
    tags: ['nature', 'prose'],
    wordCount: 14,
    syllableCount: 89,
    bestWpm: 0,
    bestSpm: 0,
    bestAccuracy: 0,
    attempts: 0
  },
  {
    id: 'starter-bilingual-notes',
    title: 'Unicode Typing Notes (Mixed EN / MY)',
    content:
      'Myanmar Unicode စံနှုန်းဖြင့် စာရိုက်ရာတွင် ၂၀၂၆ ခုနှစ်၌ အဆင်ပြေလွယ်ကူစွာ အသုံးပြုနိုင်ပါသည်။ နေ့စဉ် ၁၅ မိနစ်ခန့် လေ့ကျင့်ပါက Accuracy ၉၅% အထက်သို့ အလွယ်တကူ ရောက်ရှိနိုင်ပြီး စာရိုက်နှုန်းလည်း တိုးတက်လာမည် ဖြစ်ပါသည်။',
    tags: ['mixed', 'unicode'],
    wordCount: 20,
    syllableCount: 110,
    bestWpm: 0,
    bestSpm: 0,
    bestAccuracy: 0,
    attempts: 0
  },
  {
    id: 'starter-beginner-warmup',
    title: 'မနက်ခင်း အခြေခံ လက်နွေးလေ့ကျင့်ခန်း (Beginner Warm-Up)',
    content:
      'မင်္ဂလာပါ။ ဒီနေ့ စိတ်အေးအေးထားပြီး စာရိုက်လေ့ကျင့်ကြပါစို့။ ဖြည်းဖြည်းနှင့် မှန်မှန် ရိုက်နှိပ်ခြင်းဖြင့် လက်ချောင်းများ သွက်လက်လာပါမည်။ အသုံးများသော ကေ၊ မေ၊ သေ၊ ကြေ၊ မြေ၊ သင့်၊ န့်၊ သုံး၊ ပုံ စသည့် စာလုံးများကို နေ့စဉ် ပြန်လည်လေ့ကျင့်ပေးပါ။',
    tags: ['beginner', 'warmup'],
    wordCount: 23,
    syllableCount: 97,
    bestWpm: 0,
    bestSpm: 0,
    bestAccuracy: 0,
    attempts: 0
  },
  {
    id: 'starter-daily-conversation',
    title: 'လက်ဖက်ရည်ဆိုင် စကားစမြည် (Daily Conversation)',
    content:
      'မင်္ဂလာပါ ကိုအောင်၊ ဒီနေ့ မနက်ခင်း ရာသီဥတုက သိပ်သာယာတာပဲနော်။ ဟုတ်ပါတယ်၊ လေညင်းလေး တိုက်နေလို့ လမ်းလျှောက်ရတာ အရမ်းအဆင်ပြေတယ်။ လက်ဖက်ရည် ချိုဆိမ့် တစ်ခွက်နဲ့ မုန့်ဟင်းခါး တစ်ပွဲလောက် အတူသောက်ပြီးမှ ရုံးကို သွားကြရအောင်။ ကောင်းတာပေါ့၊ အခု နံနက် ၇ နာရီ ၃၀ မိနစ်ပဲ ရှိသေးတော့ အချိန်အများကြီး ကျန်ပါသေးတယ်။',
    tags: ['daily', 'conversation'],
    wordCount: 29,
    syllableCount: 131,
    bestWpm: 0,
    bestSpm: 0,
    bestAccuracy: 0,
    attempts: 0
  },
  {
    id: 'starter-myanmar-proverbs',
    title: 'မြန်မာ့ပညာရှိ စကားပုံများ (Myanmar Proverbs)',
    content:
      'ပညာရွှေအိုး လူမခိုး။ အချိန်နှင့် ဒီရေသည် လူကို မစောင့်။ စိတ်ရှည်လက်ရှည် လေ့လာပါက မဖြစ်နိုင်သော အရာမရှိပေ။ ဖြည်းဖြည်းနှင့် မှန်မှန် သွားလျှင် ပန်းတိုင်သို့ မုချရောက်ရှိမည် ဖြစ်၏။ ဇွဲ၊ လုံ့လ၊ ဝီရိယတို့ဖြင့် မိမိရည်မှန်းချက်ကို မဆုတ်မနစ် ဆက်လက်ကြိုးစားကြပါ။',
    tags: ['proverbs', 'wisdom'],
    wordCount: 22,
    syllableCount: 111,
    bestWpm: 0,
    bestSpm: 0,
    bestAccuracy: 0,
    attempts: 0
  },
  {
    id: 'starter-lantern-story',
    title: 'မီးပုံးရွာလေး၏ ညချမ်း (Lantern Village Story)',
    content:
      'မြစ်ကမ်းဘေးက ရွာလေးတစ်ရွာမှာ ညနေစောင်းချိန်ရောက်တိုင်း အိမ်တိုင်းက မီးပုံးဝါဝါလေးများကို ထွန်းညှိလေ့ရှိကြသည်။ မြစ်ရေပြင်ပေါ်တွင် ထိုမီးပုံးရောင်များ ဟပ်ထိုးကာ ကြယ်ကလေးများ ကြွေကျနေသကဲ့သို့ လှပနေ၏။ ရွာသားများသည် နေ့စဉ်အလုပ်တာဝန်များ ပြီးဆုံးချိန်၌ ဘုရားကျောင်းဝင်းအတွင်း စုဝေးကြပြီး နွေးထွေးသော စကားလုံးများဖြင့် တစ်နေ့တာအကြောင်းအရာများကို မျှဝေကြသည်။ ထိုကဲ့သို့ ငြိမ်းချမ်းသော အလေ့အထလေးများသည် စိတ်နှလုံးကို အမှန်တကယ် ကြည်လင်အေးချမ်းစေပါသည်။',
    tags: ['story', 'nature'],
    wordCount: 27,
    syllableCount: 175,
    bestWpm: 0,
    bestSpm: 0,
    bestAccuracy: 0,
    attempts: 0
  },
  {
    id: 'starter-office-letter',
    title: 'ရုံးသုံး အကြောင်းကြားစာ (Formal Office Letter)',
    content:
      'လေးစားအပ်ပါသော အဖွဲ့ဝင်များခင်ဗျာ။ ၂၀၂၆ ခုနှစ်၊ ၁၂ လပိုင်း ၂၈ ရက်နေ့ နံနက် ၉ နာရီတွင် အထူးအစည်းအဝေးတစ်ရပ်ကို ရုံးချုပ်အစည်းအဝေးခန်းမ၌ ကျင်းပပြုလုပ်မည် ဖြစ်ပါကြောင်း အသိပေးအကြောင်းကြားအပ်ပါသည်။ အစည်းအဝေးတွင် လာမည့်နှစ် စီမံကိန်းများနှင့် လုပ်ငန်းစဉ်များကို ဆွေးနွေးမည်ဖြစ်၍ မိမိတို့ဌာနအလိုက် အစီရင်ခံစာများကို ကြိုတင်ပြင်ဆင်၍ တက်ရောက်ပေးပါရန် မေတ္တာရပ်ခံအပ်ပါသည်။ လေးစားစွာဖြင့်၊ စီမံခန့်ခွဲရေးဌာန။',
    tags: ['office', 'formal'],
    wordCount: 28,
    syllableCount: 183,
    bestWpm: 0,
    bestSpm: 0,
    bestAccuracy: 0,
    attempts: 0
  },
  {
    id: 'starter-news-numbers-report',
    title: 'ပညာရေးနှင့် ကိန်းဂဏန်း အစီရင်ခံစာ (News & Numbers Report)',
    content:
      '၂၀၂၆ ခုနှစ် စာရင်းအချက်အလက်များအရ မြန်မာယူနီကုဒ် လက်ကွက်လေ့ကျင့်သူ ၁,၂၅၀ ဦး အနက် ၉၂% သည် တစ်လအတွင်း တိကျမှု ၉၅% အထက်သို့ ရောက်ရှိခဲ့ကြသည်။ နေ့စဉ် မိနစ် ၂၀ မှ ၃၀ အထိ (တစ်ပတ်လျှင် ၅ ရက်) ပုံမှန်လေ့ကျင့်သူများသည် ပျမ်းမျှ SPM ၂၄ မှ ၃၈ အထိ တိုးတက်လာကြောင်း မှတ်တမ်းများအရ သိရှိရပါသည်။',
    tags: ['news', 'numbers'],
    wordCount: 34,
    syllableCount: 139,
    bestWpm: 0,
    bestSpm: 0,
    bestAccuracy: 0,
    attempts: 0
  },
  {
    id: 'starter-mixed-tech-notes',
    title: 'Desktop Typing Tips (Mixed EN / MY Tech Notes)',
    content:
      'Moonlit Lotus Myanmar Typing တွင် Ctrl+Space နှိပ်၍ English နှင့် Myanmar အကြား လွယ်ကူစွာ ပြောင်းလဲနိုင်ပါသည်။ အမှားရိုက်မိပါက အနီရောင်ပြပြီး Backspace ဖြင့် ရှင်းလင်းနိုင်သည့်အပြင် Profiles & Analytics Hall မှတစ်ဆင့် JSON Backup ကို export သို့မဟုတ် import ပြုလုပ်၍ သိမ်းဆည်းထားနိုင်ပါသည်။ နေ့စဉ် Practice ပြုလုပ်ရင်း Accuracy 98% နှင့် SPM 35+ ရည်မှန်းချက်ကို အရောက်လှမ်းကြပါစို့။',
    tags: ['mixed', 'tech'],
    wordCount: 41,
    syllableCount: 226,
    bestWpm: 0,
    bestSpm: 0,
    bestAccuracy: 0,
    attempts: 0
  }
];
