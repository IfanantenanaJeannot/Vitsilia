/**
 * Offline procedural Malagasy background music synthesizer (Valiha + Alto Saxophone + Kayamba + Amponga).
 * Uses Karplus-Strong plucked bamboo harp synthesis, formant-filtered reed saxophone with delayed vibrato,
 * and a joyful 12/8 Salegy / Hira Gasy groove in G Major — 100% offline with zero external audio files.
 */

export type MusicMood = 'title' | 'playing' | 'paused' | 'gameover';

export interface MusicNoteEvent {
  bar: number;
  step: number; // 0..11 (12/8 eighth-note subdivisions)
  midi: number;
  durSteps: number;
  vel: number;
  scoop?: boolean;
}

export interface MalagasyLoopData {
  bpmDottedQuarter: number;
  bars: number;
  stepsPerBar: number;
  stepDurationSec: number;
  valiha: MusicNoteEvent[];
  sax: MusicNoteEvent[];
  bass: MusicNoteEvent[];
  chords: string[];
}

export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// G Major scale MIDI reference (classic joyful highland Malagasy valiha tuning)
// G3=55, A3=57, B3=59, C4=60, D4=62, E4=64, F#4=66, G4=67, A4=69, B4=71, C5=72, D5=74, E5=76, F#5=78, G5=79
const CHORD_VOICINGS: Record<string, { bass: number; bass5: number; arpeggio: number[] }> = {
  G: { bass: 43, bass5: 50, arpeggio: [55, 59, 62, 67, 71, 74] },
  C: { bass: 48, bass5: 43, arpeggio: [60, 64, 67, 72, 76, 79] },
  D: { bass: 50, bass5: 45, arpeggio: [57, 62, 66, 69, 74, 78] },
  Em: { bass: 40, bass5: 47, arpeggio: [55, 59, 64, 67, 71, 76] },
  Am: { bass: 45, bass5: 52, arpeggio: [57, 60, 64, 69, 72, 76] },
};

/**
 * Pure musical composition generator for a 16-bar 12/8 Malagasy loop.
 * Exported so unit tests can verify tuning, rhythm alignment, and seamless loop length.
 */
