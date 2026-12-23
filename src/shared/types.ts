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
    wordCount: 16,
    syllableCount: 79,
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
    wordCount: 13,
    syllableCount: 68,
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
    wordCount: 22,
    syllableCount: 66,
    bestWpm: 0,
    bestSpm: 0,
    bestAccuracy: 0,
    attempts: 0
  }
];
