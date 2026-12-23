import { create } from 'zustand';
import {
  DEFAULT_SETTINGS,
  type AppSettings,
  type AvatarId,
  type CustomParagraph,
  type CustomSessionMode,
  type Profile,
  type ProfileProgress,
  type RecordSessionPayload,
  type SaveCustomParagraphPayload,
  type StoreData
} from '@shared/types';
import { audioEngine } from '@/engine/audioEngine';

export type AppPage = 'home' | 'journey' | 'practice' | 'custom' | 'profile' | 'settings' | 'about';

export type ActivePracticeTarget =
  | {
      kind: 'lesson';
      lessonId: string;
      exerciseIndex: number;
    }
  | {
      kind: 'custom';
      paragraph: CustomParagraph;
      mode: CustomSessionMode;
    }
  | {
      kind: 'weak-keys';
      title: string;
      text: string;
    };

interface AppState {
  initialized: boolean;
  store: StoreData | null;
  systemIsDark: boolean;
  isMaximized: boolean;
  activePage: AppPage;
  practiceTarget: ActivePracticeTarget | null;
  toastMessage: string | null;

  hydrate: () => Promise<void>;
  setSystemIsDark: (isDark: boolean) => void;
  setIsMaximized: (isMax: boolean) => void;
  navigate: (page: AppPage) => void;
  openPractice: (target: ActivePracticeTarget) => void;
  showToast: (msg: string) => void;
  clearToast: () => void;

  setActiveProfile: (profileId: string) => Promise<void>;
  createProfile: (name: string, avatarId: AvatarId) => Promise<void>;
  updateProfile: (id: string, patch: { name?: string; avatarId?: AvatarId }) => Promise<void>;
  deleteProfile: (id: string) => Promise<void>;
  updateSettings: (patch: Partial<AppSettings>) => Promise<void>;
  recordSession: (payload: Omit<RecordSessionPayload, 'profileId'>) => Promise<void>;
  saveCustomParagraph: (payload: Omit<SaveCustomParagraphPayload, 'profileId'>) => Promise<StoreData | null>;
  deleteCustomParagraph: (paragraphId: string) => Promise<void>;
  resetProgress: () => Promise<void>;
  applyImportedStore: (nextStore: StoreData) => void;
}

function getActiveProfile(store: StoreData | null): Profile | null {
  if (!store) return null;
  return store.profiles.find((p) => p.id === store.activeProfileId) ?? store.profiles[0] ?? null;
}

function syncAudio(settings: AppSettings): void {
  audioEngine.configure({
    sfxEnabled: settings.sfxEnabled,
    sfxVolume: settings.sfxVolume,
    ambientEnabled: settings.ambientEnabled,
    ambientVolume: settings.ambientVolume
  });
}

let toastTimer: ReturnType<typeof setTimeout> | null = null;

