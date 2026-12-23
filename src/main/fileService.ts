import fs from 'fs';
import path from 'path';
import { dialog, type BrowserWindow } from 'electron';
import type { BackupResult, ImportedFileResult, Profile, ProfileProgress } from '@shared/types';

const MAX_TEXT_IMPORT_BYTES = 512 * 1024; // 512 KB cap for snappy typing studio

export async function importTextDocument(window: BrowserWindow | null): Promise<ImportedFileResult> {
  const options: Electron.OpenDialogOptions = {
    title: 'Import Practice Text (.txt or .md)',
    properties: ['openFile'],
    filters: [
      { name: 'Text & Markdown', extensions: ['txt', 'md'] },
      { name: 'All Files', extensions: ['*'] }
    ]
  };
  const result = window
    ? await dialog.showOpenDialog(window, options)
    : await dialog.showOpenDialog(options);

  if (result.canceled || result.filePaths.length === 0) {
    return { canceled: true };
  }

  const filePath = result.filePaths[0];
  try {
    const stats = fs.statSync(filePath);
    if (stats.size > MAX_TEXT_IMPORT_BYTES) {
      return {
        canceled: false,
        error: 'File is larger than 512 KB. Please select a shorter practice text.'
      };
    }
    const content = fs.readFileSync(filePath, 'utf-8');
    return {
      canceled: false,
      fileName: path.basename(filePath, path.extname(filePath)),
      content
    };
  } catch (err) {
    return {
      canceled: false,
      error: err instanceof Error ? err.message : 'Unable to read selected file.'
    };
  }
}

export async function exportProfileBackup(
  window: BrowserWindow | null,
  profile: Profile,
  progress: ProfileProgress
): Promise<BackupResult> {
  const safeName = profile.name.replace(/[^a-zA-Z0-9_-]/g, '-').toLowerCase() || 'profile';
  const options: Electron.SaveDialogOptions = {
    title: 'Export Profile Backup',
    defaultPath: `moonlit-lotus-${safeName}-backup.json`,
    filters: [{ name: 'JSON Backup', extensions: ['json'] }]
  };
  const result = window
    ? await dialog.showSaveDialog(window, options)
    : await dialog.showSaveDialog(options);

  if (result.canceled || !result.filePath) {
    return { canceled: true };
  }

  try {
    const payload = {
      app: 'moonlit-lotus-typing',
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      profile,
      progress
    };
    fs.writeFileSync(result.filePath, JSON.stringify(payload, null, 2), 'utf-8');
    return { canceled: false, filePath: result.filePath };
  } catch (err) {
    return {
      canceled: false,
      error: err instanceof Error ? err.message : 'Failed to save backup file.'
    };
  }
}

export async function readProfileBackup(window: BrowserWindow | null): Promise<BackupResult> {
  const options: Electron.OpenDialogOptions = {
    title: 'Import Profile Backup (.json)',
    properties: ['openFile'],
    filters: [{ name: 'JSON Backup', extensions: ['json'] }]
  };
  const result = window
    ? await dialog.showOpenDialog(window, options)
    : await dialog.showOpenDialog(options);

  if (result.canceled || result.filePaths.length === 0) {
    return { canceled: true };
  }

  try {
    const raw = fs.readFileSync(result.filePaths[0], 'utf-8');
    const parsed = JSON.parse(raw) as {
      app?: string;
      profile?: Profile;
      progress?: ProfileProgress;
    };
    if (
      parsed.app !== 'moonlit-lotus-typing' ||
      !parsed.profile ||
      !parsed.progress
    ) {
      return {
        canceled: false,
        error: 'This file is not a valid Moonlit Lotus Myanmar Typing backup.'
      };
    }
    return {
      canceled: false,
      filePath: result.filePaths[0],
      profile: parsed.profile,
      progress: parsed.progress
    };
  } catch (err) {
    return {
      canceled: false,
      error: err instanceof Error ? err.message : 'Failed to read backup file.'
    };
  }
}
