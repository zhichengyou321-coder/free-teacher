// Procedural Web Audio API synthesizer for Taiwanese Elementary School 3D Game

class SchoolAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.sfxVol = 0.8;
    this.bgmVol = 0.55;
    this.bgmMode = 'none'; // 'desk' | 'brawl' | 'sunset' | 'none'
    this.bgmTimer = null;
    this.bgmStep = 0;
  }

  ensureContext() {
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        const p = this.ctx.resume();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  setMuted(muted) {
    this.muted = muted;
    if (muted) {
      this.stopBgmLoop();
    } else if (this.bgmMode !== 'none') {
      this.startBgmLoop();
    }
  }

  setSfxVolume(v) {
    this.sfxVol = Math.max(0, Math.min(1, v));
  }

  setBgmVolume(v) {
    this.bgmVol = Math.max(0, Math.min(1, v));
  }

  _gain(base) {
    return this.muted ? 0 : base * this.sfxVol;
  }

  _bgmGain(base) {
    return this.muted ? 0 : base * this.bgmVol;
  }

  _tone(freq, dur, type = 'triangle', vol = 0.18, delay = 0, freqEnd = null) {
    try {
      const ctx = this.ensureContext();
      if (!ctx || this.muted) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (freqEnd !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(25, freqEnd), now + dur);
      }
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(Math.max(0.0001, vol), now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch { /* ignore mobile audio policy errors */ }
  }

  _noise(dur, filterFreq = 1200, vol = 0.25, delay = 0, q = 1.2) {
    try {
      const ctx = this.ensureContext();
      if (!ctx || this.muted) return;
      const now = ctx.currentTime + delay;
      const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleCount * 0.45));
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(filterFreq, now);
      filter.Q.value = q;
      const g = ctx.createGain();
      g.gain.setValueAtTime(Math.max(0.0001, vol), now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(filter);
      filter.connect(g);
      g.connect(ctx.destination);
      src.start(now);
    } catch { /* ignore mobile audio policy errors */ }
  }

  // Classic Taiwanese school chime (Westminster-style)
  playSchoolBell(isDismissal = false) {
    const g = this._gain(0.18);
    if (g <= 0) return;
    const notes = isDismissal
      ? [659.25, 523.25, 587.33, 392.0, 392.0, 587.33, 659.25, 523.25]
      : [659.25, 523.25, 587.33, 392.0];
    notes.forEach((n, i) => {
      const t = i * 0.34 + (i >= 4 ? 0.16 : 0);
      this._tone(n, 0.52, 'sine', g, t);
      this._tone(n * 2, 0.28, 'triangle', g * 0.28, t);
    });
  }

  playDeskSlam() {
    const g = this._gain(0.32);
    if (g <= 0) return;
    this._tone(160, 0.14, 'triangle', g, 0, 55);
    this._noise(0.1, 750, g * 0.8);
  }

  // Crisp Blue-White Slipper Slap ("啪！")
  playSlipperSlap(combo = 1) {
    const g = this._gain(0.34);
    if (g <= 0) return;
    const pitchBoost = 1 + (combo - 1) * 0.14;
    this._noise(0.09, 2100 * pitchBoost, g * 1.1, 0, 0.9);
    this._tone(260 * pitchBoost, 0.1, 'triangle', g * 0.75, 0, 75);
    if (combo === 3) {
      this._tone(520, 0.16, 'sawtooth', g * 0.35, 0.02, 180);
    }
  }

  // Boomerang Slipper Throw whoosh
  playSlipperThrow() {
    const g = this._gain(0.24);
    if (g <= 0) return;
    this._tone(340, 0.16, 'sine', g * 0.6, 0, 760);
    this._tone(740, 0.16, 'sine', g * 0.5, 0.13, 380);
    this._noise(0.22, 1600, g * 0.45, 0, 2.2);
  }

  playSlipperCatch() {
    const g = this._gain(0.22);
    if (g <= 0) return;
    this._tone(420, 0.08, 'triangle', g, 0, 680);
  }

  // Front Kick heavy thud
  playKick() {
    const g = this._gain(0.4);
    if (g <= 0) return;
    this._tone(190, 0.18, 'sine', g, 0, 42);
    this._noise(0.12, 420, g * 0.9, 0, 0.8);
    this._tone(310, 0.12, 'triangle', g * 0.4, 0.03, 120);
  }

  playDodge() {
    const g = this._gain(0.2);
    if (g <= 0) return;
    this._noise(0.14, 1800, g * 0.7, 0, 1.8);
    this._tone(240, 0.12, 'sine', g * 0.45, 0, 460);
  }

  playSplash() {
    const g = this._gain(0.36);
    if (g <= 0) return;
    this._tone(220, 0.15, 'sine', g * 0.65, 0, 95);
    this._noise(0.38, 900, g * 1.0, 0.02, 0.7);
    this._tone(540, 0.1, 'sine', g * 0.35, 0.12, 820);
    this._tone(680, 0.09, 'sine', g * 0.28, 0.2, 980);
  }

  playExpelStamp() {
    const g = this._gain(0.38);
    if (g <= 0) return;
    this._tone(110, 0.45, 'sawtooth', g * 0.55, 0, 58);
    this._tone(164.8, 0.45, 'triangle', g * 0.5, 0, 90);
    this._noise(0.15, 500, g * 0.9);
  }

  playFreeCheer() {
    const g = this._gain(0.22);
    if (g <= 0) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      this._tone(f, 0.18, 'triangle', g * 0.75, idx * 0.065);
    });
  }

  playEraseScribble() {
    const g = this._gain(0.24);
    if (g <= 0) return;
    for (let i = 0; i < 4; i++) {
      this._noise(0.06, 2600 + i * 250, g * 0.65, i * 0.07, 2.5);
    }
  }

  playShieldBlock() {
    const g = this._gain(0.26);
    if (g <= 0) return;
    this._tone(880, 0.12, 'square', g * 0.45, 0, 620);
    this._tone(1320, 0.09, 'triangle', g * 0.4, 0.02, 900);
  }

  playShieldBreak() {
    const g = this._gain(0.34);
    if (g <= 0) return;
    this._noise(0.22, 3200, g * 0.85, 0, 1.0);
    this._tone(640, 0.18, 'sawtooth', g * 0.5, 0, 180);
  }

  playUltActivate() {
    const g = this._gain(0.34);
    if (g <= 0) return;
    const notes = [392, 523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      this._tone(f, 0.25, 'sawtooth', g * 0.42, i * 0.05);
      this._tone(f * 0.5, 0.28, 'triangle', g * 0.55, i * 0.05);
    });
  }

  playDoorBurst() {
    const g = this._gain(0.4);
    if (g <= 0) return;
    this._tone(130, 0.35, 'sawtooth', g * 0.65, 0, 40);
    this._noise(0.32, 650, g * 1.0, 0, 0.6);
  }

  playGrillPop() {
    const g = this._gain(0.18);
    if (g <= 0) return;
    this._tone(480, 0.08, 'triangle', g, 0, 640);
  }

  setBgmMode(mode) {
    if (this.bgmMode === mode) return;
    this.bgmMode = mode;
    this.bgmStep = 0;
    this.stopBgmLoop();
    if (!this.muted && mode !== 'none') {
      this.startBgmLoop();
    }
  }

  stopBgmLoop() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  startBgmLoop() {
    this.stopBgmLoop();
    const intervalMs = this.bgmMode === 'brawl' ? 190 : this.bgmMode === 'sunset' ? 420 : 340;
    this.bgmTimer = setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const g = this._bgmGain(0.08);
      if (g <= 0.0005) return;

      if (this.bgmMode === 'desk') {
        // Playful nostalgic Taiwanese elementary classroom marimba-like loop
        const mel = [523.25, 0, 659.25, 587.33, 523.25, 440, 392, 0, 440, 523.25, 587.33, 0, 659.25, 587.33, 523.25, 0];
        const bass = [261.6, 0, 0, 0, 220, 0, 0, 0, 174.6, 0, 0, 0, 196, 0, 0, 0];
        const idx = this.bgmStep % mel.length;
        if (mel[idx]) this._tone(mel[idx], 0.22, 'triangle', g, 0);
        if (bass[idx]) this._tone(bass[idx], 0.34, 'sine', g * 0.75, 0);
      } else if (this.bgmMode === 'brawl') {
        // Energetic comedic chase & slipper-brawl rhythm
        const bass = [146.8, 146.8, 174.6, 196, 146.8, 146.8, 220, 196];
        const lead = [587.3, 0, 698.5, 659.3, 587.3, 523.3, 440, 523.3, 587.3, 698.5, 784, 0, 880, 784, 698.5, 659.3];
        const b = bass[this.bgmStep % bass.length];
        const l = lead[this.bgmStep % lead.length];
        this._tone(b, 0.14, 'sawtooth', g * 0.55, 0);
        if (l) this._tone(l, 0.14, 'square', g * 0.35, 0);
        if (this.bgmStep % 2 === 1) {
          this._noise(0.04, 3800, g * 0.5, 0, 1.5);
        }
      } else if (this.bgmMode === 'sunset') {
        // Warm nostalgic 4:00 PM clock-out electric piano progression
        const chords = [
          [261.6, 329.6, 392.0, 493.9],
          [220.0, 261.6, 329.6, 392.0],
          [174.6, 220.0, 261.6, 329.6],
          [196.0, 246.9, 293.7, 392.0]
        ];
        const c = chords[Math.floor(this.bgmStep / 4) % chords.length];
        const note = c[this.bgmStep % 4];
        this._tone(note, 0.65, 'sine', g * 0.9, 0);
        this._tone(note * 2, 0.3, 'triangle', g * 0.2, 0);
      }
      this.bgmStep++;
    }, intervalMs);
  }
}

export const audio = new SchoolAudio();
