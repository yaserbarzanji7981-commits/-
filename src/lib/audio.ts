// Web Audio API Sound and Ambient Synthesizer

export type AmbientType = 'rain' | 'stream' | 'fire' | 'breeze' | 'binaural' | 'drone' | 'brown';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private ambientSource: { stop: () => void; setVolume: (v: number) => void } | null = null;
  private enabled: boolean = true;
  private masterVolume: number = 0.8;
  private timerId: any = null;
  public currentAmbientName: AmbientType | null = null;

  public setEnabled(val: boolean) {
    this.enabled = val;
    if (!val) {
      this.stopAmbient();
    }
  }

  public setMasterVolume(v: number) {
    this.masterVolume = Math.max(0, Math.min(1, v));
    if (this.ambientSource) {
      this.ambientSource.setVolume(this.masterVolume);
    }
  }

  public getMasterVolume(): number {
    return this.masterVolume;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  // Soft pleasant click / pop sound
  public playClick() {
    if (!this.enabled) return;
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.05);

      gain.gain.setValueAtTime(0.12 * this.masterVolume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.05);
    } catch {}
  }

  // Success / Habit Complete chime
  public playSuccess() {
    if (!this.enabled) return;
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.08);

        gain.gain.setValueAtTime(0.15 * this.masterVolume, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.3);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.35);
      });
    } catch {}
  }

  // Pomodoro End Chime
  public playPomodoroEnd() {
    if (!this.enabled) return;
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.12);

        gain.gain.setValueAtTime(0.2 * this.masterVolume, now + i * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.5);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + i * 0.12);
        osc.stop(now + i * 0.12 + 0.55);
      });
    } catch {}
  }

  // Level Up celebratory fanfare
  public playLevelUp() {
    if (!this.enabled) return;
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = [440, 554.37, 659.25, 880, 1108.73, 1318.51];

      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.1);

        gain.gain.setValueAtTime(0.2 * this.masterVolume, now + idx * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.1 + 0.5);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + idx * 0.1);
        osc.stop(now + idx * 0.1 + 0.55);
      });
    } catch {}
  }

  // Ambient sound player with procedural synthesis
  public playAmbient(type: AmbientType, durationMinutes?: number) {
    this.stopAmbient();
    const ctx = this.getContext();
    if (!ctx) return;

    this.currentAmbientName = type;

    if (durationMinutes && durationMinutes > 0) {
      this.timerId = setTimeout(() => {
        this.stopAmbient();
      }, durationMinutes * 60 * 1000);
    }

    if (type === 'binaural') {
      // 40Hz Gamma waves for super focus (carrier 216Hz + 256Hz)
      const oscL = ctx.createOscillator();
      const oscR = ctx.createOscillator();
      const merger = ctx.createChannelMerger(2);
      const gain = ctx.createGain();

      oscL.type = 'sine';
      oscL.frequency.value = 216;
      oscR.type = 'sine';
      oscR.frequency.value = 256; // 40Hz difference

      gain.gain.value = 0.12 * this.masterVolume;

      oscL.connect(merger, 0, 0);
      oscR.connect(merger, 0, 1);
      merger.connect(gain);
      gain.connect(ctx.destination);

      oscL.start();
      oscR.start();

      this.ambientSource = {
        stop: () => {
          try {
            oscL.stop();
            oscR.stop();
            oscL.disconnect();
            oscR.disconnect();
            gain.disconnect();
          } catch {}
        },
        setVolume: (v: number) => {
          gain.gain.value = 0.12 * v;
        },
      };
      return;
    }

    if (type === 'drone') {
      // Kurdish Daf & Tanbur Meditative Drone (108Hz Root + 162Hz Fifth + Harmonic Warmth)
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const osc3 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.value = 108; // Root (Om/Earth tone)
      osc2.type = 'triangle';
      osc2.frequency.value = 162; // Perfect Fifth
      osc3.type = 'sine';
      osc3.frequency.value = 216; // Octave

      const subGain = ctx.createGain();
      subGain.gain.value = 0.5;
      osc2.connect(subGain);
      osc3.connect(subGain);

      gain.gain.value = 0.14 * this.masterVolume;

      osc1.connect(gain);
      subGain.connect(gain);
      gain.connect(ctx.destination);

      osc1.start();
      osc2.start();
      osc3.start();

      this.ambientSource = {
        stop: () => {
          try {
            osc1.stop();
            osc2.stop();
            osc3.stop();
            gain.disconnect();
          } catch {}
        },
        setVolume: (v: number) => {
          gain.gain.value = 0.14 * v;
        },
      };
      return;
    }

    // Generate procedural pink/brown/filtered noise
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;

    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
      output[i] *= 0.08;
      b6 = white * 0.115926;
    }

    const whiteNoise = ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    const filter = ctx.createBiquadFilter();
    let baseGain = 0.15;

    if (type === 'rain') {
      filter.type = 'lowpass';
      filter.frequency.value = 1000;
      baseGain = 0.18;
    } else if (type === 'fire') {
      filter.type = 'bandpass';
      filter.frequency.value = 450;
      filter.Q.value = 3;
      baseGain = 0.16;
    } else if (type === 'stream') {
      filter.type = 'bandpass';
      filter.frequency.value = 800;
      filter.Q.value = 1.5;
      baseGain = 0.14;
    } else if (type === 'brown') {
      filter.type = 'lowpass';
      filter.frequency.value = 350;
      baseGain = 0.22;
    } else {
      // breeze
      filter.type = 'lowpass';
      filter.frequency.value = 600;
      baseGain = 0.14;
    }

    const gain = ctx.createGain();
    gain.gain.value = baseGain * this.masterVolume;

    whiteNoise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    whiteNoise.start();

    this.ambientSource = {
      stop: () => {
        try {
          whiteNoise.stop();
          whiteNoise.disconnect();
          filter.disconnect();
          gain.disconnect();
        } catch {}
      },
      setVolume: (v: number) => {
        gain.gain.value = baseGain * v;
      },
    };
  }

  public toggleAmbient(type: AmbientType) {
    if (this.currentAmbientName === type) {
      this.stopAmbient();
    } else {
      this.playAmbient(type);
    }
  }

  public stopAmbient() {
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.ambientSource) {
      this.ambientSource.stop();
      this.ambientSource = null;
      this.currentAmbientName = null;
    }
  }
}

export const sound = new SoundEngine();
