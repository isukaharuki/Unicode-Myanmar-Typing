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
      'ညချမ်းအချိန်မှာ လရောင်သည် ကြာကန်ရေပြင်ပေါ်သို့ ငြိမ်းချမ်းစွာ ကျရောက်နေသည်။ လေညင်းလေး တိုက်ခတ်လိုက်တိုင်း ကြာပန်းရနံ့သင်းသင်းက စိတ်နှလုံးကို အေးချမ်းစေသည်။ စာလုံးတစ်လုံးချင်းစီကို စိတ်ရှည်ရှည်နှင့် မှန်ကန်စွာ လေ့ကျင့်ရင်း မြန်မာယူနီကုဒ် လက်ကွက်ကို ကျွမ်းကျင်လာပါလိမ့်မည်။ ကန်စပ်တစ်လျှောက်ရှိ ဝါးရုံပင်များက ညလေပြေနှင့်အတူ တိုးတိုးညင်ညင် လှုပ်ရှားနေကြပြီး ရေမျက်နှာပြင်ထက်တွင် လမင်းကြီး၏ အရိပ်ကလေး တဖျတ်ဖျတ် လင်းလက်နေ၏။ အဝေးဆီမှ ပိုးစုန်းကြူးလေးများကလည်း ကြာပန်းဖြူများကြား၌ မီးပွားလေးများသဖွယ် ဖြည်းညင်းစွာ ပျံသန်းနေကြသည်။ ထိုကဲ့သို့ ဆိတ်ငြိမ်အေးချမ်းသော အချိန်လေးတွင် မိမိ၏ ပခုံးနှင့် လက်ကောက်ဝတ်များကို သက်သောင့်သက်သာ ဖြေလျှော့ထားပါ။ အမြန်နှုန်းကို အတင်းအကြပ် လိုက်မမှီဘဲ ခလုတ်တစ်ချက်ချင်းစီ၏ နေရာမှန်ကိုသာ အာရုံစိုက်၍ ရိုက်နှိပ်လေ့ကျင့်ပါက လက်ချောင်းများ၏ မှတ်ဉာဏ်သည် တဖြည်းဖြည်း ခိုင်မာလာမည် ဖြစ်ပါသည်။',
    tags: ['peaceful', 'beginner-friendly'],
    wordCount: 53,
    syllableCount: 343,
    bestWpm: 0,
    bestSpm: 0,
    bestAccuracy: 0,
    attempts: 0
  },
  {
    id: 'starter-morning-cloud',
    title: 'မနက်ခင်း တိမ်တိုက်ဥယျာဉ် (Morning Cloud Garden)',
    content:
      'နံနက်ခင်း နေရောင်ခြည်နွေးနွေးလေး ပေါ်ထွက်လာသောအခါ တောင်တန်းများကြားမှ တိမ်တိုက်ဖြူဖြူလေးများ ဖြည်းဖြည်းချင်း လွင့်မျောသွားကြသည်။ ငှက်ကလေးများ၏ သာယာသော တေးသံကို နားထောင်ရင်း နေ့သစ်တစ်ခုကို အေးချမ်းပျော်ရွှင်စွာ စတင်လိုက်ကြပါစို့။ မြက်ခင်းစိမ်းလေးများပေါ်တွင် တွဲခိုနေသော နှင်းစက်ကလေးများက မနက်ခင်းအလင်းရောင်အောက်၌ စိန်ပွင့်လေးများကဲ့သို့ တောက်ပနေကြ၏။ ဥယျာဉ်ထောင့်ရှိ ရေနွေးကြမ်းပန်းကန်လေးမှ မွှေးပျံ့သော အငွေ့များ လွင့်တက်လာပြီး ခန္ဓာကိုယ်နှင့် စိတ်နှလုံးကို လန်းဆန်းနွေးထွေးစေပါသည်။ ယနေ့မနက်တွင် အလျင်မလိုဘဲ လက်ချောင်းဆယ်ချောင်းလုံးကို မူလတန်းနေရာ၌ ညင်သာစွာ တင်ထားကာ စည်းချက်မှန်မှန် လေ့ကျင့်ခန်းကို စတင်ကြပါစို့။ တိမ်လွှာများကဲ့သို့ ကြည်လင်သန့်ရှင်းသော စိတ်ဖြင့် တစ်နေ့တာကို ပျော်ရွှင်စွာ ဖြတ်သန်းလိုက်ပါ။',
    tags: ['nature', 'prose'],
    wordCount: 43,
    syllableCount: 285,
    bestWpm: 0,
    bestSpm: 0,
    bestAccuracy: 0,
    attempts: 0
  },
  {
    id: 'starter-bilingual-notes',
    title: 'Unicode Typing Notes (Mixed EN / MY)',
    content:
      'Myanmar Unicode စံနှုန်းဖြင့် စာရိုက်ရာတွင် ၂၀၂၆ ခုနှစ်၌ အဆင်ပြေလွယ်ကူစွာ အသုံးပြုနိုင်ပါသည်။ နေ့စဉ် ၁၅ မိနစ်ခန့် လေ့ကျင့်ပါက Accuracy ၉၅% အထက်သို့ အလွယ်တကူ ရောက်ရှိနိုင်ပြီး စာရိုက်နှုန်းလည်း တိုးတက်လာမည် ဖြစ်ပါသည်။ Mixed EN / MY စာပိုဒ်များ ရိုက်နှိပ်သည့်အခါ Ctrl+Space ခလုတ်ကို နှိပ်၍ English နှင့် Myanmar layout အကြား ချက်ချင်း ပြောင်းလဲနိုင်ပါသည်။ Unicode တွင် စာလုံးများကို Logical Order ဖြင့် သိမ်းဆည်းထားသောကြောင့် Search, Sort နှင့် Copy-Paste ပြုလုပ်ရာတွင် မည်သည့် Device ၌မဆို ပုံစံမပျက် မှန်ကန်စွာ ပြသပေးနိုင်ပါသည်။ ထို့အပြင် နေ့စဉ် Practice Log ကို စစ်ဆေးရင်း မိမိ၏ WPM, SPM နှင့် Accuracy တိုးတက်မှုကို မှတ်တမ်းတင်ထားပါ။',
    tags: ['mixed', 'unicode'],
    wordCount: 67,
    syllableCount: 340,
    bestWpm: 0,
    bestSpm: 0,
    bestAccuracy: 0,
    attempts: 0
  },
  {
    id: 'starter-beginner-warmup',
    title: 'မနက်ခင်း အခြေခံ လက်နွေးလေ့ကျင့်ခန်း (Beginner Warm-Up)',
    content:
      'မင်္ဂလာပါ။ ဒီနေ့ စိတ်အေးအေးထားပြီး စာရိုက်လေ့ကျင့်ကြပါစို့။ ဖြည်းဖြည်းနှင့် မှန်မှန် ရိုက်နှိပ်ခြင်းဖြင့် လက်ချောင်းများ သွက်လက်လာပါမည်။ အသုံးများသော ကေ၊ မေ၊ သေ၊ ကြေ၊ မြေ၊ သင့်၊ န့်၊ သုံး၊ ပုံ စသည့် စာလုံးများကို နေ့စဉ် ပြန်လည်လေ့ကျင့်ပေးပါ။ အထူးသဖြင့် သဝေထိုး ေ ကို ဗျည်းရှေ့မှ အရင်ရိုက်ပြီး ကျန်သရများဖြစ်သော ိ၊ ီ၊ ု၊ ူ၊ ဲ၊ ံ၊ ့၊ း တို့ကို ဗျည်းနောက်မှ ဆက်ရိုက်ရန် မှတ်သားထားပါ။ ထို့နောက် ကောင်း၊ မြတ်၊ ငြိမ်း၊ ချမ်း၊ ပျော်၊ ရွှင်၊ ကျေး၊ ဇူး၊ ချစ်၊ ခင်၊ စိတ်၊ ရှည် စသည့် စာလုံးများကို တစ်လုံးချင်းစီ သေချာစွာ ရိုက်နှိပ်ကြည့်ပါ။ မြန်မြန်ရိုက်ဖို့ထက် ခလုတ်မမှားဘဲ စည်းချက်ညီညီ ရိုက်နိုင်ဖို့ကိုသာ အမြဲဦးစားပေးပါက ရက်အနည်းငယ်အတွင်း လက်ကွက်ပိုမိုချောမွေ့လာပါလိမ့်မည်။',
    tags: ['beginner', 'warmup'],
    wordCount: 67,
    syllableCount: 278,
    bestWpm: 0,
    bestSpm: 0,
    bestAccuracy: 0,
    attempts: 0
  },
  {
    id: 'starter-daily-conversation',
    title: 'လက်ဖက်ရည်ဆိုင် စကားစမြည် (Daily Conversation)',
    content:
      'မင်္ဂလာပါ ကိုအောင်၊ ဒီနေ့ မနက်ခင်း ရာသီဥတုက သိပ်သာယာတာပဲနော်။ ဟုတ်ပါတယ်၊ လေညင်းလေး တိုက်နေလို့ လမ်းလျှောက်ရတာ အရမ်းအဆင်ပြေတယ်။ လက်ဖက်ရည် ချိုဆိမ့် တစ်ခွက်နဲ့ မုန့်ဟင်းခါး တစ်ပွဲလောက် အတူသောက်ပြီးမှ ရုံးကို သွားကြရအောင်။ ကောင်းတာပေါ့၊ အခု နံနက် ၇ နာရီ ၃၀ မိနစ်ပဲ ရှိသေးတော့ အချိန်အများကြီး ကျန်ပါသေးတယ်။ စားပွဲထိုးလေးရေ၊ လက်ဖက်ရည် ချိုဆိမ့် နှစ်ခွက်နဲ့ မုန့်ဟင်းခါး အကြော်စုံပါ နှစ်ပွဲ ပေးပါဦးနော်။ ကိုအောင်ရေ၊ ဒီတစ်ပတ်ထဲမှာ ရုံးက စီမံကိန်းအသစ်အတွက် စာရွက်စာတမ်းတွေ ပြင်ဆင်ပြီးပြီလား။ တော်တော်များများ ပြီးနေပါပြီ၊ မြန်မာယူနီကုဒ် လက်ကွက်ကို နေ့တိုင်း လေ့ကျင့်နေတော့ အစီရင်ခံစာတွေ ရိုက်ရတာ အရင်ကထက် အများကြီး ပိုမြန်လာတယ်။ အားကျလိုက်တာဗျာ၊ ကျွန်တော်လည်း ဒီနေ့ညနေကစပြီး နေ့တိုင်း မိနစ် ၂၀ လောက် အချိန်ပေးပြီး လေ့ကျင့်တော့မယ်။ အရမ်းကောင်းတဲ့ အကြံပါပဲ၊ နှစ်ယောက်အတူ တိုးတက်မှုမှတ်တမ်းလေးတွေ ပြန်မျှဝေကြတာပေါ့။ အေးဆေးစားသောက်ပြီးရင် ၈ နာရီ ၁၅ မိနစ်လောက်မှ ရုံးဘက်ကို လမ်းလျှောက်သွားကြမယ်နော်။ ဟုတ်ကဲ့၊ ဒီမနက်ခင်း စကားဝိုင်းလေးက တကယ်ကို နွေးထွေးပြီး စိတ်ချမ်းသာစရာ ကောင်းလိုက်တာဗျာ။',
    tags: ['daily', 'conversation'],
    wordCount: 82,
    syllableCount: 409,
    bestWpm: 0,
    bestSpm: 0,
    bestAccuracy: 0,
    attempts: 0
  },
  {
    id: 'starter-myanmar-proverbs',
    title: 'မြန်မာ့ပညာရှိ စကားပုံများ (Myanmar Proverbs)',
    content:
      'ပညာရွှေအိုး လူမခိုး။ အချိန်နှင့် ဒီရေသည် လူကို မစောင့်။ စိတ်ရှည်လက်ရှည် လေ့လာပါက မဖြစ်နိုင်သော အရာမရှိပေ။ ဖြည်းဖြည်းနှင့် မှန်မှန် သွားလျှင် ပန်းတိုင်သို့ မုချရောက်ရှိမည် ဖြစ်၏။ ဇွဲ၊ လုံ့လ၊ ဝီရိယတို့ဖြင့် မိမိရည်မှန်းချက်ကို မဆုတ်မနစ် ဆက်လက်ကြိုးစားကြပါ။ တစ်နေ့တစ်လံ ပုဂံဘယ်ပြေးမလဲ ဆိုသည့်အတိုင်း နေ့စဉ် အနည်းငယ်မျှ မပျက်မကွက် လေ့ကျင့်ခြင်းသည် ကြီးမားသော အောင်မြင်မှုကို ဖန်တီးပေးနိုင်၏။ မသိလျှင် မေး၊ မစင်လျှင် ဆေး၊ အမှားကို သင်ခန်းစာယူ၍ အမြဲတမ်း ပြင်ဆင်တိုးတက်အောင် နေထိုင်သင့်ပေသည်။ ညီညွတ်ခြင်းသည် အင်အားဖြစ်၏။ ဆရာကောင်းတပည့် ပန်းကောင်းပန်။ မိတ်ဆွေကောင်းသည် အရေးကြုံလျှင် သိသာ၏။ နှုတ်ချိုလျှင် လျှိုတစ်ပါး ဆိုသကဲ့သို့ ယဉ်ကျေးသိမ်မွေ့သော စကားလုံးများသည် လူအချင်းချင်းကြား နွေးထွေးမှုနှင့် နားလည်မှုကို တိုးပွားစေပါသည်။ ဤစကားပုံများသည် ဘိုးဘွားတို့၏ ဘဝအတွေ့အကြုံမှ ပေါ်ထွက်လာသော တန်ဖိုးမဖြတ်နိုင်သည့် လမ်းညွှန်ချက်များ ဖြစ်သဖြင့် စိတ်နှလုံးထဲတွင် စွဲမြဲစွာ မှတ်သား၍ ကျင့်သုံးကြပါစို့။',
    tags: ['proverbs', 'wisdom'],
    wordCount: 68,
    syllableCount: 374,
    bestWpm: 0,
    bestSpm: 0,
    bestAccuracy: 0,
    attempts: 0
  },
  {
    id: 'starter-lantern-story',
    title: 'မီးပုံးရွာလေး၏ ညချမ်း (Lantern Village Story)',
    content:
      'မြစ်ကမ်းဘေးက ရွာလေးတစ်ရွာမှာ ညနေစောင်းချိန်ရောက်တိုင်း အိမ်တိုင်းက မီးပုံးဝါဝါလေးများကို ထွန်းညှိလေ့ရှိကြသည်။ မြစ်ရေပြင်ပေါ်တွင် ထိုမီးပုံးရောင်များ ဟပ်ထိုးကာ ကြယ်ကလေးများ ကြွေကျနေသကဲ့သို့ လှပနေ၏။ ရွာသားများသည် နေ့စဉ်အလုပ်တာဝန်များ ပြီးဆုံးချိန်၌ ဘုရားကျောင်းဝင်းအတွင်း စုဝေးကြပြီး နွေးထွေးသော စကားလုံးများဖြင့် တစ်နေ့တာအကြောင်းအရာများကို မျှဝေကြသည်။ ထိုကဲ့သို့ ငြိမ်းချမ်းသော အလေ့အထလေးများသည် စိတ်နှလုံးကို အမှန်တကယ် ကြည်လင်အေးချမ်းစေပါသည်။ ဘုရားကျောင်းဝင်းထဲရှိ ညောင်ပင်ကြီးအောက်တွင် သက်ကြီးရွယ်အိုများက ကလေးငယ်များအား ရှေးဟောင်းပုံပြင်များနှင့် ရိုးရာစကားပုံများကို ပြောပြလေ့ရှိကြ၏။ မီးပုံးရောင်နွေးနွေးအောက်၌ ကလေးများ၏ ရယ်မောသံလေးများက ညလေပြေနှင့်အတူ တစ်ရွာလုံးသို့ ပျံ့လွင့်နေသည်။ မြစ်တစ်ဖက်ကမ်းမှ လှေကလေးများသည်လည်း အဝေးက မီးအလင်းရောင်ကို ကြည့်၍ စိတ်အေးလက်အေး ဆိပ်ကမ်းဆီသို့ ဖြည်းညင်းစွာ ဆိုက်ကပ်လာကြ၏။ တစ်ရွာလုံးတွင် အလောတကြီး မရှိဘဲ တစ်ဦးနှင့်တစ်ဦး ကူညီဖေးမကြသဖြင့် ထိုရွာလေးသည် မြို့ကြီးပြကြီးများထက်ပင် ပိုမိုနွေးထွေးလှပနေသည်။ ညဉ့်နက်လာသည်နှင့်အမျှ အဘိုးအဘွားများက မိမိတို့၏ အိမ်လေးများသို့ ပြန်ကြပြီး မီးပုံးလေးများကို အသာအယာ ငြှိမ်းသတ်ကာ နက်ဖြန်ခါ မနက်ခင်းအသစ်အတွက် အေးချမ်းစွာ အနားယူကြသည်။ ထိုညချမ်းလေးသည် မည်သည့်အခါမျှ မမေ့နိုင်သော လှပသည့် အမှတ်တရတစ်ခုအဖြစ် လာရောက်လည်ပတ်သူတိုင်း၏ နှလုံးသားထဲ၌ အစဉ်အမြဲ ထွန်းလင်းကျန်ရစ်နေပါတော့သည်။',
    tags: ['story', 'nature'],
    wordCount: 78,
    syllableCount: 516,
    bestWpm: 0,
    bestSpm: 0,
    bestAccuracy: 0,
    attempts: 0
  },
  {
    id: 'starter-office-letter',
    title: 'ရုံးသုံး အကြောင်းကြားစာ (Formal Office Letter)',
    content:
      'လေးစားအပ်ပါသော အဖွဲ့ဝင်များခင်ဗျာ။ ၂၀၂၆ ခုနှစ်၊ ၁၂ လပိုင်း ၂၈ ရက်နေ့ နံနက် ၉ နာရီတွင် အထူးအစည်းအဝေးတစ်ရပ်ကို ရုံးချုပ်အစည်းအဝေးခန်းမ၌ ကျင်းပပြုလုပ်မည် ဖြစ်ပါကြောင်း အသိပေးအကြောင်းကြားအပ်ပါသည်။ အစည်းအဝေးတွင် လာမည့်နှစ် စီမံကိန်းများနှင့် လုပ်ငန်းစဉ်များကို ဆွေးနွေးမည်ဖြစ်၍ မိမိတို့ဌာနအလိုက် အစီရင်ခံစာများကို ကြိုတင်ပြင်ဆင်၍ တက်ရောက်ပေးပါရန် မေတ္တာရပ်ခံအပ်ပါသည်။ လက်ရှိဆောင်ရွက်လျက်ရှိသော လုပ်ငန်းများ၏ တိုးတက်မှုအခြေအနေ၊ ပြီးစီးမှုရာခိုင်နှုန်း၊ ကြုံတွေ့ရသည့် အခက်အခဲများနှင့် အကြံပြုချက်များကိုလည်း တိကျပြည့်စုံစွာ ဖော်ပြပါရှိရန် လိုအပ်ပါသည်။ အစည်းအဝေးမှတ်တမ်းနှင့် သက်ဆိုင်ရာ စာရွက်စာတမ်းများကို ၂၀၂၆ ခုနှစ်၊ ၁၂ လပိုင်း ၂၆ ရက်နေ့ ညနေ ၄ နာရီမတိုင်မီ စီမံခန့်ခွဲရေးဌာန၏ အီးမေးလ်လိပ်စာသို့ ပေးပို့ပေးပါရန် ထပ်မံအသိပေးအပ်ပါသည်။ အစည်းအဝေးတက်ရောက်မည့် အဖွဲ့ဝင်များအနေဖြင့် သတ်မှတ်ချိန်ထက် ၁၀ မိနစ် ကြိုတင်ရောက်ရှိပြီး တက်ရောက်မှုစာရင်းတွင် လက်မှတ်ရေးထိုးပေးကြပါရန် ပန်ကြားအပ်ပါသည်။ နယ်ရုံးခွဲများမှ တာဝန်ရှိသူများအတွက် အွန်လိုင်းဗီဒီယိုအစည်းအဝေးလင့်ခ်ကို အစည်းအဝေးမစတင်မီ တစ်နာရီအလိုတွင် သီးခြားပေးပို့သွားမည် ဖြစ်ပါသည်။ အချိန်မီ ပူးပေါင်းဆောင်ရွက်ပေးကြပါသော ဌာနအသီးသီးမှ လုပ်ဖော်ကိုင်ဖက်များအားလုံးကို အထူးကျေးဇူးတင်ရှိပါကြောင်းနှင့် လိုအပ်သည်များ ရှိပါက ရုံးချိန်အတွင်း ဆက်သွယ်မေးမြန်းနိုင်ပါကြောင်း အသိပေးအပ်ပါသည်။ လေးစားစွာဖြင့်၊ စီမံခန့်ခွဲရေးဌာန။',
    tags: ['office', 'formal'],
    wordCount: 80,
    syllableCount: 556,
    bestWpm: 0,
    bestSpm: 0,
    bestAccuracy: 0,
    attempts: 0
  },
  {
    id: 'starter-news-numbers-report',
    title: 'ပညာရေးနှင့် ကိန်းဂဏန်း အစီရင်ခံစာ (News & Numbers Report)',
    content:
      '၂၀၂၆ ခုနှစ် စာရင်းအချက်အလက်များအရ မြန်မာယူနီကုဒ် လက်ကွက်လေ့ကျင့်သူ ၁,၂၅၀ ဦး အနက် ၉၂% သည် တစ်လအတွင်း တိကျမှု ၉၅% အထက်သို့ ရောက်ရှိခဲ့ကြသည်။ နေ့စဉ် မိနစ် ၂၀ မှ ၃၀ အထိ (တစ်ပတ်လျှင် ၅ ရက်) ပုံမှန်လေ့ကျင့်သူများသည် ပျမ်းမျှ SPM ၂၄ မှ ၃၈ အထိ တိုးတက်လာကြောင်း မှတ်တမ်းများအရ သိရှိရပါသည်။ အထူးသဖြင့် အခြေခံအဆင့်မှ စတင်လေ့လာသူ ၄၈၀ ဦးတွင် ပထမ ၁၄ ရက်အတွင်း အမှားနှုန်း ၁၂.၄% မှ ၄.၁% အထိ သိသာစွာ လျော့ကျသွားခဲ့၏။ အလယ်အလတ်အဆင့်ရှိ သင်တန်းသား ၅၂၀ ဦးသည် ပါဠ်ဆင့်နှင့် ကင်းစီးပါဝင်သော စာပိုဒ်များတွင် SPM ၃၁ နှင့် တိကျမှု ၉၆.၈% ကို ရရှိခဲ့ကြပြီး အဆင့်မြင့်တန်း ၂၅၀ ဦးအနက် ၁၈၅ ဦးမှာ SPM ၄၂ အထက်သို့ ရောက်ရှိနိုင်ခဲ့ပါသည်။ စစ်တမ်းဖြေဆိုသူ ၈၉% က နေ့စဉ် ပုံမှန်လေ့ကျင့်ခြင်းသည် အထိရောက်ဆုံး ဖြစ်ကြောင်း မှတ်ချက်ပြုထားကြသည်။ နောင်နှစ် ၂၀၂၇ ခုနှစ်တွင် လေ့ကျင့်သူဦးရေ ၂,၅၀၀ ဦးအထိ တိုးချဲ့သွားရန်နှင့် စာပိုဒ်အသစ် ၅၀ ခု ထပ်မံဖြည့်စွက်သွားရန် စီစဉ်ထားကြောင်း အစီရင်ခံစာ၌ ဖော်ပြထားပါသည်။',
    tags: ['news', 'numbers'],
    wordCount: 94,
    syllableCount: 413,
    bestWpm: 0,
    bestSpm: 0,
    bestAccuracy: 0,
    attempts: 0
  },
  {
    id: 'starter-mixed-tech-notes',
    title: 'Desktop Typing Tips (Mixed EN / MY Tech Notes)',
    content:
      'Moonlit Lotus Myanmar Typing တွင် Ctrl+Space နှိပ်၍ English နှင့် Myanmar အကြား လွယ်ကူစွာ ပြောင်းလဲနိုင်ပါသည်။ အမှားရိုက်မိပါက အနီရောင်ပြပြီး Backspace ဖြင့် ရှင်းလင်းနိုင်သည့်အပြင် Profiles & Analytics Hall မှတစ်ဆင့် JSON Backup ကို export သို့မဟုတ် import ပြုလုပ်၍ သိမ်းဆည်းထားနိုင်ပါသည်။ နေ့စဉ် Practice ပြုလုပ်ရင်း Accuracy 98% နှင့် SPM 35+ ရည်မှန်းချက်ကို အရောက်လှမ်းကြပါစို့။ Settings စာမျက်နှာတွင် Pyidaungsu / Myanmar3 (e-first) နှင့် Windows Visual Order လက်ကွက်နှစ်မျိုးအနက် မိမိနှင့် အဆင်ပြေဆုံး Layout ကို ရွေးချယ်အသုံးပြုနိုင်ပါသည်။ အကယ်၍ Windows OS IME ဖြင့် တိုက်ရိုက်ရိုက်လိုပါက Input Capture Mode ကို ပြောင်းလဲနိုင်ပြီး Virtual Keyboard နှင့် Finger Guide ကိုလည်း စိတ်ကြိုက် ဖွင့်ပိတ်နိုင်၏။ Custom Studio မှတစ်ဆင့် .txt သို့မဟုတ် .md UTF-8 ဖိုင်များကို Drag & Drop လုပ်၍ ကိုယ်ပိုင် Library ထဲသို့ သိမ်းဆည်းနိုင်ပါသည်။ ထို့အပြင် Timed Mode (1m, 3m, 5m) သို့မဟုတ် Syllable Target Mode (20, 50, 100) တို့ဖြင့် အာရုံစူးစိုက်မှု စမ်းသပ်နိုင်ပြီး Focus View (Zen Mode) ဖွင့်ထားပါက စာရိုက်လိုင်းတစ်ခုတည်းအပေါ်သာ အာရုံစိုက်နိုင်မည် ဖြစ်ပါသည်။ မျက်လုံးသက်သာစေရန် Morning Cloud (Light) နှင့် Moonlit Night (Dark) Theme နှစ်မျိုးလုံးကို အလွယ်တကူ ပြောင်းလဲအသုံးပြုပြီး Weak Keys Drill ဖြင့် မိမိအမှားများသည့် အက္ခရာများကို အချိန်တိုအတွင်း တိုးတက်အောင် လေ့ကျင့်နိုင်ပါသည်။',
    tags: ['mixed', 'tech'],
    wordCount: 137,
    syllableCount: 731,
    bestWpm: 0,
    bestSpm: 0,
    bestAccuracy: 0,
    attempts: 0
  }
];
