import { MalagasyMusicEngine, MusicMood } from './music';

/**
 * Procedural Web Audio synthesizer inspired by Malagasy valiha / marimba chimes
 * with an integrated offline Malagasy background music loop (valiha + saxophone + kayamba).
 * Works completely offline with zero external audio files.
 */
export class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;
  private music: MalagasyMusicEngine;

  constructor(initialMuted = false, initialMusicEnabled = true) {
    this.muted = initialMuted;
    this.music = new MalagasyMusicEngine(initialMusicEnabled);
    this.music.setMuted(initialMuted);
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(m: boolean): void {
    this.muted = m;
    this.music.setMuted(m);
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    this.music.setMuted(this.muted);
    if (!this.muted) {
      this.unlock();
    }
    return this.muted;
  }

  public isMusicEnabled(): boolean {
    return this.music.isEnabled();
  }

  public setMusicEnabled(enabled: boolean): void {
    this.music.setEnabled(enabled);
    if (enabled && !this.muted) {
      this.unlock();
    }
  }

  public toggleMusic(): boolean {
    const next = !this.music.isEnabled();
    this.setMusicEnabled(next);
    return next;
  }

  public setMusicMood(mood: MusicMood): void {
    this.music.setMood(mood);
  }

  public stopMusic(): void {
    this.music.stop();
  }

  public unlock(): void {
    if (this.muted) return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
    }
    const attach = () => {
      if (this.ctx && this.ctx.state === 'running') {
        this.music.attachAndStart(this.ctx);
      }
    };
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().then(attach).catch(() => {});
    } else {
      attach();
    }
  }

  private playTone(params: {
    freq: number;
    endFreq?: number;
    duration: number;
    type?: OscillatorType;
    gain?: number;
    delay?: number;
    jitter?: number;
  }): void {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime + (params.delay ?? 0);
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const jitterMult = params.jitter ? 1 + (Math.random() * 2 - 1) * params.jitter : 1;
    const f0 = params.freq * jitterMult;
    osc.type = params.type ?? 'triangle';
    osc.frequency.setValueAtTime(f0, now);
    if (params.endFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, params.endFreq * jitterMult), now + params.duration);
    }

    const peak = params.gain ?? 0.14;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(peak, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + params.duration);

    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + params.duration + 0.02);
  }

  public playClick(): void {
    this.unlock();
    this.playTone({ freq: 520, endFreq: 680, duration: 0.06, type: 'sine', gain: 0.08, jitter: 0.05 });
  }

  public playDash(): void {
    this.playTone({ freq: 180, endFreq: 340, duration: 0.14, type: 'triangle', gain: 0.12, jitter: 0.08 });
  }

  public playCaseCross(caseIndex: number): void {
    // Valiha-like warm pentatonic climb
    const scale = [392, 440, 493.88, 587.33, 659.25, 783.99];
    const freq = scale[Math.min(scale.length - 1, Math.max(0, caseIndex))];
    this.playTone({ freq, duration: 0.16, type: 'triangle', gain: 0.11, jitter: 0.02 });
  }

  public playPickup(isManga: boolean): void {
    if (isManga) {
      this.playTone({ freq: 587.33, duration: 0.12, type: 'sine', gain: 0.11 });
      this.playTone({ freq: 880, duration: 0.18, type: 'triangle', gain: 0.1, delay: 0.06 });
    } else {
      this.playTone({ freq: 523.25, duration: 0.13, type: 'triangle', gain: 0.1, jitter: 0.04 });
    }
  }

  public playWindup(): void {
    this.playTone({ freq: 240, endFreq: 420, duration: 0.22, type: 'sawtooth', gain: 0.045 });
  }

  public playCapture(): void {
    this.playTone({ freq: 280, endFreq: 115, duration: 0.2, type: 'sawtooth', gain: 0.12 });
    this.playTone({ freq: 190, endFreq: 80, duration: 0.26, type: 'triangle', gain: 0.15, delay: 0.04 });
  }

  public playBounce(): void {
    this.playTone({ freq: 220, endFreq: 310, duration: 0.12, type: 'sine', gain: 0.12, jitter: 0.06 });
  }

  public playSafeEscape(): void {
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((f, i) => {
      this.playTone({ freq: f, duration: 0.18, type: 'triangle', gain: 0.11, delay: i * 0.07 });
    });
  }

  public playTurnSwap(): void {
    const notes = [392, 493.88, 587.33];
    notes.forEach((f, i) => {
      this.playTone({ freq: f, duration: 0.22, type: 'triangle', gain: 0.12, delay: i * 0.09 });
    });
  }

  public playVictory(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      this.playTone({ freq: f, duration: 0.28, type: 'triangle', gain: 0.13, delay: i * 0.09 });
    });
  }

  public playDefeat(): void {
    const notes = [392, 349.23, 293.66];
    notes.forEach((f, i) => {
      this.playTone({ freq: f, duration: 0.26, type: 'triangle', gain: 0.11, delay: i * 0.11 });
    });
  }
}
