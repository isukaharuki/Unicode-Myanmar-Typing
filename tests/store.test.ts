import fs from 'fs';
import os from 'os';
import path from 'path';
import { afterEach, describe, expect, it } from 'vitest';
import { StoreRepository } from '../src/main/store';
import { STARTER_CUSTOM_PARAGRAPHS } from '../src/shared/types';

const tempDirs: string[] = [];

function makeTempStorePath(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lotus-store-'));
  tempDirs.push(dir);
  return path.join(dir, 'store.json');
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()!;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe('StoreRepository', () => {
  it('initializes with default profile and starter custom paragraphs', () => {
    const file = makeTempStorePath();
    const repo = new StoreRepository(file);
    const snap = repo.getSnapshot();
    expect(snap.profiles.length).toBe(1);
    expect(snap.progressByProfile[snap.activeProfileId].customParagraphs.length).toBeGreaterThanOrEqual(3);
    expect(fs.existsSync(file)).toBe(true);
  });

  it('isolates progress & settings across multiple learner profiles', () => {
    const file = makeTempStorePath();
    const repo = new StoreRepository(file);
    const firstId = repo.getSnapshot().activeProfileId;

    repo.updateSettings(firstId, { theme: 'dark' });
    repo.recordSession({
      profileId: firstId,
      lessonId: 'l01-home-left',
      session: {
        sourceType: 'lesson',
        sourceId: 'l01-home-left',
        title: 'L1',
        completedAt: new Date().toISOString(),
        durationMs: 12000,
        wpm: 15,
        cpm: 75,
        spm: 20,
        accuracy: 95,
        uncorrectedErrors: 0,
        totalKeystrokes: 30,
        stars: 2,
        layoutId: 'pyidaungsu-my3'
      },
      weakKeyDeltas: { 'ေ': { hits: 5, misses: 1 } }
    });

    const afterCreate = repo.createProfile('Second Learner', 'crescent');
    const secondId = afterCreate.activeProfileId;
    expect(secondId).not.toBe(firstId);
    expect(afterCreate.profiles.find((p) => p.id === secondId)?.settings.theme).toBe('light');
    expect(afterCreate.progressByProfile[secondId].lessons).toEqual({});
    expect(afterCreate.progressByProfile[firstId].lessons['l01-home-left'].stars).toBe(2);
  });

  it('recovers safely from corrupted primary store.json via .bak backup', () => {
    const file = makeTempStorePath();
    const repo = new StoreRepository(file);
    const id = repo.getSnapshot().activeProfileId;
    repo.updateProfile(id, { name: 'Saved Name' }); // triggers .bak write containing initial valid state

    // Corrupt primary JSON
    fs.writeFileSync(file, '{ broken json', 'utf-8');
    const recovered = new StoreRepository(file);
    expect(recovered.getSnapshot().profiles.length).toBe(1);
    expect(fs.existsSync(file)).toBe(true);
  });

  it('auto-adds missing starter custom paragraphs without overwriting existing entries', () => {
    const file = makeTempStorePath();
    const now = new Date().toISOString();
    const oldStore = {
      schemaVersion: 1,
      activeProfileId: 'p1',
      profiles: [
        {
          id: 'p1',
          name: 'Existing Learner',
          avatarId: 'lotus',
          createdAt: now,
          lastActiveAt: now,
          settings: {}
        }
      ],
      progressByProfile: {
        p1: {
          lessons: {},
          sessions: [],
          customParagraphs: [
            {
              ...STARTER_CUSTOM_PARAGRAPHS[0],
              title: 'My Edited Pond',
              bestSpm: 29,
              attempts: 4,
              createdAt: now,
              updatedAt: now
            }
          ],
          weakKeys: {},
          totalKeystrokes: 0,
          totalMinutes: 0,
          streakDays: 0,
          lastStreakDate: null
        }
      }
    };
    fs.writeFileSync(file, JSON.stringify(oldStore), 'utf-8');

    const repo = new StoreRepository(file);
    const paragraphs = repo.getSnapshot().progressByProfile['p1'].customParagraphs;
    expect(paragraphs.length).toBe(STARTER_CUSTOM_PARAGRAPHS.length);
    expect(paragraphs.length).toBe(10);
    const edited = paragraphs.find((p) => p.id === STARTER_CUSTOM_PARAGRAPHS[0].id);
    expect(edited?.title).toBe('My Edited Pond');
    expect(edited?.bestSpm).toBe(29);
    expect(edited?.attempts).toBe(4);
  });
});
