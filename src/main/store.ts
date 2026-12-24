import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import {
  DEFAULT_SETTINGS,
  STARTER_CUSTOM_PARAGRAPHS,
  type AppSettings,
  type AvatarId,
  type CustomParagraph,
  type Profile,
  type ProfileProgress,
  type RecordSessionPayload,
  type SaveCustomParagraphPayload,
  type StoreData
} from '@shared/types';

function createEmptyProgress(): ProfileProgress {
  const now = new Date().toISOString();
  return {
    lessons: {},
    sessions: [],
    customParagraphs: STARTER_CUSTOM_PARAGRAPHS.map((p) => ({
      ...p,
      createdAt: now,
      updatedAt: now
    })),
    weakKeys: {},
    totalKeystrokes: 0,
    totalMinutes: 0,
    streakDays: 0,
    lastStreakDate: null
  };
}

function createProfileObject(name: string, avatarId: AvatarId): Profile {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    name: name.trim() || 'Learner',
    avatarId,
    createdAt: now,
    lastActiveAt: now,
    settings: { ...DEFAULT_SETTINGS }
  };
}

export function createInitialStore(): StoreData {
  const defaultProfile = createProfileObject('Lotus Learner', 'lotus');
  return {
    schemaVersion: 1,
    activeProfileId: defaultProfile.id,
    profiles: [defaultProfile],
    progressByProfile: {
      [defaultProfile.id]: createEmptyProgress()
    }
  };
}