export function composeMalagasyLoop(): MalagasyLoopData {
  const bpmDottedQuarter = 114;
  const stepsPerBar = 12;
  // 1 dotted-quarter = 3 eighth-note steps
  const stepDurationSec = 60 / (bpmDottedQuarter * 3);
  const chords = [
    // Section A: Sunny Antananarivo / An-tsaha bounce
    'G', 'C', 'D', 'G',
    // Section B: Soaring open-field chorus
    'Em', 'C', 'G', 'D',
    // Section C: Call-and-response valiha ostinato + expressive sax solo
    'G', 'D', 'Em', 'C',
    // Section D: Joyful cadential lift back into bar 1
    'Am', 'C', 'D', 'G',
  ];

  const valiha: MusicNoteEvent[] = [];
  const bass: MusicNoteEvent[] = [];

  // Classic interlocking tubular valiha 12/8 arpeggio pattern (like two hands alternating left/right strings)
  const arpPatterns = [
    [0, 2, 4, 3, 1, 5, 2, 4, 3, 0, 4, 2],
    [0, 3, 2, 5, 4, 1, 3, 5, 2, 4, 1, 3],
    [1, 4, 2, 5, 3, 0, 4, 2, 5, 3, 4, 1],
    [0, 2, 3, 4, 5, 3, 2, 4, 3, 1, 2, 0],
  ];

  chords.forEach((chordName, bar) => {
    const v = CHORD_VOICINGS[chordName];
    const pat = arpPatterns[bar % arpPatterns.length];

    // Valiha plucks on energetic 12/8 pattern with tiny natural accenting on 0, 3, 6, 9
    for (let step = 0; step < stepsPerBar; step++) {
      // Leave tiny playful breath on occasional off-beat step 10 in turnaround bars
      if (bar % 4 === 3 && step === 10) continue;
      const idx = pat[step];
      const midi = v.arpeggio[idx];
      const isDownbeat = step % 3 === 0;
      const vel = isDownbeat ? 0.85 : step % 3 === 2 ? 0.62 : 0.48;
      valiha.push({ bar, step, midi, durSteps: isDownbeat ? 5 : 3.5, vel });
    }

    // Add high sparkling valiha counter-pluck on beat 7 of B/C sections
    if (bar >= 4 && bar < 12) {
      valiha.push({ bar, step: 6, midi: v.arpeggio[5] + 12 <= 86 ? v.arpeggio[5] + 12 : v.arpeggio[4], durSteps: 4, vel: 0.42 });
    }

    // Warm root-fifth bouncy bass (12/8 groove: beat 1, skip-bounce beat 6, beat 7, beat 10 pickup)
    bass.push({ bar, step: 0, midi: v.bass, durSteps: 4, vel: 0.88 });
    bass.push({ bar, step: 5, midi: v.bass, durSteps: 1.5, vel: 0.45 });
    bass.push({ bar, step: 6, midi: v.bass5, durSteps: 3.2, vel: 0.72 });
    bass.push({ bar, step: 10, midi: v.bass5, durSteps: 2, vel: 0.56 });
  });

  // Expressive Alto Saxophone Malagasy melody (lyrical, sunny, call-and-response with breathing space!)
  const sax: MusicNoteEvent[] = [
    // Bar 0 (G): Warm opening entrance
    { bar: 0, step: 3, midi: 67, durSteps: 2.5, vel: 0.78, scoop: true },
    { bar: 0, step: 6, midi: 71, durSteps: 3, vel: 0.88 },
    { bar: 0, step: 9, midi: 74, durSteps: 3, vel: 0.92, scoop: true },
    // Bar 1 (C): Sunny answer
    { bar: 1, step: 0, midi: 76, durSteps: 5, vel: 0.94 },
    { bar: 1, step: 6, midi: 74, durSteps: 2.5, vel: 0.76 },
    { bar: 1, step: 9, midi: 72, durSteps: 2.5, vel: 0.72 },
    // Bar 2 (D): Lilting rise
    { bar: 2, step: 0, midi: 69, durSteps: 4, vel: 0.84, scoop: true },
    { bar: 2, step: 6, midi: 71, durSteps: 2, vel: 0.72 },
    { bar: 2, step: 9, midi: 74, durSteps: 3, vel: 0.86 },
    // Bar 3 (G): Settling phrase
    { bar: 3, step: 0, midi: 71, durSteps: 3, vel: 0.8 },
    { bar: 3, step: 3, midi: 69, durSteps: 2.2, vel: 0.7 },
    { bar: 3, step: 6, midi: 67, durSteps: 4.5, vel: 0.82 },

    // Bar 4 (Em): Expressive lift
    { bar: 4, step: 0, midi: 76, durSteps: 3.5, vel: 0.9, scoop: true },
    { bar: 4, step: 6, midi: 74, durSteps: 2.5, vel: 0.78 },
    { bar: 4, step: 9, midi: 71, durSteps: 3, vel: 0.84 },
    // Bar 5 (C): Singing upper arch
    { bar: 5, step: 0, midi: 72, durSteps: 3, vel: 0.82 },
    { bar: 5, step: 3, midi: 76, durSteps: 3, vel: 0.92, scoop: true },
    { bar: 5, step: 6, midi: 79, durSteps: 5, vel: 0.96 },
    // Bar 6 (G): Playful descent
    { bar: 6, step: 0, midi: 74, durSteps: 3, vel: 0.85 },
    { bar: 6, step: 3, midi: 71, durSteps: 2.5, vel: 0.78 },
    { bar: 6, step: 6, midi: 74, durSteps: 5, vel: 0.88 },
    // Bar 7 (D): Breath / call setup
    { bar: 7, step: 0, midi: 74, durSteps: 2.5, vel: 0.82 },
    { bar: 7, step: 3, midi: 72, durSteps: 2, vel: 0.72 },
    { bar: 7, step: 6, midi: 69, durSteps: 3.5, vel: 0.78 },

    // Bar 8 (G): Brief valiha solo break (bars 8..9 first half)
    // Bar 9 (D): Joyful sax re-entry pickup!
    { bar: 9, step: 6, midi: 69, durSteps: 2, vel: 0.75, scoop: true },
    { bar: 9, step: 9, midi: 71, durSteps: 1.5, vel: 0.78 },
    { bar: 9, step: 11, midi: 74, durSteps: 1.2, vel: 0.84 },
    // Bar 10 (Em): Danceable salegy-lilt syncopation
    { bar: 10, step: 0, midi: 76, durSteps: 2.5, vel: 0.92 },
    { bar: 10, step: 3, midi: 74, durSteps: 1.8, vel: 0.76 },
    { bar: 10, step: 6, midi: 76, durSteps: 2.5, vel: 0.9 },
    { bar: 10, step: 9, midi: 79, durSteps: 3, vel: 0.95, scoop: true },
    // Bar 11 (C): Sparkling peak
    { bar: 11, step: 0, midi: 76, durSteps: 3, vel: 0.88 },
    { bar: 11, step: 3, midi: 72, durSteps: 2.5, vel: 0.78 },
    { bar: 11, step: 6, midi: 74, durSteps: 4.5, vel: 0.86 },

    // Bar 12 (Am): Warm reflective cadence
    { bar: 12, step: 0, midi: 72, durSteps: 4, vel: 0.82, scoop: true },
    { bar: 12, step: 6, midi: 69, durSteps: 3, vel: 0.78 },
    { bar: 12, step: 9, midi: 72, durSteps: 2.5, vel: 0.8 },
    // Bar 13 (C): Rising energy
    { bar: 13, step: 0, midi: 76, durSteps: 3, vel: 0.88 },
    { bar: 13, step: 3, midi: 74, durSteps: 2.5, vel: 0.8 },
    { bar: 13, step: 6, midi: 72, durSteps: 3.5, vel: 0.84 },
    // Bar 14 (D): Anticipation
    { bar: 14, step: 0, midi: 74, durSteps: 4, vel: 0.9, scoop: true },
    { bar: 14, step: 6, midi: 78, durSteps: 3, vel: 0.92 },
    { bar: 14, step: 9, midi: 76, durSteps: 2.5, vel: 0.84 },
    // Bar 15 (G): Home arrival with breath before looping
    { bar: 15, step: 0, midi: 79, durSteps: 6, vel: 0.94 },
    { bar: 15, step: 9, midi: 74, durSteps: 2, vel: 0.68 },
  ];

  return {
    bpmDottedQuarter,
    bars: chords.length,
    stepsPerBar,
    stepDurationSec,
    valiha,
    sax,
    bass,
    chords,
  };
}

