import type { LayoutId } from '@shared/types';
import { getKeyBinding } from './keymaps';

export interface MappedKeyOutput {
  /** Character output committed immediately into the typing session. */
  commitText: string;
  /** Physical character produced directly by the pressed key (for keyboard visual flash). */
  rawKeyOutput: string;
  /** Kept for UI compatibility; always empty when typing sequence matches layout order directly. */
  pendingVisualPrefix: string;
}

/**
 * Direct physical-key -> Myanmar Unicode character mapper.
 * Because `typingSession` orders expected target keystrokes directly according to the active
 * layout's orderMode (`'e-first'` by default, `'visual'`, or `'logical'`), every keypress
 * commits immediately with instant Free-flow feedback, exact breakdown progression, and zero
 * invisible prefix-buffer lag.
 */
export class VirtualInputMapper {
  private layoutId: LayoutId;

  constructor(layoutId: LayoutId = 'pyidaungsu-my3') {
    this.layoutId = layoutId;
  }

  setLayout(layoutId: LayoutId): void {
    this.layoutId = layoutId;
  }

  getLayoutId(): LayoutId {
    return this.layoutId;
  }

  getPendingVisualPrefix(): string {
    return '';
  }

  hasPendingPrefix(): boolean {
    return false;
  }

  resetBuffer(): void {
    // No pending buffer needed; every keypress maps directly.
  }

  handleBackspace(): boolean {
    return false;
  }

  flushBuffer(): string {
    return '';
  }

  mapKey(code: string, shiftKey: boolean): MappedKeyOutput | null {
    if (code === 'Space') {
      return {
        commitText: ' ',
        rawKeyOutput: ' ',
        pendingVisualPrefix: ''
      };
    }

    if (code === 'Enter') {
      return {
        commitText: '\n',
        rawKeyOutput: '\n',
        pendingVisualPrefix: ''
      };
    }

    const binding = getKeyBinding(this.layoutId, code);
    if (!binding) return null;

    const raw = shiftKey ? binding.shifted : binding.unshifted;
    return {
      commitText: raw,
      rawKeyOutput: raw,
      pendingVisualPrefix: ''
    };
  }
}
