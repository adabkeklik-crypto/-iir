import { AmbientSoundId } from '../types/misra';

/**
 * Pure Web Audio API soft ambient soundscape synthesizer.
 * Zero external audio files — instant, serene backing audio for poetry reading.
 */
class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private stopFns: Array<() => void> = [];
  private activeMode: AmbientSoundId = 'off';
  private volume = 0.25;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {
        /* autoplay policy ignored until next user gesture */
      });
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext, type: 'pink' | 'vinyl'): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * 3;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    if (type === 'pink') {
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      let b3 = 0;
      let b4 = 0;
      let b5 = 0;
      let b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
        b6 = white * 0.115926;
      }
    } else {
      // Soft vinyl floor + subtle warm dust pops
      let last = 0;
      for (let i = 0; i < length; i++) {
        const white = (Math.random() * 2 - 1) * 0.02;
        last = (last + 0.04 * white) / 1.04;
        const crackle = Math.random() > 0.9993 ? (Math.random() * 2 - 1) * 0.16 : 0;
        data[i] = last * 1.4 + crackle;
      }
    }
    return buffer;
  }

  private teardownNodes(): void {
    this.stopFns.forEach((fn) => {
      try {
        fn();
      } catch {
        /* ignore node teardown errors */
      }
    });
    this.stopFns = [];
  }

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.ctx && this.masterGain && this.activeMode !== 'off') {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.55, this.ctx.currentTime, 0.15);
    }
  }

  public start(mode: AmbientSoundId, volume?: number): void {
    if (typeof volume === 'number') this.volume = Math.max(0, Math.min(1, volume));
    if (mode === 'off') {
      this.stop();
      return;
    }

    if (this.activeMode === mode && this.stopFns.length > 0) {
      this.setVolume(this.volume);
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    this.teardownNodes();
    this.activeMode = mode;

    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);

    if (mode === 'rain') {
      const src = ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(ctx, 'pink');
      src.loop = true;

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 1450;

      const highpass = ctx.createBiquadFilter();
      highpass.type = 'highpass';
      highpass.frequency.value = 260;

      const gain = ctx.createGain();
      gain.gain.value = 1.4;

      src.connect(highpass);
      highpass.connect(lowpass);
      lowpass.connect(gain);
      gain.connect(this.masterGain);
      src.start();

      this.stopFns.push(() => {
        src.stop();
        src.disconnect();
        gain.disconnect();
      });
    } else if (mode === 'breeze') {
      const src = ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(ctx, 'pink');
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 420;
      filter.Q.value = 0.85;

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.11;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 210;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      const gain = ctx.createGain();
      gain.gain.value = 1.6;

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start();
      lfo.start();

      this.stopFns.push(() => {
        src.stop();
        lfo.stop();
        src.disconnect();
        lfo.disconnect();
        gain.disconnect();
      });
    } else if (mode === 'pad') {
      // Soft warm serene chord: F2, C3, G3, A3, E4 (gentle meditative atmosphere)
      const freqs = [174.61, 220.0, 261.63, 329.63];
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 540;
      filter.Q.value = 0.6;
      filter.connect(this.masterGain);

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.08;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 140;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();

      const oscs: OscillatorNode[] = [];
      freqs.forEach((f, i) => {
        const osc = ctx.createOscillator();
        osc.type = i % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.value = f;
        osc.detune.value = (i - 1.5) * 4;
        const g = ctx.createGain();
        g.gain.value = i === 0 ? 0.18 : 0.08;
        osc.connect(g);
        g.connect(filter);
        osc.start();
        oscs.push(osc);
      });

      this.stopFns.push(() => {
        oscs.forEach((o) => {
          o.stop();
          o.disconnect();
        });
        lfo.stop();
        lfo.disconnect();
        filter.disconnect();
      });
    } else if (mode === 'vinyl') {
      const src = ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(ctx, 'vinyl');
      src.loop = true;

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 2600;

      const gain = ctx.createGain();
      gain.gain.value = 1.65;

      src.connect(lowpass);
      lowpass.connect(gain);
      gain.connect(this.masterGain);
      src.start();

      this.stopFns.push(() => {
        src.stop();
        src.disconnect();
        gain.disconnect();
      });
    }

    this.masterGain.gain.setTargetAtTime(this.volume * 0.55, now, 0.45);
  }

  public stop(): void {
    this.activeMode = 'off';
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0, now, 0.25);
      window.setTimeout(() => {
        if (this.activeMode === 'off') {
          this.teardownNodes();
        }
      }, 450);
    } else {
      this.teardownNodes();
    }
  }
}

export const ambientAudio = new AmbientAudioEngine();