function getLocalDateStamp(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function updateStreak(progress: ProfileProgress, now: Date): void {
  const today = getLocalDateStamp(now);
  if (progress.lastStreakDate === today) {
    return;
  }
  const yesterdayDate = new Date(now);
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = getLocalDateStamp(yesterdayDate);
  if (progress.lastStreakDate === yesterday) {
    progress.streakDays += 1;
  } else {
    progress.streakDays = 1;
  }
  progress.lastStreakDate = today;
}

function validateStoreShape(raw: unknown): raw is StoreData {
  if (!raw || typeof raw !== 'object') return false;
  const candidate = raw as Partial<StoreData>;
  return (
    candidate.schemaVersion === 1 &&
    typeof candidate.activeProfileId === 'string' &&
    Array.isArray(candidate.profiles) &&
    candidate.profiles.length > 0 &&
    Boolean(candidate.progressByProfile && typeof candidate.progressByProfile === 'object')
  );
}

// Exact pre-expansion (v1.3.2) starter contents so unmodified starter entries upgrade automatically
// while preserving any user-edited paragraphs and recorded stats.
const LEGACY_STARTER_CONTENTS: Record<string, string> = {
  'starter-moonlit-pond':
    'ညချမ်းအချိန်မှာ လရောင်သည် ကြာကန်ရေပြင်ပေါ်သို့ ငြိမ်းချမ်းစွာ ကျရောက်နေသည်။ လေညင်းလေး တိုက်ခတ်လိုက်တိုင်း ကြာပန်းရနံ့သင်းသင်းက စိတ်နှလုံးကို အေးချမ်းစေသည်။ စာလုံးတစ်လုံးချင်းစီကို စိတ်ရှည်ရှည်နှင့် မှန်ကန်စွာ လေ့ကျင့်ရင်း မြန်မာယူနီကုဒ် လက်ကွက်ကို ကျွမ်းကျင်လာပါလိမ့်မည်။',
  'starter-morning-cloud':
    'နံနက်ခင်း နေရောင်ခြည်နွေးနွေးလေး ပေါ်ထွက်လာသောအခါ တောင်တန်းများကြားမှ တိမ်တိုက်ဖြူဖြူလေးများ ဖြည်းဖြည်းချင်း လွင့်မျောသွားကြသည်။ ငှက်ကလေးများ၏ သာယာသော တေးသံကို နားထောင်ရင်း နေ့သစ်တစ်ခုကို အေးချမ်းပျော်ရွှင်စွာ စတင်လိုက်ကြပါစို့။',
  'starter-bilingual-notes':
    'Myanmar Unicode စံနှုန်းဖြင့် စာရိုက်ရာတွင် ၂၀၂၆ ခုနှစ်၌ အဆင်ပြေလွယ်ကူစွာ အသုံးပြုနိုင်ပါသည်။ နေ့စဉ် ၁၅ မိနစ်ခန့် လေ့ကျင့်ပါက Accuracy ၉၅% အထက်သို့ အလွယ်တကူ ရောက်ရှိနိုင်ပြီး စာရိုက်နှုန်းလည်း တိုးတက်လာမည် ဖြစ်ပါသည်။',
  'starter-beginner-warmup':
    'မင်္ဂလာပါ။ ဒီနေ့ စိတ်အေးအေးထားပြီး စာရိုက်လေ့ကျင့်ကြပါစို့။ ဖြည်းဖြည်းနှင့် မှန်မှန် ရိုက်နှိပ်ခြင်းဖြင့် လက်ချောင်းများ သွက်လက်လာပါမည်။ အသုံးများသော ကေ၊ မေ၊ သေ၊ ကြေ၊ မြေ၊ သင့်၊ န့်၊ သုံး၊ ပုံ စသည့် စာလုံးများကို နေ့စဉ် ပြန်လည်လေ့ကျင့်ပေးပါ။',
  'starter-daily-conversation':
    'မင်္ဂလာပါ ကိုအောင်၊ ဒီနေ့ မနက်ခင်း ရာသီဥတုက သိပ်သာယာတာပဲနော်။ ဟုတ်ပါတယ်၊ လေညင်းလေး တိုက်နေလို့ လမ်းလျှောက်ရတာ အရမ်းအဆင်ပြေတယ်။ လက်ဖက်ရည် ချိုဆိမ့် တစ်ခွက်နဲ့ မုန့်ဟင်းခါး တစ်ပွဲလောက် အတူသောက်ပြီးမှ ရုံးကို သွားကြရအောင်။ ကောင်းတာပေါ့၊ အခု နံနက် ၇ နာရီ ၃၀ မိနစ်ပဲ ရှိသေးတော့ အချိန်အများကြီး ကျန်ပါသေးတယ်။',
  'starter-myanmar-proverbs':
    'ပညာရွှေအိုး လူမခိုး။ အချိန်နှင့် ဒီရေသည် လူကို မစောင့်။ စိတ်ရှည်လက်ရှည် လေ့လာပါက မဖြစ်နိုင်သော အရာမရှိပေ။ ဖြည်းဖြည်းနှင့် မှန်မှန် သွားလျှင် ပန်းတိုင်သို့ မုချရောက်ရှိမည် ဖြစ်၏။ ဇွဲ၊ လုံ့လ၊ ဝီရိယတို့ဖြင့် မိမိရည်မှန်းချက်ကို မဆုတ်မနစ် ဆက်လက်ကြိုးစားကြပါ။',
  'starter-lantern-story':
    'မြစ်ကမ်းဘေးက ရွာလေးတစ်ရွာမှာ ညနေစောင်းချိန်ရောက်တိုင်း အိမ်တိုင်းက မီးပုံးဝါဝါလေးများကို ထွန်းညှိလေ့ရှိကြသည်။ မြစ်ရေပြင်ပေါ်တွင် ထိုမီးပုံးရောင်များ ဟပ်ထိုးကာ ကြယ်ကလေးများ ကြွေကျနေသကဲ့သို့ လှပနေ၏။ ရွာသားများသည် နေ့စဉ်အလုပ်တာဝန်များ ပြီးဆုံးချိန်၌ ဘုရားကျောင်းဝင်းအတွင်း စုဝေးကြပြီး နွေးထွေးသော စကားလုံးများဖြင့် တစ်နေ့တာအကြောင်းအရာများကို မျှဝေကြသည်။ ထိုကဲ့သို့ ငြိမ်းချမ်းသော အလေ့အထလေးများသည် စိတ်နှလုံးကို အမှန်တကယ် ကြည်လင်အေးချမ်းစေပါသည်။',
  'starter-office-letter':
    'လေးစားအပ်ပါသော အဖွဲ့ဝင်များခင်ဗျာ။ ၂၀၂၆ ခုနှစ်၊ ၁၂ လပိုင်း ၂၈ ရက်နေ့ နံနက် ၉ နာရီတွင် အထူးအစည်းအဝေးတစ်ရပ်ကို ရုံးချုပ်အစည်းအဝေးခန်းမ၌ ကျင်းပပြုလုပ်မည် ဖြစ်ပါကြောင်း အသိပေးအကြောင်းကြားအပ်ပါသည်။ အစည်းအဝေးတွင် လာမည့်နှစ် စီမံကိန်းများနှင့် လုပ်ငန်းစဉ်များကို ဆွေးနွေးမည်ဖြစ်၍ မိမိတို့ဌာနအလိုက် အစီရင်ခံစာများကို ကြိုတင်ပြင်ဆင်၍ တက်ရောက်ပေးပါရန် မေတ္တာရပ်ခံအပ်ပါသည်။ လေးစားစွာဖြင့်၊ စီမံခန့်ခွဲရေးဌာန။',
  'starter-news-numbers-report':
    '၂၀၂၆ ခုနှစ် စာရင်းအချက်အလက်များအရ မြန်မာယူနီကုဒ် လက်ကွက်လေ့ကျင့်သူ ၁,၂၅၀ ဦး အနက် ၉၂% သည် တစ်လအတွင်း တိကျမှု ၉၅% အထက်သို့ ရောက်ရှိခဲ့ကြသည်။ နေ့စဉ် မိနစ် ၂၀ မှ ၃၀ အထိ (တစ်ပတ်လျှင် ၅ ရက်) ပုံမှန်လေ့ကျင့်သူများသည် ပျမ်းမျှ SPM ၂၄ မှ ၃၈ အထိ တိုးတက်လာကြောင်း မှတ်တမ်းများအရ သိရှိရပါသည်။',
  'starter-mixed-tech-notes':
    'Moonlit Lotus Myanmar Typing တွင် Ctrl+Space နှိပ်၍ English နှင့် Myanmar အကြား လွယ်ကူစွာ ပြောင်းလဲနိုင်ပါသည်။ အမှားရိုက်မိပါက အနီရောင်ပြပြီး Backspace ဖြင့် ရှင်းလင်းနိုင်သည့်အပြင် Profiles & Analytics Hall မှတစ်ဆင့် JSON Backup ကို export သို့မဟုတ် import ပြုလုပ်၍ သိမ်းဆည်းထားနိုင်ပါသည်။ နေ့စဉ် Practice ပြုလုပ်ရင်း Accuracy 98% နှင့် SPM 35+ ရည်မှန်းချက်ကို အရောက်လှမ်းကြပါစို့။'
};

function mergeMissingStarterParagraphs(existing: CustomParagraph[]): CustomParagraph[] {
  const starterById = new Map(STARTER_CUSTOM_PARAGRAPHS.map((p) => [p.id, p]));
  const now = new Date().toISOString();

  const upgraded = existing.map((item) => {
    const starter = starterById.get(item.id);
    const legacyContent = LEGACY_STARTER_CONTENTS[item.id];
    if (
      starter &&
      legacyContent &&
      item.title === starter.title &&
      item.content === legacyContent
    ) {
      return {
        ...item,
        content: starter.content,
        wordCount: starter.wordCount,
        syllableCount: starter.syllableCount,
        updatedAt: now
      };
    }
    return item;
  });

  const existingIds = new Set(upgraded.map((p) => p.id));
  const missing = STARTER_CUSTOM_PARAGRAPHS.filter((p) => !existingIds.has(p.id)).map((p) => ({
    ...p,
    createdAt: now,
    updatedAt: now
  }));
  return missing.length > 0 ? [...upgraded, ...missing] : upgraded;
}

function normalizeStore(data: StoreData): StoreData {
  const profiles = data.profiles.map((p) => ({
    ...p,
    settings: { ...DEFAULT_SETTINGS, ...(p.settings ?? {}) }
  }));

  const progressByProfile: Record<string, ProfileProgress> = {};
  for (const profile of profiles) {
    const existing = data.progressByProfile[profile.id];
    progressByProfile[profile.id] = existing
      ? {
          lessons: existing.lessons ?? {},
          sessions: Array.isArray(existing.sessions) ? existing.sessions : [],
          customParagraphs: mergeMissingStarterParagraphs(
            Array.isArray(existing.customParagraphs) ? existing.customParagraphs : []
          ),
          weakKeys: existing.weakKeys ?? {},
          totalKeystrokes: Number(existing.totalKeystrokes ?? 0),
          totalMinutes: Number(existing.totalMinutes ?? 0),
          streakDays: Number(existing.streakDays ?? 0),
          lastStreakDate: existing.lastStreakDate ?? null
        }
      : createEmptyProgress();
  }

  const activeExists = profiles.some((p) => p.id === data.activeProfileId);
  return {
    schemaVersion: 1,
    activeProfileId: activeExists ? data.activeProfileId : profiles[0].id,
    profiles,
    progressByProfile
  };
}

export class StoreRepository {
  private readonly filePath: string;
  private readonly bakPath: string;
  private readonly tmpPath: string;
  private data: StoreData;

  constructor(filePath: string) {
    this.filePath = filePath;
    this.bakPath = `${filePath}.bak`;
    this.tmpPath = `${filePath}.tmp`;
    this.data = this.loadFromDisk();
  }

  private loadFromDisk(): StoreData {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    const tryRead = (target: string): StoreData | null => {
      if (!fs.existsSync(target)) return null;
      try {
        const raw = fs.readFileSync(target, 'utf-8');
        const parsed = JSON.parse(raw) as unknown;
        if (validateStoreShape(parsed)) {
          return normalizeStore(parsed);
        }
        return null;
      } catch {
        return null;
      }
    };

    const primary = tryRead(this.filePath);
    if (primary) return primary;

    const backup = tryRead(this.bakPath);
    if (backup) {
      this.writeAtomically(backup);
      return backup;
    }

    const fresh = createInitialStore();
    this.writeAtomically(fresh);
    return fresh;
  }

  private writeAtomically(next: StoreData): void {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    const serialized = JSON.stringify(next, null, 2);
    const fd = fs.openSync(this.tmpPath, 'w');
    try {
      fs.writeFileSync(fd, serialized, 'utf-8');
      fs.fsyncSync(fd);
    } finally {
      fs.closeSync(fd);
    }

    if (fs.existsSync(this.filePath)) {
      try {
        fs.copyFileSync(this.filePath, this.bakPath);
      } catch {
        // Backup best effort — never block saving valid primary data.
      }
    }

    try {
      fs.renameSync(this.tmpPath, this.filePath);
    } catch {
      // Windows antivirus/indexer fallback when rename hits transient EPERM/EBUSY
      fs.copyFileSync(this.tmpPath, this.filePath);
      try {
        fs.unlinkSync(this.tmpPath);
      } catch {
        // Ignore cleanup failure
      }
    }
  }

  private commit(): StoreData {
    this.writeAtomically(this.data);
    return this.getSnapshot();
  }

  getSnapshot(): StoreData {
    return structuredClone(this.data);
  }

  setActiveProfile(profileId: string): StoreData {
    const target = this.data.profiles.find((p) => p.id === profileId);
    if (!target) return this.getSnapshot();
    target.lastActiveAt = new Date().toISOString();
    this.data.activeProfileId = profileId;
    return this.commit();
  }

  createProfile(name: string, avatarId: AvatarId): StoreData {
    const profile = createProfileObject(name, avatarId);
    this.data.profiles.push(profile);
    this.data.progressByProfile[profile.id] = createEmptyProgress();
    this.data.activeProfileId = profile.id;
    return this.commit();
  }

  updateProfile(id: string, patch: { name?: string; avatarId?: AvatarId }): StoreData {
    const target = this.data.profiles.find((p) => p.id === id);
    if (!target) return this.getSnapshot();
    if (typeof patch.name === 'string' && patch.name.trim().length > 0) {
      target.name = patch.name.trim().slice(0, 40);
    }
    if (patch.avatarId) {
      target.avatarId = patch.avatarId;
    }
    target.lastActiveAt = new Date().toISOString();
    return this.commit();
  }

  deleteProfile(id: string): StoreData {
    if (this.data.profiles.length <= 1) {
      return this.getSnapshot();
    }
    this.data.profiles = this.data.profiles.filter((p) => p.id !== id);
    delete this.data.progressByProfile[id];
    if (this.data.activeProfileId === id) {
      this.data.activeProfileId = this.data.profiles[0].id;
    }
    return this.commit();
  }

  updateSettings(profileId: string, patch: Partial<AppSettings>): StoreData {
    const target = this.data.profiles.find((p) => p.id === profileId);
    if (!target) return this.getSnapshot();
    target.settings = { ...target.settings, ...patch };
    target.lastActiveAt = new Date().toISOString();
    return this.commit();
  }

  recordSession(payload: RecordSessionPayload): StoreData {
    const progress = this.data.progressByProfile[payload.profileId];
    if (!progress) return this.getSnapshot();

    const now = new Date();
    const record = {
      ...payload.session,
      id: crypto.randomUUID()
    };

    progress.sessions.unshift(record);
    if (progress.sessions.length > 500) {
      progress.sessions.length = 500;
    }

    progress.totalKeystrokes += record.totalKeystrokes;
    progress.totalMinutes += record.durationMs / 60000;
    updateStreak(progress, now);

    for (const [char, delta] of Object.entries(payload.weakKeyDeltas)) {
      const current = progress.weakKeys[char] ?? { hits: 0, misses: 0 };
      current.hits += Math.max(0, delta.hits);
      current.misses += Math.max(0, delta.misses);
      progress.weakKeys[char] = current;
    }

    if (payload.lessonId) {
      const prev = progress.lessons[payload.lessonId];
      const nextStars = Math.max(prev?.stars ?? 0, record.stars ?? 0) as 0 | 1 | 2 | 3;
      progress.lessons[payload.lessonId] = {
        stars: nextStars,
        bestWpm: Math.max(prev?.bestWpm ?? 0, record.wpm),
        bestSpm: Math.max(prev?.bestSpm ?? 0, record.spm),
        bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, record.accuracy),
        attempts: (prev?.attempts ?? 0) + 1,
        lastPracticedAt: record.completedAt
      };
    }

    if (payload.customParagraphId) {
      const para = progress.customParagraphs.find((p) => p.id === payload.customParagraphId);
      if (para) {
        para.bestWpm = Math.max(para.bestWpm, record.wpm);
        para.bestSpm = Math.max(para.bestSpm, record.spm);
        para.bestAccuracy = Math.max(para.bestAccuracy, record.accuracy);
        para.attempts += 1;
        para.updatedAt = record.completedAt;
      }
    }

    const profile = this.data.profiles.find((p) => p.id === payload.profileId);
    if (profile) profile.lastActiveAt = now.toISOString();

    return this.commit();
  }

  saveCustomParagraph(payload: SaveCustomParagraphPayload): StoreData {
    const progress = this.data.progressByProfile[payload.profileId];
    if (!progress) return this.getSnapshot();

    const now = new Date().toISOString();
    const cleanedTitle = payload.title.trim().slice(0, 100) || 'Untitled Practice';
    const cleanedTags = payload.tags
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean)
      .slice(0, 8);

    if (payload.id) {
      const existing = progress.customParagraphs.find((p) => p.id === payload.id);
      if (existing) {
        existing.title = cleanedTitle;
        existing.content = payload.content;
        existing.tags = cleanedTags;
        existing.wordCount = payload.wordCount;
        existing.syllableCount = payload.syllableCount;
        existing.wasConvertedFromZawgyi =
          payload.wasConvertedFromZawgyi ?? existing.wasConvertedFromZawgyi;
        existing.updatedAt = now;
        return this.commit();
      }
    }

    const next: CustomParagraph = {
      id: crypto.randomUUID(),
      title: cleanedTitle,
      content: payload.content,
      tags: cleanedTags,
      wordCount: payload.wordCount,
      syllableCount: payload.syllableCount,
      createdAt: now,
      updatedAt: now,
      bestWpm: 0,
      bestSpm: 0,
      bestAccuracy: 0,
      attempts: 0,
      wasConvertedFromZawgyi: payload.wasConvertedFromZawgyi
    };
    progress.customParagraphs.unshift(next);
    return this.commit();
  }

  deleteCustomParagraph(profileId: string, paragraphId: string): StoreData {
    const progress = this.data.progressByProfile[profileId];
    if (!progress) return this.getSnapshot();
    progress.customParagraphs = progress.customParagraphs.filter((p) => p.id !== paragraphId);
    return this.commit();
  }

  importProfileBackup(profile: Profile, progress: ProfileProgress): StoreData {
    const newId = crypto.randomUUID();
    const clonedProfile: Profile = {
      ...profile,
      id: newId,
      name: `${profile.name} (Imported)`.slice(0, 40),
      lastActiveAt: new Date().toISOString(),
      settings: { ...DEFAULT_SETTINGS, ...(profile.settings ?? {}) }
    };
    this.data.profiles.push(clonedProfile);
    this.data.progressByProfile[newId] = {
      lessons: progress.lessons ?? {},
      sessions: Array.isArray(progress.sessions) ? progress.sessions.slice(0, 500) : [],
      customParagraphs: Array.isArray(progress.customParagraphs) ? progress.customParagraphs : [],
      weakKeys: progress.weakKeys ?? {},
      totalKeystrokes: Number(progress.totalKeystrokes ?? 0),
      totalMinutes: Number(progress.totalMinutes ?? 0),
      streakDays: Number(progress.streakDays ?? 0),
      lastStreakDate: progress.lastStreakDate ?? null
    };
    this.data.activeProfileId = newId;
    return this.commit();
  }

  resetLessonProgress(profileId: string): StoreData {
    const progress = this.data.progressByProfile[profileId];
    if (!progress) return this.getSnapshot();
    progress.lessons = {};
    progress.sessions = [];
    progress.weakKeys = {};
    progress.totalKeystrokes = 0;
    progress.totalMinutes = 0;
    progress.streakDays = 0;
    progress.lastStreakDate = null;
    return this.commit();
  }
}
