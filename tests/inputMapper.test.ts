import { describe, expect, it } from 'vitest';
import { VirtualInputMapper } from '@/engine/inputMapper';

describe('VirtualInputMapper', () => {
  it('commits every keystroke immediately without stalling on prefix buffers', () => {
    const mapper = new VirtualInputMapper('pyidaungsu-my3');
    const e = mapper.mapKey('KeyA', false);
    const ra = mapper.mapKey('Digit7', true);
    const aa = mapper.mapKey('KeyM', false);
    const nga = mapper.mapKey('KeyI', false);
    const asat = mapper.mapKey('KeyF', false);
    expect([e, ra, aa, nga, asat].map((x) => x?.commitText)).toEqual(['ေ', 'ရ', 'ာ', 'င', '်']);
    expect(e?.pendingVisualPrefix).toBe('');
  });

  it('maps f -> Asat (်) and Shift+F -> Virama (္)', () => {
    const mapper = new VirtualInputMapper('pyidaungsu-my3');
    expect(mapper.mapKey('KeyF', false)?.commitText).toBe('\u103A');
    expect(mapper.mapKey('KeyF', true)?.commitText).toBe('\u1039');
  });

  it('maps Space and Enter cleanly', () => {
    const mapper = new VirtualInputMapper('pyidaungsu-my3');
    expect(mapper.mapKey('Space', false)?.commitText).toBe(' ');
    expect(mapper.mapKey('Enter', false)?.commitText).toBe('\n');
  });

  it('returns null for non-printable modifier keys', () => {
    const mapper = new VirtualInputMapper('pyidaungsu-my3');
    expect(mapper.mapKey('ShiftLeft', true)).toBeNull();
    expect(mapper.mapKey('ControlLeft', false)).toBeNull();
  });
});