export const useAppStore = create<AppState>((set, get) => ({
  initialized: false,
  store: null,
  systemIsDark: false,
  isMaximized: false,
  activePage: 'home',
  practiceTarget: null,
  toastMessage: null,

  hydrate: async () => {
    const [store, systemIsDark, isMaximized] = await Promise.all([
      window.api.getStore(),
      window.api.getSystemIsDark(),
      window.api.isWindowMaximized()
    ]);
    const active = getActiveProfile(store);
    syncAudio(active?.settings ?? DEFAULT_SETTINGS);
    set({ initialized: true, store, systemIsDark, isMaximized });
  },

  setSystemIsDark: (isDark) => set({ systemIsDark: isDark }),
  setIsMaximized: (isMax) => set({ isMaximized: isMax }),

  navigate: (page) => set({ activePage: page }),

  openPractice: (target) => set({ practiceTarget: target, activePage: 'practice' }),

  showToast: (msg) => {
    if (toastTimer) clearTimeout(toastTimer);
    set({ toastMessage: msg });
    toastTimer = setTimeout(() => {
      set({ toastMessage: null });
      toastTimer = null;
    }, 3200);
  },

  clearToast: () => {
    if (toastTimer) clearTimeout(toastTimer);
    set({ toastMessage: null });
  },

  setActiveProfile: async (profileId) => {
    const next = await window.api.setActiveProfile(profileId);
    syncAudio(getActiveProfile(next)?.settings ?? DEFAULT_SETTINGS);
    set({ store: next });
  },

  createProfile: async (name, avatarId) => {
    const next = await window.api.createProfile({ name, avatarId });
    syncAudio(getActiveProfile(next)?.settings ?? DEFAULT_SETTINGS);
    set({ store: next });
  },

  updateProfile: async (id, patch) => {
    const next = await window.api.updateProfile({ id, ...patch });
    set({ store: next });
  },

  deleteProfile: async (id) => {
    const next = await window.api.deleteProfile(id);
    syncAudio(getActiveProfile(next)?.settings ?? DEFAULT_SETTINGS);
    set({ store: next });
  },

  updateSettings: async (patch) => {
    const active = getActiveProfile(get().store);
    if (!active) return;
    // Optimistic update for silky instant theme/toggle response
    const prevStore = get().store!;
    const optimisticSettings = { ...active.settings, ...patch };
    syncAudio(optimisticSettings);
    set({
      store: {
        ...prevStore,
        profiles: prevStore.profiles.map((p) =>
          p.id === active.id ? { ...p, settings: optimisticSettings } : p
        )
      }
    });
    const next = await window.api.updateSettings(active.id, patch);
    set({ store: next });
  },

  recordSession: async (payload) => {
    const active = getActiveProfile(get().store);
    if (!active) return;
    const next = await window.api.recordSession({
      ...payload,
      profileId: active.id
    });
    set({ store: next });
  },

  saveCustomParagraph: async (payload) => {
    const active = getActiveProfile(get().store);
    if (!active) return null;
    const next = await window.api.saveCustomParagraph({
      ...payload,
      profileId: active.id
    });
    set({ store: next });
    return next;
  },

  deleteCustomParagraph: async (paragraphId) => {
    const active = getActiveProfile(get().store);
    if (!active) return;
    const next = await window.api.deleteCustomParagraph(active.id, paragraphId);
    set({ store: next });
  },

  resetProgress: async () => {
    const active = getActiveProfile(get().store);
    if (!active) return;
    const next = await window.api.resetProgress(active.id);
    set({ store: next });
  },

  applyImportedStore: (nextStore) => {
    syncAudio(getActiveProfile(nextStore)?.settings ?? DEFAULT_SETTINGS);
    set({ store: nextStore });
  }
}));

export function useActiveProfile(): Profile | null {
  return useAppStore((s) => {
    if (!s.store) return null;
    return s.store.profiles.find((p) => p.id === s.store!.activeProfileId) ?? s.store.profiles[0] ?? null;
  });
}

export function useActiveSettings(): AppSettings {
  return useAppStore((s) => {
    if (!s.store) return DEFAULT_SETTINGS;
    const active = s.store.profiles.find((p) => p.id === s.store!.activeProfileId) ?? s.store.profiles[0];
    return active?.settings ?? DEFAULT_SETTINGS;
  });
}

export function useActiveProgress(): ProfileProgress | null {
  return useAppStore((s) => {
    if (!s.store) return null;
    return s.store.progressByProfile[s.store.activeProfileId] ?? null;
  });
}

export function useResolvedTheme(): 'light' | 'dark' {
  const settings = useActiveSettings();
  const systemIsDark = useAppStore((s) => s.systemIsDark);
  if (settings.theme === 'system') return systemIsDark ? 'dark' : 'light';
  return settings.theme;
}

export function resolveFontFamilyCss(pref: AppSettings['typingFont']): string {
  switch (pref) {
    case 'pyidaungsu':
      return '"Pyidaungsu", "Noto Sans Myanmar", "Myanmar Text", sans-serif';
    case 'myanmar-text':
      return '"Myanmar Text", "Noto Sans Myanmar", sans-serif';
    case 'noto-sans-myanmar':
    default:
      return '"Noto Sans Myanmar", "Pyidaungsu", "Myanmar Text", sans-serif';
  }
}
