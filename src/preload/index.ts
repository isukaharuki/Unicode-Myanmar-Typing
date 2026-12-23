import { contextBridge, ipcRenderer } from 'electron';
import type {
  AppSettings,
  BackupResult,
  CreateProfilePayload,
  ImportedFileResult,
  RecordSessionPayload,
  SaveCustomParagraphPayload,
  StoreData,
  UpdateProfilePayload
} from '@shared/types';

export interface ElectronApi {
  minimizeWindow: () => Promise<void>;
  toggleMaximizeWindow: () => Promise<boolean>;
  closeWindow: () => Promise<void>;
  isWindowMaximized: () => Promise<boolean>;
  onMaximizedChanged: (callback: (isMaximized: boolean) => void) => () => void;
  getSystemIsDark: () => Promise<boolean>;
  onSystemThemeChanged: (callback: (isDark: boolean) => void) => () => void;
  getStore: () => Promise<StoreData>;
  setActiveProfile: (profileId: string) => Promise<StoreData>;
  createProfile: (payload: CreateProfilePayload) => Promise<StoreData>;
  updateProfile: (payload: UpdateProfilePayload) => Promise<StoreData>;
  deleteProfile: (profileId: string) => Promise<StoreData>;
  updateSettings: (profileId: string, patch: Partial<AppSettings>) => Promise<StoreData>;
  recordSession: (payload: RecordSessionPayload) => Promise<StoreData>;
  saveCustomParagraph: (payload: SaveCustomParagraphPayload) => Promise<StoreData>;
  deleteCustomParagraph: (profileId: string, paragraphId: string) => Promise<StoreData>;
  resetProgress: (profileId: string) => Promise<StoreData>;
  importTextFile: () => Promise<ImportedFileResult>;
  exportProfileBackup: (profileId: string) => Promise<BackupResult>;
  importProfileBackup: () => Promise<BackupResult & { store?: StoreData }>;
  openExternal: (url: string) => Promise<{ ok: boolean; error?: string }>;
}

const api: ElectronApi = {
  minimizeWindow: () => ipcRenderer.invoke('window:minimize'),
  toggleMaximizeWindow: () => ipcRenderer.invoke('window:toggle-maximize'),
  closeWindow: () => ipcRenderer.invoke('window:close'),
  isWindowMaximized: () => ipcRenderer.invoke('window:is-maximized'),
  onMaximizedChanged: (callback) => {
    const listener = (_: Electron.IpcRendererEvent, value: boolean): void => callback(value);
    ipcRenderer.on('window:maximized-changed', listener);
    return () => ipcRenderer.removeListener('window:maximized-changed', listener);
  },
  getSystemIsDark: () => ipcRenderer.invoke('theme:system-is-dark'),
  onSystemThemeChanged: (callback) => {
    const listener = (_: Electron.IpcRendererEvent, value: boolean): void => callback(value);
    ipcRenderer.on('theme:system-changed', listener);
    return () => ipcRenderer.removeListener('theme:system-changed', listener);
  },
  getStore: () => ipcRenderer.invoke('store:get'),
  setActiveProfile: (profileId) => ipcRenderer.invoke('store:set-active-profile', profileId),
  createProfile: (payload) => ipcRenderer.invoke('store:create-profile', payload),
  updateProfile: (payload) => ipcRenderer.invoke('store:update-profile', payload),
  deleteProfile: (profileId) => ipcRenderer.invoke('store:delete-profile', profileId),
  updateSettings: (profileId, patch) => ipcRenderer.invoke('store:update-settings', { profileId, patch }),
  recordSession: (payload) => ipcRenderer.invoke('store:record-session', payload),
  saveCustomParagraph: (payload) => ipcRenderer.invoke('store:save-paragraph', payload),
  deleteCustomParagraph: (profileId, paragraphId) =>
    ipcRenderer.invoke('store:delete-paragraph', { profileId, paragraphId }),
  resetProgress: (profileId) => ipcRenderer.invoke('store:reset-progress', profileId),
  importTextFile: () => ipcRenderer.invoke('file:import-text'),
  exportProfileBackup: (profileId) => ipcRenderer.invoke('file:export-backup', profileId),
  importProfileBackup: () => ipcRenderer.invoke('file:import-backup'),
  openExternal: (url) => ipcRenderer.invoke('shell:open-external', url)
};

contextBridge.exposeInMainWorld('api', api);
