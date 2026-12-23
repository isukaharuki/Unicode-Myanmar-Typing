import path from 'path';
import { app, BrowserWindow, ipcMain, nativeTheme, shell } from 'electron';
import { z } from 'zod';
import { StoreRepository } from './store';
import { exportProfileBackup, importTextDocument, readProfileBackup } from './fileService';

const AvatarSchema = z.enum(['lotus', 'crescent', 'lantern', 'blossom', 'star', 'bamboo']);

const SettingsPatchSchema = z
  .object({
    theme: z.enum(['light', 'dark', 'system']).optional(),
    language: z.enum(['en', 'my']).optional(),
    layoutId: z.enum(['pyidaungsu-my3', 'windows-visual', 'unicode-logical']).optional(),
    inputMode: z.enum(['virtual', 'os-ime']).optional(),
    ambientMotion: z.enum(['full', 'minimal', 'off']).optional(),
    typingFontSize: z.number().min(20).max(48).optional(),
    typingFont: z.enum(['noto-sans-myanmar', 'pyidaungsu', 'myanmar-text']).optional(),
    freeExplore: z.boolean().optional(),
    showBreakdownStrip: z.boolean().optional(),
    showKeyboard: z.boolean().optional(),
    showFingerGuide: z.boolean().optional(),
    sfxEnabled: z.boolean().optional(),
    sfxVolume: z.number().min(0).max(1).optional(),
    ambientEnabled: z.boolean().optional(),
    ambientVolume: z.number().min(0).max(1).optional()
  })
  .strict();

const RecordSessionSchema = z.object({
  profileId: z.string().min(1),
  session: z.object({
    sourceType: z.enum(['lesson', 'custom', 'weak-keys']),
    sourceId: z.string().min(1),
    title: z.string().min(1).max(200),
    completedAt: z.string().min(1),
    durationMs: z.number().nonnegative(),
    wpm: z.number().nonnegative(),
    cpm: z.number().nonnegative(),
    spm: z.number().nonnegative(),
    accuracy: z.number().min(0).max(100),
    uncorrectedErrors: z.number().int().nonnegative(),
    totalKeystrokes: z.number().int().nonnegative(),
    stars: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]).optional(),
    layoutId: z.enum(['pyidaungsu-my3', 'windows-visual', 'unicode-logical'])
  }),
  lessonId: z.string().optional(),
  customParagraphId: z.string().optional(),
  weakKeyDeltas: z.record(
    z.string(),
    z.object({
      hits: z.number().int().nonnegative(),
      misses: z.number().int().nonnegative()
    })
  )
});

const SaveParagraphSchema = z.object({
  profileId: z.string().min(1),
  id: z.string().optional(),
  title: z.string().max(120),
  content: z.string().max(250000),
  tags: z.array(z.string().max(32)).max(12),
  wordCount: z.number().int().nonnegative(),
  syllableCount: z.number().int().nonnegative(),
  wasConvertedFromZawgyi: z.boolean().optional()
});

let mainWindow: BrowserWindow | null = null;
let store: StoreRepository;

function isAllowedExternalUrl(raw: string): URL | null {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'mailto:' || parsed.protocol === 'https:') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function resolveInitialBackground(): string {
  const snapshot = store.getSnapshot();
  const active = snapshot.profiles.find((p) => p.id === snapshot.activeProfileId);
  const mode = active?.settings.theme ?? 'light';
  const dark = mode === 'dark' || (mode === 'system' && nativeTheme.shouldUseDarkColors);
  return dark ? '#13162B' : '#F6F2FA';
}

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 980,
    minHeight: 660,
    frame: false,
    titleBarStyle: 'hidden',
    show: false,
    backgroundColor: resolveInitialBackground(),
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  mainWindow.on('maximize', () => {
    mainWindow?.webContents.send('window:maximized-changed', true);
  });

  mainWindow.on('unmaximize', () => {
    mainWindow?.webContents.send('window:maximized-changed', false);
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    const allowed = isAllowedExternalUrl(url);
    if (allowed) {
      void shell.openExternal(allowed.toString());
    }
    return { action: 'deny' };
  });

  mainWindow.webContents.on('will-navigate', (event, url) => {
    const devUrl = process.env.ELECTRON_RENDERER_URL;
    const isSameApp = devUrl
      ? url.startsWith(devUrl)
      : url.startsWith('file://');
    if (!isSameApp) {
      event.preventDefault();
      const allowed = isAllowedExternalUrl(url);
      if (allowed) {
        void shell.openExternal(allowed.toString());
      }
    }
  });

  if (process.env.ELECTRON_RENDERER_URL) {
    mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }
}

