export class AudioManager {
  private ctx: AudioContext | null = null;
  private sfxGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxEnabled = true;
  private musicEnabled = true;
  private sfxVolume = 0.72;
  private musicVolume = 0.4;
  private unlocked = false;
  private musicTimer: number | null = null;
  private musicMode: 'none' | 'menu' | 'play' = 'none';
  private stepIdx = 0;

  public configure(cfg: {
    sfxEnabled: boolean;
    musicEnabled: boolean;
    sfxVolume: number;
    musicVolume: number;
  }): void {
    this.sfxEnabled = cfg.sfxEnabled;
    this.musicEnabled = cfg.musicEnabled;
    this.sfxVolume = cfg.sfxVolume;
    this.musicVolume = cfg.musicVolume;
    this.applyGains();
    if (!this.musicEnabled) {
      this.stopMusicLoop();
    } else if (this.unlocked && this.musicMode !== 'none' && this.musicTimer === null) {
      this.startMusicLoop(this.musicMode);
    }
  }

  public unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.sfxGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain.connect(this.ctx.destination);
      this.musicGain.connect(this.ctx.destination);
      this.applyGains();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    this.unlocked = true;
    if (this.musicEnabled && this.musicMode !== 'none' && this.musicTimer === null) {
      this.startMusicLoop(this.musicMode);
    }
  }

  private applyGains(): void {
    if (!this.ctx || !this.sfxGain || !this.musicGain) return;
    const now = this.ctx.currentTime;
    this.sfxGain.gain.setTargetAtTime(this.sfxEnabled ? this.sfxVolume : 0, now, 0.02);
    this.musicGain.gain.setTargetAtTime(this.musicEnabled ? this.musicVolume * 0.45 : 0, now, 0.04);
  }

  public setMusicMode(mode: 'none' | 'menu' | 'play'): void {
    this.musicMode = mode;
    if (mode === 'none' || !this.musicEnabled || !this.unlocked) {
      this.stopMusicLoop();
      return;
    }
    this.startMusicLoop(mode);
  }

  private stopMusicLoop(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private startMusicLoop(mode: 'menu' | 'play'): void {
    this.stopMusicLoop();
    const tempoMs = mode === 'menu' ? 280 : 185;
    const menuNotes = [261.6, 329.6, 392.0, 329.6, 293.7, 349.2, 440.0, 392.0];
    const playBass = [130.8, 130.8, 164.8, 146.8, 196.0, 174.6, 146.8, 130.8];
    const playLead = [523.2, 0, 659.2, 587.3, 523.2, 392.0, 440.0, 493.9, 523.2, 0, 784.0, 659.2, 587.3, 523.2, 440.0, 392.0];

    this.stepIdx = 0;
    this.musicTimer = window.setInterval(() => {
      if (!this.ctx || !this.musicGain || !this.musicEnabled || this.ctx.state !== 'running') {
        return;
      }
      const now = this.ctx.currentTime;
      if (mode === 'menu') {
        const freq = menuNotes[this.stepIdx % menuNotes.length];
        this.playMusicTone(freq, now, 0.21, 'triangle', 0.22);
        if (this.stepIdx % 4 === 0) {
          this.playMusicTone(freq * 0.5, now, 0.45, 'sine', 0.18);
        }
      } else {
        const bassFreq = playBass[this.stepIdx % playBass.length];
        this.playMusicTone(bassFreq, now, 0.14, 'square', 0.08);
        const leadFreq = playLead[this.stepIdx % playLead.length];
        if (leadFreq > 0) {
          this.playMusicTone(leadFreq, now, 0.13, 'triangle', 0.15);
        }
      }
      this.stepIdx += 1;
    }, tempoMs);
  }

  private playMusicTone(
    freq: number,
    time: number,
    duration: number,
    type: OscillatorType,
    volume: number,
  ): void {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, time);
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + duration + 0.02);
  }

  private tone(
    startFreq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.28,
  ): void {
    if (!this.ctx || !this.sfxGain || !this.sfxEnabled || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(40, startFreq), now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private noiseBurst(duration: number, volume = 0.24, filterFreq = 800): void {
    if (!this.ctx || !this.sfxGain || !this.sfxEnabled || this.ctx.state !== 'running') return;
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const gain = this.ctx.createGain();
    gain.gain.value = volume;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    source.start();
  }

  public playClick(): void {
    this.unlock();
    this.tone(540, 760, 0.07, 'triangle', 0.16);
  }

  public playLaunch(power: number): void {
    this.unlock();
    this.tone(180 + power * 140, 620 + power * 260, 0.22, 'sawtooth', 0.16);
    this.noiseBurst(0.14, 0.14, 1400);
  }

  public playBounce(strength = 1): void {
    const jitter = 0.92 + Math.random() * 0.16;
    const base = Math.min(360, 150 + strength * 16) * jitter;
    this.tone(base, base * 1.45, 0.11, 'sine', Math.min(0.32, 0.14 + strength * 0.015));
  }

  public playStrongImpact(strength = 10): void {
    const jitter = 0.9 + Math.random() * 0.2;
    this.tone(150 * jitter, 52, 0.16, 'triangle', Math.min(0.42, 0.22 + strength * 0.012));
    this.noiseBurst(0.1, Math.min(0.3, 0.12 + strength * 0.01), 650);
  }

  public playSpring(): void {
    this.tone(220, 780, 0.24, 'triangle', 0.28);
    this.tone(330, 990, 0.2, 'sine', 0.16);
  }

  public playDuckSqueak(): void {
    this.tone(720, 1180, 0.09, 'square', 0.12);
    window.setTimeout(() => this.tone(1080, 660, 0.11, 'square', 0.1), 70);
  }

  public playExplosion(): void {
    this.noiseBurst(0.42, 0.44, 520);
    this.tone(120, 32, 0.36, 'sawtooth', 0.34);
  }

  public playCoin(): void {
    this.tone(880, 1320, 0.11, 'sine', 0.18);
    window.setTimeout(() => this.tone(1320, 1760, 0.12, 'triangle', 0.14), 55);
  }

  public playSpin(): void {
    this.tone(420, 920, 0.18, 'triangle', 0.2);
  }

  public playLevelComplete(): void {
    const notes = [523.2, 659.2, 784.0, 1046.5];
    notes.forEach((f, idx) => {
      window.setTimeout(() => this.tone(f, f * 1.03, 0.22, 'triangle', 0.26), idx * 95);
    });
  }

  public playGameOver(): void {
    const notes = [392.0, 349.2, 311.1, 246.9];
    notes.forEach((f, idx) => {
      window.setTimeout(() => this.tone(f, f * 0.94, 0.24, 'sawtooth', 0.16), idx * 140);
    });
  }

  public dispose(): void {
    this.stopMusicLoop();
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
