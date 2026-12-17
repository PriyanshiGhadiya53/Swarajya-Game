// Offline Web Audio API sound & rhythmic war-drum synthesizer
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.sfxEnabled = true;
    this.musicEnabled = true;
    this.musicInterval = null;
    this.musicStep = 0;
  }

  ensureContext() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setSfxEnabled(val) {
    this.sfxEnabled = val;
  }

  setMusicEnabled(val) {
    this.musicEnabled = val;
    if (!val) {
      this.stopMusic();
    }
  }

  playTone({ freq = 440, endFreq = null, duration = 0.14, type = 'triangle', volume = 0.12, delay = 0 }) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playNoise({ duration = 0.12, volume = 0.08, highpass = 900 }) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = highpass;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  }

  playClick() {
    this.playTone({ freq: 520, endFreq: 680, duration: 0.06, type: 'sine', volume: 0.07 });
  }

  playAttack() {
    this.playNoise({ duration: 0.11, volume: 0.09, highpass: 1400 });
    this.playTone({ freq: 340, endFreq: 130, duration: 0.11, type: 'sawtooth', volume: 0.07 });
  }

  playDefend() {
    this.playTone({ freq: 260, endFreq: 420, duration: 0.12, type: 'triangle', volume: 0.1 });
  }

  playParry() {
    this.playTone({ freq: 720, endFreq: 1080, duration: 0.14, type: 'triangle', volume: 0.13 });
    this.playTone({ freq: 1080, endFreq: 1440, duration: 0.12, type: 'sine', volume: 0.09, delay: 0.04 });
  }

  playHitEnemy() {
    this.playTone({ freq: 210, endFreq: 95, duration: 0.1, type: 'square', volume: 0.08 });
  }

  playFortHit() {
    this.playTone({ freq: 135, endFreq: 48, duration: 0.24, type: 'sawtooth', volume: 0.16 });
  }

  playRecruit() {
    this.playTone({ freq: 330, endFreq: 440, duration: 0.12, type: 'triangle', volume: 0.1 });
    this.playTone({ freq: 440, endFreq: 660, duration: 0.16, type: 'triangle', volume: 0.11, delay: 0.09 });
  }

  playSpecial() {
    this.playTone({ freq: 180, endFreq: 520, duration: 0.25, type: 'sawtooth', volume: 0.12 });
    this.playTone({ freq: 520, endFreq: 780, duration: 0.3, type: 'triangle', volume: 0.13, delay: 0.12 });
    this.playNoise({ duration: 0.28, volume: 0.11, highpass: 500 });
  }

  playUnavailable() {
    this.playTone({ freq: 210, endFreq: 150, duration: 0.12, type: 'sine', volume: 0.09 });
  }

  playWaveClear() {
    const notes = [392, 493.88, 587.33, 783.99];
    notes.forEach((n, idx) => {
      this.playTone({ freq: n, duration: 0.18, type: 'triangle', volume: 0.11, delay: idx * 0.09 });
    });
  }

  playVictory() {
    const notes = [392, 493.88, 587.33, 783.99, 987.77];
    notes.forEach((n, idx) => {
      this.playTone({ freq: n, duration: 0.28, type: 'triangle', volume: 0.13, delay: idx * 0.11 });
    });
  }

  playDefeat() {
    const notes = [311.13, 277.18, 246.94, 196.0];
    notes.forEach((n, idx) => {
      this.playTone({ freq: n, duration: 0.32, type: 'sawtooth', volume: 0.09, delay: idx * 0.14 });
    });
  }

  playDrumBeat(accent = false) {
    if (!this.musicEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(accent ? 115 : 88, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.18);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(accent ? 0.09 : 0.055, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.22);

    if (accent) {
      // Subtle tanpura/drone fifth note
      const drone = ctx.createOscillator();
      const dGain = ctx.createGain();
      drone.type = 'triangle';
      drone.frequency.setValueAtTime(196, now);
      dGain.gain.setValueAtTime(0.001, now);
      dGain.gain.linearRampToValueAtTime(0.02, now + 0.04);
      dGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      drone.connect(dGain);
      dGain.connect(ctx.destination);
      drone.start(now);
      drone.stop(now + 0.45);
    }
  }

  startMusic() {
    if (!this.musicEnabled || this.musicInterval) return;
    this.ensureContext();
    this.musicStep = 0;
    this.musicInterval = setInterval(() => {
      if (!this.musicEnabled) return;
      const pattern = [true, false, false, true, false, true, false, false];
      const isAccent = pattern[this.musicStep % pattern.length];
      if (this.musicStep % 2 === 0 || isAccent) {
        this.playDrumBeat(isAccent);
      }
      this.musicStep++;
    }, 340);
  }

  stopMusic() {
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }
}

export const soundEngine = new SoundEngine();
