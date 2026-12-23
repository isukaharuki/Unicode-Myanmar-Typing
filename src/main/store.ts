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

function mergeMissingStarterParagraphs(existing: CustomParagraph[]): CustomParagraph[] {
  const existingIds = new Set(existing.map((p) => p.id));
  const now = new Date().toISOString();
  const missing = STARTER_CUSTOM_PARAGRAPHS.filter((p) => !existingIds.has(p.id)).map((p) => ({
    ...p,
    createdAt: now,
    updatedAt: now
  }));
  return missing.length > 0 ? [...existing, ...missing] : existing;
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