/**
 * Generates a Karplus-Strong plucked bamboo valiha string AudioBuffer using fractional delay interpolation
 * so every string stays strictly in tune across the entire G Major range.
 */
function buildValihaStringBuffer(ctx: AudioContext, freq: number): AudioBuffer {
  const sr = ctx.sampleRate;
  const duration = 1.45;
  const length = Math.ceil(sr * duration);
  const buffer = ctx.createBuffer(1, length, sr);
  const out = buffer.getChannelData(0);

  const period = sr / freq;
  const maxDelay = Math.ceil(period) + 4;
  const ring = new Float32Array(maxDelay);

  // Fill excitation with warm plucked bamboo transient (pick-position comb + soft triangle)
  const initLen = Math.floor(period);
  const pickPos = Math.max(1, Math.floor(initLen * 0.22));
  const noiseRaw = new Float32Array(initLen);
  for (let i = 0; i < initLen; i++) {
    const tri = i < initLen * 0.35 ? i / (initLen * 0.35) : 1 - (i - initLen * 0.35) / (initLen * 0.65);
    noiseRaw[i] = (Math.random() * 2 - 1) * 0.55 + (tri * 2 - 1) * 0.45;
  }
  for (let i = 0; i < initLen; i++) {
    const comb = i >= pickPos ? noiseRaw[i] - 0.55 * noiseRaw[i - pickPos] : noiseRaw[i];
    ring[i] = comb * 0.72;
  }

  let writeIdx = initLen % maxDelay;
  // Slightly faster damping on highest strings for authentic bamboo harp tone
  const damping = freq > 650 ? 0.992 : freq > 400 ? 0.9945 : 0.996;
  let lastLow = 0;

  for (let n = 0; n < length; n++) {
    let readPos = writeIdx - period;
    while (readPos < 0) readPos += maxDelay;
    const i0 = Math.floor(readPos);
    const frac = readPos - i0;
    const i1 = (i0 + 1) % maxDelay;
    const sample = ring[i0] * (1 - frac) + ring[i1] * frac;

    // Classic one-pole lowpass feedback damping for woody nylon/bamboo decay
    const filtered = (sample * 0.65 + lastLow * 0.35) * damping;
    lastLow = sample;

    out[n] = sample;
    ring[writeIdx] = filtered;
    writeIdx = (writeIdx + 1) % maxDelay;
  }

  // Smooth tail fade to avoid any zero-crossing click
  const fadeSamples = Math.min(2048, length);
  for (let i = 0; i < fadeSamples; i++) {
    out[length - 1 - i] *= i / fadeSamples;
  }
  return buffer;
}

