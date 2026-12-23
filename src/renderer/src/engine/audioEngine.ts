/**
 * Pure procedural Web Audio synthesizer for peaceful, soft-fantasy typing feedback.
 * Zero external audio assets — works completely offline.
 */

// Calm F-major pentatonic frequencies (gentle kalimba/harp feel)
const PENTATONIC_NOTES = [349.23, 392.0, 440.0, 523.25, 587.33, 698.46, 783.99];

export class PeacefulAudioEngine {
  private ctx: AudioContext | null = null;
  private sfxEnabled = true;
  private sfxVolume = 0.45;
  private ambientEnabled = false;
  private ambientVolume = 0.2;
  private ambientGain: GainNode | null = null;
  private ambientOscs: OscillatorNode[] = [];
  private noteCursor = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => undefined);
    }
    return this.ctx;
  }

  configure(opts: {
    sfxEnabled: boolean;
    sfxVolume: number;
    ambientEnabled: boolean;
    ambientVolume: number;
  }): void {
    this.sfxEnabled = opts.sfxEnabled;
    this.sfxVolume = Math.max(0, Math.min(1, opts.sfxVolume));
    const ambientChanged = this.ambientEnabled !== opts.ambientEnabled;
    this.ambientEnabled = opts.ambientEnabled;
    this.ambientVolume = Math.max(0, Math.min(1, opts.ambientVolume));

    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setTargetAtTime(
        this.ambientEnabled ? this.ambientVolume * 0.08 : 0,
        this.ctx.currentTime,
        0.25
      );
    }

    if (ambientChanged) {
      if (this.ambientEnabled) {
        this.startAmbient();
      } else {
        this.stopAmbient();
      }
    }
  }

  playKeyChime(): void {
    if (!this.sfxEnabled || this.sfxVolume <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const baseFreq = PENTATONIC_NOTES[this.noteCursor % PENTATONIC_NOTES.length];
    this.noteCursor = (this.noteCursor + (Math.random() > 0.35 ? 1 : 2)) % PENTATONIC_NOTES.length;

    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(baseFreq * 2, now);

    const hGain = ctx.createGain();
    hGain.gain.setValueAtTime(0.18, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, now);

    const peak = this.sfxVolume * 0.14;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);

    osc.connect(filter);
    harmonic.connect(hGain);
    hGain.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + 0.3);
    harmonic.stop(now + 0.3);
  }

  playMistakeThud(): void {
    if (!this.sfxEnabled || this.sfxVolume <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(112, now + 0.09);

    const peak = this.sfxVolume * 0.14;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  playBackspace(): void {
    if (!this.sfxEnabled || this.sfxVolume <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(210, now + 0.055);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(this.sfxVolume * 0.07, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  playComboSparkle(): void {
    if (!this.sfxEnabled || this.sfxVolume <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [698.46, 880.0, 1046.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.055);
      gain.gain.setValueAtTime(0.0001, now + i * 0.055);
      gain.gain.linearRampToValueAtTime(this.sfxVolume * 0.08, now + i * 0.055 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.055 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.48);
    });
  }

  playCompletionChord(stars: 0 | 1 | 2 | 3): void {
    if (!this.sfxEnabled || this.sfxVolume <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Soft Fmaj9 shimmering harp arpeggio
    const chord =
      stars === 3
        ? [261.63, 349.23, 440.0, 523.25, 659.25, 783.99, 1046.5]
        : stars === 2
          ? [261.63, 349.23, 440.0, 523.25, 659.25]
          : [261.63, 349.23, 440.0, 523.25];

    chord.forEach((freq, i) => {
      const start = now + i * 0.085;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(this.sfxVolume * 0.12, start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 1.3);
    });
  }

  startAmbient(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.ambientOscs.length > 0) return;

    const masterGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, ctx.currentTime);

    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.gain.linearRampToValueAtTime(this.ambientVolume * 0.08, ctx.currentTime + 1.2);

    // Gentle warm drone chord (F2, C3, A3) with subtle detune shimmer
    const freqs = [174.61, 261.63, 329.63];
    const oscs: OscillatorNode[] = freqs.map((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.detune.setValueAtTime((idx - 1) * 4, ctx.currentTime);
      osc.connect(filter);
      osc.start();
      return osc;
    });

    filter.connect(masterGain);
    masterGain.connect(ctx.destination);
    this.ambientGain = masterGain;
    this.ambientOscs = oscs;
  }

  stopAmbient(): void {
    if (!this.ctx || !this.ambientGain) return;
    const now = this.ctx.currentTime;
    const gain = this.ambientGain;
    const oscs = this.ambientOscs;
    this.ambientGain = null;
    this.ambientOscs = [];

    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(gain.gain.value, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);

    setTimeout(() => {
      oscs.forEach((osc) => {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          // ignore already stopped
        }
      });
      try {
        gain.disconnect();
      } catch {
        // ignore
      }
    }, 600);
  }
}

export const audioEngine = new PeacefulAudioEngine();
