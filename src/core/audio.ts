export type AmbientMode = 'space' | 'ocean' | 'sunflower' | 'smiski' | 'bouquet';

const AUDIO_STORAGE_KEY = 'our-little-universe:audio:v1';

interface AudioPrefs {
  muted: boolean;
  volume: number;
}

const DEFAULT_PREFS: AudioPrefs = {
  muted: false,
  volume: 0.42,
};

function loadPrefs(): AudioPrefs {
  if (typeof window === 'undefined') return { ...DEFAULT_PREFS };
  try {
    const raw = window.localStorage.getItem(AUDIO_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PREFS };
    const parsed = JSON.parse(raw) as Partial<AudioPrefs>;
    return {
      muted: Boolean(parsed.muted),
      volume:
        typeof parsed.volume === 'number' && Number.isFinite(parsed.volume)
          ? Math.max(0, Math.min(1, parsed.volume))
          : DEFAULT_PREFS.volume,
    };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

function savePrefs(prefs: AudioPrefs): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(AUDIO_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage errors
  }
}

/**
 * Procedural Web Audio synthesizer for gentle world ambience and SFX.
 * Never autoplays before a user gesture.
 */
export class UniverseAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private droneGain: GainNode | null = null;
  private mode: AmbientMode;
  private prefs: AudioPrefs;
  private started = false;
  private chordTimer = 0;
  private oscList: OscillatorNode[] = [];
  private noiseSource: AudioBufferSourceNode | null = null;

  constructor(mode: AmbientMode) {
    this.mode = mode;
    this.prefs = loadPrefs();
  }

  public isMuted(): boolean {
    return this.prefs.muted;
  }

  public getVolume(): number {
    return this.prefs.volume;
  }

  public hasStarted(): boolean {
    return this.started;
  }

  public unlockAndStart(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.prefs.muted ? 0 : this.prefs.volume * 0.55;
      this.masterGain.connect(this.ctx.destination);

      this.droneGain = this.ctx.createGain();
      this.droneGain.gain.value = 0.001;
      this.droneGain.connect(this.masterGain);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    if (!this.started) {
      this.started = true;
      this.buildAmbience();
      if (this.droneGain && this.ctx) {
        this.droneGain.gain.linearRampToValueAtTime(0.45, this.ctx.currentTime + 1.8);
      }
    }
  }

  public setMuted(muted: boolean): void {
    this.prefs.muted = muted;
    savePrefs(this.prefs);
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        muted ? 0 : this.prefs.volume * 0.55,
        this.ctx.currentTime,
        0.12,
      );
    }
    if (!muted && !this.started) {
      this.unlockAndStart();
    }
  }

  public setVolume(volume: number): void {
    const clamped = Math.max(0, Math.min(1, volume));
    this.prefs.volume = clamped;
    if (clamped > 0 && this.prefs.muted) {
      this.prefs.muted = false;
    }
    savePrefs(this.prefs);
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.prefs.muted ? 0 : clamped * 0.55,
        this.ctx.currentTime,
        0.08,
      );
    }
    if (!this.started && clamped > 0) {
      this.unlockAndStart();
    }
  }

  public setMode(mode: AmbientMode): void {
    if (this.mode === mode) return;
    this.mode = mode;
    if (this.started) {
      this.stopAmbienceNodes();
      this.buildAmbience();
    }
  }

  private buildAmbience(): void {
    if (!this.ctx || !this.droneGain) return;
    const now = this.ctx.currentTime;

    const modeConfigs: Record<AmbientMode, { freqs: number[]; filterFreq: number; noiseLevel: number; type: OscillatorType }> = {
      space: { freqs: [110, 164.81, 220, 261.63], filterFreq: 420, noiseLevel: 0.04, type: 'sine' },
      ocean: { freqs: [73.42, 110, 146.83], filterFreq: 260, noiseLevel: 0.14, type: 'sine' },
      sunflower: { freqs: [196, 246.94, 293.66, 392], filterFreq: 680, noiseLevel: 0.07, type: 'triangle' },
      smiski: { freqs: [174.61, 220, 261.63], filterFreq: 520, noiseLevel: 0.025, type: 'sine' },
      bouquet: { freqs: [174.61, 220, 261.63, 329.63, 392], filterFreq: 760, noiseLevel: 0.03, type: 'sine' },
    };

    const cfg = modeConfigs[this.mode];
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = cfg.filterFreq;
    filter.connect(this.droneGain);

    for (let i = 0; i < cfg.freqs.length; i++) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = cfg.type;
      osc.frequency.setValueAtTime(cfg.freqs[i], now);
      gain.gain.value = 0.09 / cfg.freqs.length;
      osc.detune.value = (i - 1.5) * 4;
      osc.connect(gain);
      gain.connect(filter);
      osc.start(now);
      this.oscList.push(osc);
    }

    // Soft filtered pink-ish noise bed for ocean waves / gentle breeze
    const bufferSize = this.ctx.sampleRate * 3;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 2.4;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    const nGain = this.ctx.createGain();
    nGain.gain.value = cfg.noiseLevel;
    noise.connect(nGain);
    nGain.connect(filter);
    noise.start(now);
    this.noiseSource = noise;

    // Gentle periodic melodic notes
    const scale: Record<AmbientMode, number[]> = {
      space: [523.25, 659.25, 783.99, 987.77],
      ocean: [293.66, 329.63, 392.0, 440.0],
      sunflower: [392.0, 440.0, 493.88, 587.33, 659.25],
      smiski: [523.25, 587.33, 659.25, 783.99],
      bouquet: [349.23, 440.0, 523.25, 659.25, 783.99],
    };

    const intervalMs = this.mode === 'ocean' ? 4800 : 3400;
    this.chordTimer = window.setInterval(() => {
      if (!this.ctx || this.prefs.muted || this.ctx.state !== 'running') return;
      const notes = scale[this.mode];
      const freq = notes[Math.floor(Math.random() * notes.length)];
      this.playTone(freq, this.mode === 'ocean' ? 2.4 : 1.8, 0.055, 'sine');
    }, intervalMs);
  }

  public playTone(
    frequency: number,
    duration = 1.1,
    volume = 0.09,
    type: OscillatorType = 'sine',
  ): void {
    if (!this.ctx || !this.masterGain || this.prefs.muted) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, volume), now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  public playCreatureCall(baseFreq: number): void {
    if (!this.started) this.unlockAndStart();
    if (!this.ctx || !this.masterGain || this.prefs.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq * 1.15, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.78, now + 0.9);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.92, now + 1.45);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.22);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 1.65);
  }

  public playChime(): void {
    if (!this.started) this.unlockAndStart();
    this.playTone(587.33, 0.9, 0.08, 'sine');
    window.setTimeout(() => this.playTone(880, 1.1, 0.06, 'sine'), 120);
  }

  public playSmiskiPop(): void {
    if (!this.started) this.unlockAndStart();
    this.playTone(520, 0.35, 0.09, 'triangle');
    window.setTimeout(() => this.playTone(760, 0.45, 0.07, 'sine'), 80);
  }

  private stopAmbienceNodes(): void {
    if (this.chordTimer) {
      window.clearInterval(this.chordTimer);
      this.chordTimer = 0;
    }
    for (const osc of this.oscList) {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // ignore already stopped
      }
    }
    this.oscList = [];
    if (this.noiseSource) {
      try {
        this.noiseSource.stop();
        this.noiseSource.disconnect();
      } catch {
        // ignore
      }
      this.noiseSource = null;
    }
  }

  public dispose(): void {
    this.stopAmbienceNodes();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
