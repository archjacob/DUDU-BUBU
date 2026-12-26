export type SfxKind =
  | 'jump'
  | 'doubleJump'
  | 'land'
  | 'hardLand'
  | 'heart'
  | 'golden'
  | 'memory'
  | 'checkpoint'
  | 'bounce'
  | 'break'
  | 'fall'
  | 'hover'
  | 'click'
  | 'switch'
  | 'gate'
  | 'levelComplete'
  | 'surprise'
  | 'reunion'
  | 'bee'
  | 'message'
  | 'laugh'
  | 'hug'
  | 'kiss'
  | 'countTick';

interface TrackDef {
  tempoMs: number;
  wave: OscillatorType;
  bassWave: OscillatorType;
  melody: Array<number | null>; // MIDI notes
  bass: Array<number | null>;
  gain: number;
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

const TRACKS: Record<string, TrackDef> = {
  menu: {
    tempoMs: 420,
    wave: 'triangle',
    bassWave: 'sine',
    gain: 0.14,
    melody: [72, 76, 79, 84, 79, 76, 74, 77, 81, 84, 81, 77, 72, 76, 79, null, 74, 79, 83, 81, 79, 76, 72, null],
    bass: [48, null, 55, null, 53, null, 60, null, 50, null, 57, null, 48, null, 55, null, 55, null, 59, null, 48, null, 55, null],
  },
  meadow: {
    tempoMs: 320,
    wave: 'triangle',
    bassWave: 'sine',
    gain: 0.13,
    melody: [72, 74, 76, 79, 76, 74, 72, null, 69, 72, 74, 76, 74, null, 71, null, 72, 74, 76, 79, 81, 79, 76, 74, 72, 76, 79, null, 76, 74, 72, null],
    bass: [48, null, 55, null, 48, null, 55, null, 45, null, 52, null, 50, null, 55, null, 48, null, 55, null, 53, null, 60, null, 48, null, 55, null, 55, null, 48, null],
  },
  woodland: {
    tempoMs: 285,
    wave: 'sine',
    bassWave: 'triangle',
    gain: 0.13,
    melody: [74, 77, 81, 77, 74, 79, 76, null, 72, 76, 79, 76, 72, 77, 74, null, 69, 74, 77, 81, 82, 81, 79, 77, 76, 79, 74, null, 72, null, 74, null],
    bass: [50, null, 57, null, 50, null, 55, null, 48, null, 55, null, 48, null, 57, null, 45, null, 50, null, 53, null, 58, null, 55, null, 52, null, 50, null, 57, null],
  },
  sky: {
    tempoMs: 255,
    wave: 'triangle',
    bassWave: 'triangle',
    gain: 0.12,
    melody: [76, 79, 83, null, 81, 79, 76, 74, 76, 79, 84, null, 83, 79, 74, null, 74, 77, 81, null, 79, 76, 72, 74, 76, 72, 74, 79, 76, null, null, null],
    bass: [52, null, 59, null, 48, null, 55, null, 53, null, 60, null, 55, null, 59, null, 50, null, 57, null, 48, null, 55, null, 53, null, 55, null, 48, null, 55, null],
  },
  snow: {
    tempoMs: 390,
    wave: 'sine',
    bassWave: 'sine',
    gain: 0.13,
    melody: [81, null, 84, 83, 81, null, 76, null, 77, null, 81, 79, 77, null, 72, null, 74, 77, 81, null, 83, 81, 79, null, 76, null, 74, null, 72, null, null, null],
    bass: [57, null, 64, null, 57, null, 60, null, 53, null, 60, null, 53, null, 57, null, 50, null, 57, null, 55, null, 59, null, 52, null, 55, null, 48, null, null, null],
  },
  nightForest: {
    tempoMs: 460,
    wave: 'sine',
    bassWave: 'sine',
    gain: 0.13,
    melody: [69, null, 72, 76, 75, null, 76, null, 71, null, 74, 76, 72, null, null, null, 69, 72, 76, 81, 79, null, 76, null, 74, null, 72, 71, 69, null, null, null],
    bass: [45, null, null, 52, 48, null, null, 52, 43, null, null, 50, 45, null, null, 52, 45, null, 52, null, 48, null, 55, null, 50, null, 52, null, 45, null, null, null],
  },
  castle: {
    tempoMs: 225,
    wave: 'triangle',
    bassWave: 'square',
    gain: 0.085,
    melody: [69, 72, 76, 72, 69, 76, 81, 79, 77, 74, 72, 74, 76, 79, 81, null, 81, 83, 84, 81, 79, 76, 74, 72, 74, 76, 79, 76, 74, 71, 69, null],
    bass: [45, null, 52, 45, 45, null, 52, null, 50, null, 53, null, 52, null, 55, null, 48, null, 55, null, 53, null, 50, null, 52, null, 55, null, 45, null, 45, null],
  },
  sunsetGarden: {
    tempoMs: 490,
    wave: 'sine',
    bassWave: 'sine',
    gain: 0.14,
    melody: [72, 76, 79, 84, null, 83, 81, 79, 77, 76, 74, 79, null, 76, 74, 72, 69, 72, 76, 81, 79, null, 76, 74, 72, 76, 79, null, 84, null, null, null],
    bass: [48, null, 55, null, 52, null, 59, null, 53, null, 60, null, 55, null, 59, null, 45, null, 52, null, 50, null, 57, null, 53, null, 55, null, 48, null, null, null],
  },
};

export class AudioSystem {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private currentTrack: string | null = null;
  private stepIndex = 0;
  private masterVolume = 1;
  private musicVolume = 0.45;
  private sfxVolume = 0.7;
  private muted = false;
  private paused = false;
  private unlocked = false;

  unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        try {
          this.ctx = new AudioCtx();
        } catch {
          this.ctx = null;
        }
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {
        // Ignore resume rejection if no user gesture yet
      });
    }
    this.unlocked = true;
    if (this.currentTrack && this.musicTimer === null && !this.paused) {
      this.startLoop();
    }
  }

  setVolumes(musicVolume: number, sfxVolume: number, muted: boolean, masterVolume = 1): void {
    this.masterVolume = Math.max(0, Math.min(1, masterVolume));
    this.musicVolume = Math.max(0, Math.min(1, musicVolume));
    this.sfxVolume = Math.max(0, Math.min(1, sfxVolume));
    this.muted = muted;
  }

  setPaused(paused: boolean): void {
    this.paused = paused;
    if (paused) {
      this.stopLoop();
    } else if (this.currentTrack && this.unlocked) {
      this.startLoop();
    }
  }

  playMusic(trackKey: string): void {
    if (this.currentTrack === trackKey && this.musicTimer !== null) return;
    this.currentTrack = trackKey;
    this.stepIndex = 0;
    this.stopLoop();
    if (this.unlocked && !this.paused) {
      this.startLoop();
    }
  }

  stopMusic(): void {
    this.currentTrack = null;
    this.stopLoop();
  }

  private stopLoop(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private startLoop(): void {
    if (!this.currentTrack) return;
    const def = TRACKS[this.currentTrack] ?? TRACKS.meadow;
    this.tickMusicNote(def);
    this.musicTimer = window.setInterval(() => {
      if (this.paused || !this.currentTrack) return;
      const active = TRACKS[this.currentTrack] ?? TRACKS.meadow;
      this.tickMusicNote(active);
    }, def.tempoMs);
  }

  private tickMusicNote(def: TrackDef): void {
    const effectiveMusic = this.musicVolume * this.masterVolume;
    if (this.muted || effectiveMusic <= 0.01 || !this.ctx || this.ctx.state !== 'running') {
      this.stepIndex = (this.stepIndex + 1) % def.melody.length;
      return;
    }
    const now = this.ctx.currentTime;
    const idx = this.stepIndex % def.melody.length;
    const mNote = def.melody[idx];
    const bNote = def.bass[idx];
    const vol = def.gain * effectiveMusic;
    const dur = def.tempoMs / 1000;

    if (mNote !== null) {
      this.playTone(midiToFreq(mNote), def.wave, now, dur * 1.15, vol, 0.015);
    }
    if (bNote !== null) {
      const bassGain = def.bassWave === 'square' ? vol * 0.28 : vol * 0.52;
      this.playTone(midiToFreq(bNote), def.bassWave, now, dur * 1.45, bassGain, 0.02);
    }
    this.stepIndex = (this.stepIndex + 1) % def.melody.length;
  }

  private playTone(
    freq: number,
    type: OscillatorType,
    startTime: number,
    duration: number,
    gainVal: number,
    attack = 0.01,
    endFreq?: number
  ): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), startTime + duration);
    }
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(Math.max(0.0001, gainVal), startTime + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.03);
  }

  playSfx(kind: SfxKind): void {
    const effectiveSfx = this.sfxVolume * this.masterVolume;
    if (this.muted || effectiveSfx <= 0.01 || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const v = 0.2 * effectiveSfx;
    const jitter = 0.94 + Math.random() * 0.12;

    switch (kind) {
      case 'jump':
        this.playTone(290 * jitter, 'sine', now, 0.16, v * 0.75, 0.008, 560 * jitter);
        break;
      case 'doubleJump':
        this.playTone(410 * jitter, 'triangle', now, 0.14, v * 0.7, 0.006, 760 * jitter);
        this.playTone(620 * jitter, 'sine', now + 0.04, 0.15, v * 0.45, 0.008, 920 * jitter);
        break;
      case 'land':
        this.playTone(150 * jitter, 'triangle', now, 0.07, v * 0.35, 0.004, 80);
        break;
      case 'hardLand':
        this.playTone(130, 'triangle', now, 0.13, v * 0.55, 0.004, 58);
        break;
      case 'heart':
        this.playTone(660 * jitter, 'sine', now, 0.1, v * 0.7, 0.005, 880 * jitter);
        this.playTone(990 * jitter, 'triangle', now + 0.055, 0.18, v * 0.6, 0.005);
        break;
      case 'golden':
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
          this.playTone(f, 'triangle', now + i * 0.06, 0.32, v * 0.75, 0.008);
        });
        break;
      case 'memory':
        [587.33, 739.99, 880, 1174.66].forEach((f, i) => {
          this.playTone(f, 'sine', now + i * 0.08, 0.45, v * 0.75, 0.01);
        });
        break;
      case 'checkpoint':
        this.playTone(523.25, 'triangle', now, 0.16, v * 0.65, 0.008);
        this.playTone(659.25, 'triangle', now + 0.09, 0.24, v * 0.65, 0.008);
        this.playTone(783.99, 'sine', now + 0.18, 0.32, v * 0.6, 0.008);
        break;
      case 'bounce':
        this.playTone(210 * jitter, 'sine', now, 0.24, v * 0.85, 0.006, 680 * jitter);
        break;
      case 'break':
        this.playTone(220, 'sawtooth', now, 0.1, v * 0.35, 0.004, 95);
        this.playTone(145, 'triangle', now + 0.04, 0.14, v * 0.4, 0.005, 62);
        break;
      case 'fall':
        this.playTone(460, 'triangle', now, 0.18, v * 0.6, 0.006, 175);
        this.playTone(250, 'sine', now + 0.14, 0.22, v * 0.55, 0.006, 90);
        break;
      case 'hover':
        this.playTone(680, 'sine', now, 0.055, v * 0.22, 0.004);
        break;
      case 'click':
        this.playTone(520, 'triangle', now, 0.075, v * 0.45, 0.004, 680);
        break;
      case 'switch':
      case 'gate':
        this.playTone(392, 'triangle', now, 0.12, v * 0.55, 0.006);
        this.playTone(587.33, 'triangle', now + 0.08, 0.2, v * 0.6, 0.006);
        break;
      case 'surprise':
        this.playTone(540, 'sine', now, 0.09, v * 0.55, 0.004, 860);
        this.playTone(760, 'triangle', now + 0.07, 0.14, v * 0.5, 0.005, 420);
        break;
      case 'bee':
        this.playTone(185, 'sawtooth', now, 0.16, v * 0.28, 0.01, 210);
        break;
      case 'levelComplete':
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
          this.playTone(f, 'triangle', now + i * 0.095, 0.42, v * 0.72, 0.01);
        });
        break;
      case 'reunion':
        [523.25, 659.25, 783.99, 987.77, 1046.5].forEach((f, i) => {
          this.playTone(f, 'sine', now + i * 0.14, 0.75, v * 0.7, 0.02);
        });
        break;
      case 'message':
        this.playTone(740, 'sine', now, 0.09, v * 0.55, 0.006);
        this.playTone(987.77, 'sine', now + 0.07, 0.16, v * 0.5, 0.006);
        break;
      case 'laugh':
        [620, 740, 660, 820].forEach((f, i) => {
          this.playTone(f, 'triangle', now + i * 0.075, 0.07, v * 0.42, 0.005);
        });
        break;
      case 'hug':
        this.playTone(440, 'sine', now, 0.35, v * 0.48, 0.04);
        this.playTone(659.25, 'sine', now + 0.08, 0.4, v * 0.45, 0.04);
        break;
      case 'kiss':
        this.playTone(980, 'sine', now, 0.08, v * 0.45, 0.004, 1480);
        break;
      case 'countTick':
        this.playTone(880, 'sine', now, 0.03, v * 0.22, 0.002);
        break;
    }
  }

  destroy(): void {
    this.stopLoop();
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