/**
 * Generates a gentle sunny outdoor courtyard reverb impulse response procedurally.
 */
function buildCourtyardReverbIR(ctx: AudioContext): AudioBuffer {
  const sr = ctx.sampleRate;
  const len = Math.floor(sr * 1.15);
  const ir = ctx.createBuffer(2, len, sr);
  for (let ch = 0; ch < 2; ch++) {
    const data = ir.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      const env = Math.pow(1 - t, 3.2) * (i < 180 ? i / 180 : 1);
      data[i] = (Math.random() * 2 - 1) * env * 0.32;
    }
  }
  return ir;
}

export class MalagasyMusicEngine {
  private ctx: AudioContext | null = null;
  private loop: MalagasyLoopData;
  private masterGain: GainNode | null = null;
  private masterFilter: BiquadFilterNode | null = null;
  private dryBus: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private reverbSend: GainNode | null = null;
  private valihaBodyFilter: BiquadFilterNode | null = null;

  private valihaCache = new Map<number, AudioBuffer>();
  private noiseBuffer: AudioBuffer | null = null;

  private timerId: number | null = null;
  private isPlaying = false;
  private enabled = true;
  private muted = false;
  private mood: MusicMood = 'title';

  private nextStepTime = 0;
  private currentAbsStep = 0;
  private valihaByStep = new Map<number, MusicNoteEvent[]>();
  private saxByStep = new Map<number, MusicNoteEvent[]>();
  private bassByStep = new Map<number, MusicNoteEvent[]>();
  private totalSteps: number;