function registerIpcHandlers(): void {
  ipcMain.handle('window:minimize', () => {
    mainWindow?.minimize();
  });
  ipcMain.handle('window:toggle-maximize', () => {
    if (!mainWindow) return false;
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize();
      return false;
    }
    mainWindow.maximize();
    return true;
  });
  ipcMain.handle('window:close', () => {
    mainWindow?.close();
  });
  ipcMain.handle('window:is-maximized', () => mainWindow?.isMaximized() ?? false);
  ipcMain.handle('theme:system-is-dark', () => nativeTheme.shouldUseDarkColors);

  ipcMain.handle('store:get', () => store.getSnapshot());
  ipcMain.handle('store:set-active-profile', (_, id: unknown) => {
    const profileId = z.string().min(1).parse(id);
    return store.setActiveProfile(profileId);
  });
  ipcMain.handle('store:create-profile', (_, payload: unknown) => {
    const parsed = z.object({ name: z.string().min(1).max(40), avatarId: AvatarSchema }).parse(payload);
    return store.createProfile(parsed.name, parsed.avatarId);
  });
  ipcMain.handle('store:update-profile', (_, payload: unknown) => {
    const parsed = z
      .object({
        id: z.string().min(1),
        name: z.string().min(1).max(40).optional(),
        avatarId: AvatarSchema.optional()
      })
      .parse(payload);
    return store.updateProfile(parsed.id, { name: parsed.name, avatarId: parsed.avatarId });
  });
  ipcMain.handle('store:delete-profile', (_, id: unknown) => {
    const profileId = z.string().min(1).parse(id);
    return store.deleteProfile(profileId);
  });
  ipcMain.handle('store:update-settings', (_, payload: unknown) => {
    const parsed = z.object({ profileId: z.string().min(1), patch: SettingsPatchSchema }).parse(payload);
    return store.updateSettings(parsed.profileId, parsed.patch);
  });
  ipcMain.handle('store:record-session', (_, payload: unknown) => {
    const parsed = RecordSessionSchema.parse(payload);
    return store.recordSession(parsed);
  });
  ipcMain.handle('store:save-paragraph', (_, payload: unknown) => {
    const parsed = SaveParagraphSchema.parse(payload);
    return store.saveCustomParagraph(parsed);
  });
  ipcMain.handle('store:delete-paragraph', (_, payload: unknown) => {
    const parsed = z.object({ profileId: z.string().min(1), paragraphId: z.string().min(1) }).parse(payload);
    return store.deleteCustomParagraph(parsed.profileId, parsed.paragraphId);
  });
  ipcMain.handle('store:reset-progress', (_, id: unknown) => {
    const profileId = z.string().min(1).parse(id);
    return store.resetLessonProgress(profileId);
  });

  ipcMain.handle('file:import-text', () => importTextDocument(mainWindow));
  ipcMain.handle('file:export-backup', async (_, profileIdRaw: unknown) => {
    const profileId = z.string().min(1).parse(profileIdRaw);
    const snap = store.getSnapshot();
    const profile = snap.profiles.find((p) => p.id === profileId);
    const progress = snap.progressByProfile[profileId];
    if (!profile || !progress) {
      return { canceled: false, error: 'Profile not found.' };
    }
    return exportProfileBackup(mainWindow, profile, progress);
  });
  ipcMain.handle('file:import-backup', async () => {
    const result = await readProfileBackup(mainWindow);
    if (!result.canceled && !result.error && result.profile && result.progress) {
      const nextStore = store.importProfileBackup(result.profile, result.progress);
      return { ...result, store: nextStore };
    }
    return result;
  });

  ipcMain.handle('shell:open-external', async (_, rawUrl: unknown) => {
    const urlStr = z.string().min(1).max(300).safeParse(rawUrl);
    if (!urlStr.success) {
      return { ok: false, error: 'Invalid link.' };
    }
    const allowed = isAllowedExternalUrl(urlStr.data);
    if (!allowed) {
      return { ok: false, error: 'Unsupported link protocol.' };
    }
    try {
      await shell.openExternal(allowed.toString());
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Unable to open link.'
      };
    }
  });

  nativeTheme.on('updated', () => {
    mainWindow?.webContents.send('theme:system-changed', nativeTheme.shouldUseDarkColors);
  });
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    const storePath = path.join(app.getPath('userData'), 'store.json');
    store = new StoreRepository(storePath);
    registerIpcHandlers();
    createWindow();
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });
}