  constructor(initialEnabled = true) {
    this.enabled = initialEnabled;
    this.loop = composeMalagasyLoop();
    this.totalSteps = this.loop.bars * this.loop.stepsPerBar;

    for (const ev of this.loop.valiha) {
      const abs = ev.bar * this.loop.stepsPerBar + ev.step;
      const list = this.valihaByStep.get(abs) ?? [];
      list.push(ev);
      this.valihaByStep.set(abs, list);
    }
    for (const ev of this.loop.sax) {
      const abs = ev.bar * this.loop.stepsPerBar + ev.step;
      const list = this.saxByStep.get(abs) ?? [];
      list.push(ev);
      this.saxByStep.set(abs, list);
    }
    for (const ev of this.loop.bass) {
      const abs = ev.bar * this.loop.stepsPerBar + ev.step;
      const list = this.bassByStep.get(abs) ?? [];
      list.push(ev);
      this.bassByStep.set(abs, list);
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    this.applyGainTarget();
    if (next && this.ctx && this.ctx.state === 'running' && !this.muted && !this.isPlaying) {
      this.startScheduler();
    }
  }

  public setMuted(m: boolean): void {
    this.muted = m;
    this.applyGainTarget();
  }

  public setMood(mood: MusicMood): void {
    this.mood = mood;
    this.applyGainTarget();
  }

  public attachAndStart(ctx: AudioContext): void {
    if (this.ctx !== ctx) {
      this.ctx = ctx;
      this.valihaCache.clear();
      this.buildGraph(ctx);
    }
    this.applyGainTarget();
    if (!this.isPlaying && this.enabled && !this.muted && ctx.state === 'running') {
      this.startScheduler();
    }
  }

  public stop(): void {
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    this.isPlaying = false;
  }

  private buildGraph(ctx: AudioContext): void {
    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.0001;

    const masterFilter = ctx.createBiquadFilter();
    masterFilter.type = 'lowpass';
    masterFilter.frequency.value = 14000;
    masterFilter.Q.value = 0.5;

    const dryBus = ctx.createGain();
    dryBus.gain.value = 0.88;

    const reverbNode = ctx.createConvolver();
    reverbNode.buffer = buildCourtyardReverbIR(ctx);

    const reverbSend = ctx.createGain();
    reverbSend.gain.value = 0.24;

    // Gentle bamboo tube resonance shaping for the Valiha bus
    const valihaBody = ctx.createBiquadFilter();
    valihaBody.type = 'peaking';
    valihaBody.frequency.value = 540;
    valihaBody.Q.value = 1.6;
    valihaBody.gain.value = 3.5;

    // Noise buffer for kayamba shaker & sax breath transient
    const noiseLen = Math.floor(ctx.sampleRate * 0.5);
    const noise = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
    const nd = noise.getChannelData(0);
    for (let i = 0; i < noiseLen; i++) nd[i] = Math.random() * 2 - 1;
    this.noiseBuffer = noise;

    valihaBody.connect(dryBus);
    valihaBody.connect(reverbSend);
    dryBus.connect(masterFilter);
    reverbSend.connect(reverbNode);
    reverbNode.connect(masterFilter);
    masterFilter.connect(masterGain);
    masterGain.connect(ctx.destination);

    this.masterGain = masterGain;
    this.masterFilter = masterFilter;
    this.dryBus = dryBus;
    this.reverbNode = reverbNode;
    this.reverbSend = reverbSend;
    this.valihaBodyFilter = valihaBody;
  }

  private applyGainTarget(): void {
    if (!this.ctx || !this.masterGain || !this.masterFilter) return;
    const now = this.ctx.currentTime;
    const shouldPlay = this.enabled && !this.muted;
    let targetGain = 0.0001;
    let targetCutoff = 14000;

    if (shouldPlay) {
      if (this.mood === 'playing') {
        targetGain = 0.42;
        targetCutoff = 14000;
      } else if (this.mood === 'title') {
        targetGain = 0.28;
        targetCutoff = 9200;
      } else if (this.mood === 'paused') {
        targetGain = 0.14;
        targetCutoff = 2100;
      } else {
        targetGain = 0.1;
        targetCutoff = 3200;
      }
    }

    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(targetGain, now, 0.12);
    this.masterFilter.frequency.cancelScheduledValues(now);
    this.masterFilter.frequency.setTargetAtTime(targetCutoff, now, 0.18);
  }

  private startScheduler(): void {
    if (!this.ctx || this.isPlaying) return;
    this.isPlaying = true;
    this.nextStepTime = this.ctx.currentTime + 0.06;

    const scheduleAhead = 0.16;
    this.timerId = window.setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running') return;
      if (!this.enabled || this.muted) {
        // Keep clock aligned without spawning silent notes
        if (this.nextStepTime < this.ctx.currentTime) {
          this.nextStepTime = this.ctx.currentTime + 0.08;
        }
        return;
      }
      while (this.nextStepTime < this.ctx.currentTime + scheduleAhead) {
        const stepInLoop = this.currentAbsStep % this.totalSteps;
        const loopPass = Math.floor(this.currentAbsStep / this.totalSteps);
        this.scheduleStep(stepInLoop, loopPass, this.nextStepTime);
        this.nextStepTime += this.loop.stepDurationSec;
        this.currentAbsStep++;
      }
    }, 28);
  }

  private getValihaBuffer(midi: number): AudioBuffer | null {
    if (!this.ctx) return null;
    const cached = this.valihaCache.get(midi);
    if (cached) return cached;
    const buf = buildValihaStringBuffer(this.ctx, midiToFreq(midi));
    this.valihaCache.set(midi, buf);
    return buf;
  }

  private scheduleStep(stepInLoop: number, loopPass: number, time: number): void {
    if (!this.ctx || !this.dryBus || !this.reverbSend || !this.valihaBodyFilter) return;

    const stepInBar = stepInLoop % this.loop.stepsPerBar;
    const isEvenLoop = loopPass % 2 === 1;

    // 1) Valiha bamboo harp strings (alternating stereo left/right like real two-hand plucking!)
    const vNotes = this.valihaByStep.get(stepInLoop);
    if (vNotes) {
      for (let i = 0; i < vNotes.length; i++) {
        const ev = vNotes[i];
        const midi = isEvenLoop && i === 0 && ev.midi >= 74 && stepInBar % 6 === 0 ? ev.midi - 12 : ev.midi;
        this.playValihaNote(midi, time, ev.vel * (this.mood === 'title' ? 0.9 : 1), stepInBar % 2 === 0 ? -0.36 : 0.36);
      }
    }

    // 2) Expressive Alto Saxophone lead (plays warmly during gameplay & lightly on title)
    const sNotes = this.saxByStep.get(stepInLoop);
    if (sNotes && this.mood !== 'gameover') {
      const saxGainMult = this.mood === 'title' ? 0.62 : 1.0;
      for (const ev of sNotes) {
        this.playSaxNote(
          ev.midi,
          time,
          ev.durSteps * this.loop.stepDurationSec,
          ev.vel * saxGainMult,
          Boolean(ev.scoop)
        );
      }
    }

    // 3) Kayamba (Malagasy bamboo rattle shaker in crisp 12/8 bounce)
    if (this.mood === 'playing' || this.mood === 'title') {
      const kMult = this.mood === 'title' ? 0.48 : 0.85;
      if (stepInBar % 3 === 0) {
        this.playKayamba(time, 0.16 * kMult, 5200, 0.055);
      } else if (stepInBar % 3 === 2) {
        this.playKayamba(time, 0.095 * kMult, 6400, 0.038);
      }
    }

    // 4) Soft Amponga (warm hand drum) + Bass pulse (fullest during gameplay)
    if (this.mood === 'playing') {
      if (stepInBar === 0) this.playAmponga(time, 108, 0.24);
      else if (stepInBar === 6) this.playAmponga(time, 94, 0.19);
      else if (stepInBar === 9) this.playAmponga(time, 148, 0.11);

      const bNotes = this.bassByStep.get(stepInLoop);
      if (bNotes) {
        for (const ev of bNotes) {
          this.playBassNote(ev.midi, time, ev.durSteps * this.loop.stepDurationSec, ev.vel);
        }
      }
    } else if (this.mood === 'title' && stepInBar === 0) {
      const bNotes = this.bassByStep.get(stepInLoop);
      if (bNotes) {
        this.playBassNote(bNotes[0].midi, time, 6 * this.loop.stepDurationSec, 0.5);
      }
    }
  }

  private playValihaNote(midi: number, time: number, vel: number, panValue: number): void {
    if (!this.ctx || !this.valihaBodyFilter) return;
    const buf = this.getValihaBuffer(midi);
    if (!buf) return;

    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const gain = this.ctx.createGain();
    const peak = 0.26 * vel;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peak, time + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 1.38);

    const panner = this.ctx.createStereoPanner();
    panner.pan.setValueAtTime(panValue, time);

    src.connect(gain);
    gain.connect(panner);
    panner.connect(this.valihaBodyFilter);

    src.start(time);
    src.stop(time + 1.44);
  }

  private playSaxNote(midi: number, time: number, duration: number, vel: number, scoop: boolean): void {
    if (!this.ctx || !this.dryBus || !this.reverbSend) return;
    const freq = midiToFreq(midi);
    const totalDur = Math.max(0.14, duration);

    // Warm dual-reed oscillator pair (rich alto sax body)
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const oscSub = this.ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc2.type = 'sawtooth';
    oscSub.type = 'triangle';

    const startFreq = scoop ? freq * 0.935 : freq;
    osc1.frequency.setValueAtTime(startFreq, time);
    osc2.frequency.setValueAtTime(startFreq * 1.0024, time); // subtle warm +4 cents reed chorus
    oscSub.frequency.setValueAtTime(startFreq, time);

    if (scoop) {
      osc1.frequency.exponentialRampToValueAtTime(freq, time + 0.058);
      osc2.frequency.exponentialRampToValueAtTime(freq * 1.0024, time + 0.058);
      oscSub.frequency.exponentialRampToValueAtTime(freq, time + 0.058);
    }

    // Delayed expressive vibrato on held notes
    if (totalDur > 0.28) {
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(5.2, time);
      lfoGain.gain.setValueAtTime(0.0001, time);
      lfoGain.gain.linearRampToValueAtTime(freq * 0.009, time + Math.min(0.24, totalDur * 0.55));
      lfo.connect(lfoGain);
      lfoGain.connect(osc1.frequency);
      lfoGain.connect(osc2.frequency);
      lfo.start(time);
      lfo.stop(time + totalDur + 0.14);
    }

    const mix = this.ctx.createGain();
    const g1 = this.ctx.createGain();
    g1.gain.value = 0.42;
    const g2 = this.ctx.createGain();
    g2.gain.value = 0.18;
    const gSub = this.ctx.createGain();
    gSub.gain.value = 0.34;
    osc1.connect(g1).connect(mix);
    osc2.connect(g2).connect(mix);
    oscSub.connect(gSub).connect(mix);

    // Dynamic reed envelope + vocal sax formants
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.Q.value = 1.1;
    lp.frequency.setValueAtTime(620, time);
    lp.frequency.exponentialRampToValueAtTime(1900 + vel * 650, time + 0.055);
    lp.frequency.exponentialRampToValueAtTime(1380 + vel * 300, time + totalDur * 0.78);

    const formant1 = this.ctx.createBiquadFilter();
    formant1.type = 'peaking';
    formant1.frequency.value = 960;
    formant1.Q.value = 2.0;
    formant1.gain.value = 4.5;

    const formant2 = this.ctx.createBiquadFilter();
    formant2.type = 'peaking';
    formant2.frequency.value = 2300;
    formant2.Q.value = 3.2;
    formant2.gain.value = 2.5;

    const env = this.ctx.createGain();
    const peak = 0.165 * vel;
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peak, time + 0.036);
    env.gain.setValueAtTime(peak * 0.88, time + Math.min(totalDur * 0.65, 0.22));
    env.gain.exponentialRampToValueAtTime(0.0001, time + totalDur + 0.11);

    const panner = this.ctx.createStereoPanner();
    panner.pan.setValueAtTime(0.14, time);

    mix.connect(lp);
    lp.connect(formant1);
    formant1.connect(formant2);
    formant2.connect(env);
    env.connect(panner);
    panner.connect(this.dryBus);
    panner.connect(this.reverbSend);

    // Subtle breathy tongue transient on attack
    if (this.noiseBuffer) {
      const puff = this.ctx.createBufferSource();
      puff.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 2400;
      bp.Q.value = 2.2;
      const pg = this.ctx.createGain();
      pg.gain.setValueAtTime(0.0001, time);
      pg.gain.linearRampToValueAtTime(0.04 * vel, time + 0.01);
      pg.gain.exponentialRampToValueAtTime(0.0001, time + 0.065);
      puff.connect(bp).connect(pg).connect(panner);
      puff.start(time);
      puff.stop(time + 0.075);
    }

    osc1.start(time);
    osc2.start(time);
    oscSub.start(time);
    const stopAt = time + totalDur + 0.14;
    osc1.stop(stopAt);
    osc2.stop(stopAt);
    oscSub.stop(stopAt);
  }

  private playKayamba(time: number, peak: number, freq: number, dur: number): void {
    if (!this.ctx || !this.noiseBuffer || !this.dryBus) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(freq, time);
    hp.Q.value = 2.0;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(peak, time + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    const pan = this.ctx.createStereoPanner();
    pan.pan.setValueAtTime(-0.22, time);

    src.connect(hp).connect(g).connect(pan).connect(this.dryBus);
    src.start(time);
    src.stop(time + dur + 0.02);
  }

  private playAmponga(time: number, startFreq: number, peak: number): void {
    if (!this.ctx || !this.dryBus) return;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startFreq, time);
    osc.frequency.exponentialRampToValueAtTime(48, time + 0.14);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(peak, time + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.22);

    osc.connect(g).connect(this.dryBus);
    osc.start(time);
    osc.stop(time + 0.24);
  }

  private playBassNote(midi: number, time: number, duration: number, vel: number): void {
    if (!this.ctx || !this.dryBus) return;
    const freq = midiToFreq(midi);
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 340;

    const g = this.ctx.createGain();
    const peak = 0.24 * vel;
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(peak, time + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, time + Math.max(0.18, duration));

    osc.connect(lp).connect(g).connect(this.dryBus);
    osc.start(time);
    osc.stop(time + Math.max(0.22, duration + 0.04));
  }
}
