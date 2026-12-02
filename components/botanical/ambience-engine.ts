/**
 * A gentle seaside garden in soft rain, generated live with the Web Audio
 * API: a light breeze, waves rolling in, rain on leaves, and birdsong. No
 * audio files, no loops you can hear repeat.
 */

export const AMBIENCE_LAYERS = ['Breeze', 'Rain', 'Waves', 'Birds', 'Raindrops'] as const;
export type AmbienceLayer = typeof AMBIENCE_LAYERS[number];

export type AmbienceMood = 'night' | 'day';

/** Seconds between bird songs (min, max): lively by day, sparse at night. */
const BIRD_GAP: Record<AmbienceMood, [number, number]> = {
  day: [1.2, 4.5],
  night: [5, 12],
};

const MASTER_LEVEL = 0.6;

const rand = (min: number, max: number): number => min + Math.random() * (max - min);

function noiseBuffer(ctx: AudioContext, seconds: number, color: 'pink' | 'brown'): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let last = 0;
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    if (color === 'brown') {
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.5;
    } else {
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.11;
    }
  }
  // Soften the seam so the loop point can't be heard.
  const fade = Math.floor(ctx.sampleRate * 0.3);
  for (let i = 0; i < fade; i += 1) {
    const k = i / fade;
    data[i] = (data[i] ?? 0) * k;
    data[length - 1 - i] = (data[length - 1 - i] ?? 0) * k;
  }
  return buffer;
}

/** A short, airy space for the birds (about a second, nothing cavernous). */
function smallRoom(ctx: AudioContext): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * 1.1);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch += 1) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 4);
    }
  }
  return buffer;
}

interface Wave {
  gain: GainNode;
  filter: BiquadFilterNode;
  foam: GainNode;
}

export class AmbienceEngine {
  private readonly ctx: AudioContext;
  private readonly master: GainNode;
  private readonly out: GainNode;
  private readonly birdBus: GainNode;
  private readonly windBus: GainNode;
  private readonly waveBus: GainNode;
  private readonly dropBus: GainNode;
  private readonly windGain: GainNode;
  private readonly windFilter: BiquadFilterNode;
  private readonly rainBus: GainNode;
  private readonly rainBed: GainNode;
  private readonly dropNoise: AudioBuffer;
  private rainDensity = 0.8;
  private readonly waves: Wave[] = [];
  private readonly sources: AudioScheduledSourceNode[] = [];
  private timers: number[] = [];
  private mood: AmbienceMood;
  private running = false;
  private suspendTimer: number | undefined;

  private constructor(ctx: AudioContext, mood: AmbienceMood) {
    this.ctx = ctx;
    this.mood = mood;

    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -18;
    limiter.ratio.value = 4;
    this.master = ctx.createGain();
    this.master.gain.value = 0.0001;
    limiter.connect(this.master).connect(ctx.destination);
    this.out = ctx.createGain();
    this.out.connect(limiter);
    this.windBus = ctx.createGain();
    this.waveBus = ctx.createGain();
    this.dropBus = ctx.createGain();
    for (const bus of [this.windBus, this.waveBus, this.dropBus]) bus.connect(this.out);

    // Birds: dry plus a touch of a small room.
    this.birdBus = ctx.createGain();
    this.birdBus.connect(this.out);
    const room = ctx.createConvolver();
    room.buffer = smallRoom(ctx);
    const roomSend = ctx.createGain();
    roomSend.gain.value = 0.25;
    this.birdBus.connect(roomSend).connect(room).connect(this.out);

    // Wind: barely there, a low soft breath behind everything else.
    const wind = ctx.createBufferSource();
    wind.buffer = noiseBuffer(ctx, 11.3, 'pink');
    wind.loop = true;
    this.windFilter = ctx.createBiquadFilter();
    this.windFilter.type = 'bandpass';
    this.windFilter.frequency.value = 420;
    this.windFilter.Q.value = 0.7;
    this.windGain = ctx.createGain();
    this.windGain.gain.value = 0.012;
    wind.connect(this.windFilter).connect(this.windGain).connect(this.windBus);
    this.sources.push(wind);

    // Rain: a soft hush on the leaves (two beds, left and right) plus
    // scattered drops, with a touch of the same small room as the birds.
    this.rainBus = ctx.createGain();
    this.rainBus.connect(this.out);
    const rainRoom = ctx.createGain();
    rainRoom.gain.value = 0.3;
    this.rainBus.connect(rainRoom).connect(room);
    this.rainBed = ctx.createGain();
    this.rainBed.gain.value = 0.8;
    this.rainBed.connect(this.rainBus);
    for (const [seconds, pan] of [
      [9.7, -0.45],
      [10.9, 0.45],
    ] as const) {
      const bed = ctx.createBufferSource();
      bed.buffer = noiseBuffer(ctx, seconds, 'pink');
      bed.loop = true;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 600;
      // Rolled off on top so it reads as rain outside, not static.
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 3800;
      const level = ctx.createGain();
      level.gain.value = 0.085;
      const panner = ctx.createStereoPanner();
      panner.pan.value = pan;
      bed.connect(hp).connect(lp).connect(level).connect(panner).connect(this.rainBed);
      this.sources.push(bed);
    }
    this.dropNoise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.08), ctx.sampleRate);
    const dropData = this.dropNoise.getChannelData(0);
    for (let i = 0; i < dropData.length; i += 1) dropData[i] = Math.random() * 2 - 1;

    // Sea: two shores (left and right) so waves overlap and feel wide.
    const foamNoise = noiseBuffer(ctx, 7.9, 'pink');
    for (const [seconds, pan] of [
      [12.7, -0.55],
      [14.9, 0.55],
    ] as const) {
      const body = ctx.createBufferSource();
      body.buffer = noiseBuffer(ctx, seconds, 'brown');
      body.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 380;
      const gain = ctx.createGain();
      gain.gain.value = 0.05;

      const foamSrc = ctx.createBufferSource();
      foamSrc.buffer = foamNoise;
      foamSrc.loop = true;
      foamSrc.playbackRate.value = rand(0.9, 1.1);
      const foamFilter = ctx.createBiquadFilter();
      foamFilter.type = 'highpass';
      foamFilter.frequency.value = 1800;
      const foam = ctx.createGain();
      foam.gain.value = 0.0001;

      const panner = ctx.createStereoPanner();
      panner.pan.value = pan;
      body.connect(filter).connect(gain).connect(panner);
      foamSrc.connect(foamFilter).connect(foam).connect(panner);
      panner.connect(this.waveBus);

      this.waves.push({ gain, filter, foam });
      this.sources.push(body, foamSrc);
    }

    for (const s of this.sources) s.start();
  }

  static create(mood: AmbienceMood): AmbienceEngine | null {
    if (typeof window === 'undefined' || typeof window.AudioContext === 'undefined') return null;
    return new AmbienceEngine(new window.AudioContext(), mood);
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    window.clearTimeout(this.suspendTimer);
    void this.ctx.resume();
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now);
    this.master.gain.linearRampToValueAtTime(MASTER_LEVEL, now + 0.35);
    this.waves.forEach((wave, i) => {
      this.later(() => {
        this.rollWave(wave);
      }, i * rand(2500, 4500));
    });
    this.scheduleBreeze();
    this.scheduleShower();
    this.scheduleDrops();
    this.later(() => {
      this.scheduleBird();
    }, rand(800, 2500));
  }

  stop(): void {
    if (!this.running) return;
    this.running = false;
    for (const t of this.timers) window.clearTimeout(t);
    this.timers = [];
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(0.0001, now + 0.12);
    this.suspendTimer = window.setTimeout(() => {
      if (!this.running) void this.ctx.suspend();
    }, 160);
  }

  setLayers(active: readonly AmbienceLayer[]): void {
    const buses = [this.windBus, this.rainBus, this.waveBus, this.birdBus, this.dropBus];
    AMBIENCE_LAYERS.forEach((layer, index) => {
      buses[index]?.gain.setTargetAtTime(active.includes(layer) ? 1 : 0, this.ctx.currentTime, 0.08);
    });
  }

  setMood(mood: AmbienceMood): void {
    this.mood = mood;
  }

  dispose(): void {
    this.running = false;
    window.clearTimeout(this.suspendTimer);
    for (const t of this.timers) window.clearTimeout(t);
    this.timers = [];
    for (const s of this.sources) {
      try {
        s.stop();
      } catch {
        // already stopped
      }
    }
    void this.ctx.close();
  }

  private later(fn: () => void, ms: number): void {
    if (!this.running) return;
    this.timers.push(window.setTimeout(fn, ms));
  }

  /** One wave: it swells, breaks, then slides back with a hiss of foam. */
  private rollWave(wave: Wave): void {
    if (!this.running) return;
    const now = this.ctx.currentTime;
    const size = rand(0.55, 1);
    const rise = rand(2.2, 3.6);
    const fall = rand(3.2, 5);

    wave.gain.gain.cancelScheduledValues(now);
    wave.gain.gain.setValueAtTime(wave.gain.gain.value, now);
    wave.gain.gain.linearRampToValueAtTime(0.05 + 0.1 * size, now + rise);
    wave.gain.gain.linearRampToValueAtTime(0.04, now + rise + fall);

    wave.filter.frequency.cancelScheduledValues(now);
    wave.filter.frequency.setValueAtTime(wave.filter.frequency.value, now);
    wave.filter.frequency.linearRampToValueAtTime(500 + 550 * size, now + rise);
    wave.filter.frequency.linearRampToValueAtTime(340, now + rise + fall);

    wave.foam.gain.cancelScheduledValues(now);
    wave.foam.gain.setValueAtTime(0.0001, now);
    wave.foam.gain.setValueAtTime(0.0001, now + rise * 0.8);
    wave.foam.gain.linearRampToValueAtTime(0.022 * size, now + rise + 0.4);
    wave.foam.gain.exponentialRampToValueAtTime(0.0001, now + rise + fall * 0.9);

    this.later(() => {
      this.rollWave(wave);
    }, (rise + fall + rand(0.5, 3)) * 1000);
  }

  /** The breeze drifts slowly up and down a little, never on a fixed beat. */
  private scheduleBreeze(): void {
    if (!this.running) return;
    const now = this.ctx.currentTime;
    const strength = Math.random();
    this.windGain.gain.setTargetAtTime(0.008 + 0.01 * strength, now, rand(4, 7));
    this.windFilter.frequency.setTargetAtTime(360 + 200 * strength, now, rand(4, 7));
    this.later(() => {
      this.scheduleBreeze();
    }, rand(8000, 15000));
  }

  /** The rain thickens and thins slowly, like a real shower. */
  private scheduleShower(): void {
    if (!this.running) return;
    this.rainDensity = rand(0.55, 1);
    this.rainBed.gain.setTargetAtTime(0.6 + 0.4 * this.rainDensity, this.ctx.currentTime, rand(4, 8));
    this.later(() => {
      this.scheduleShower();
    }, rand(10000, 20000));
  }

  /** Lays the next half second of drops ahead in audio time. */
  private scheduleDrops(): void {
    if (!this.running) return;
    const start = this.ctx.currentTime + 0.05;
    const count = Math.round(rand(6, 12) * this.rainDensity);
    for (let i = 0; i < count; i += 1) this.drop(start + rand(0, 0.5));
    // Now and then a fat drop rolls off a leaf.
    if (Math.random() < 0.35) this.leafDrip(start + rand(0, 0.5));
    this.later(() => {
      this.scheduleDrops();
    }, 500);
  }

  /** One raindrop: a tiny tick of filtered noise. */
  private drop(t: number): void {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.dropNoise;
    src.playbackRate.value = rand(0.8, 1.2);
    const tone = ctx.createBiquadFilter();
    tone.type = 'bandpass';
    tone.frequency.value = rand(1800, 5000);
    tone.Q.value = rand(3, 7);
    const env = ctx.createGain();
    const peak = rand(0.1, 0.28);
    const length = rand(0.02, 0.05);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(peak, t + 0.002);
    env.gain.exponentialRampToValueAtTime(0.0001, t + length);
    const panner = ctx.createStereoPanner();
    panner.pan.value = rand(-0.9, 0.9);
    src.connect(tone).connect(env).connect(panner).connect(this.dropBus);
    src.start(t);
    src.stop(t + length + 0.02);
  }

  /** A round "plip" of water falling from a leaf into a puddle. */
  private leafDrip(t: number): void {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    const f = rand(1100, 2200);
    osc.frequency.setValueAtTime(f, t);
    osc.frequency.exponentialRampToValueAtTime(f * rand(1.4, 1.8), t + 0.05);
    const env = ctx.createGain();
    const peak = rand(0.015, 0.03);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(peak, t + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    const panner = ctx.createStereoPanner();
    panner.pan.value = rand(-0.7, 0.7);
    osc.connect(env).connect(panner).connect(this.dropBus);
    osc.start(t);
    osc.stop(t + 0.12);
  }

  private scheduleBird(): void {
    if (!this.running) return;
    const kind = Math.random();
    const pan = rand(-0.8, 0.8);
    const pitch = rand(0.9, 1.15);
    if (kind < 0.45) this.chirps(pan, pitch);
    else if (kind < 0.8) this.whistle(pan, pitch);
    else this.trill(pan, pitch);
    const [min, max] = BIRD_GAP[this.mood];
    this.later(() => {
      this.scheduleBird();
    }, rand(min, max) * 1000);
  }

  /** A single bird note: a sine that glides through the given pitches. */
  private note(start: number, duration: number, freqs: number[], peak: number, pan: number, wobble = 0): void {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueCurveAtTime(Float32Array.from(freqs), start, duration);
    if (wobble > 0) {
      const lfo = ctx.createOscillator();
      lfo.frequency.value = rand(22, 32);
      const depth = ctx.createGain();
      depth.gain.value = wobble;
      lfo.connect(depth).connect(osc.frequency);
      lfo.start(start);
      lfo.stop(start + duration + 0.05);
    }
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.exponentialRampToValueAtTime(peak, start + Math.min(0.02, duration / 4));
    env.gain.setValueAtTime(peak, start + duration * 0.6);
    env.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    const panner = ctx.createStereoPanner();
    panner.pan.value = pan;
    osc.connect(env).connect(panner).connect(this.birdBus);
    osc.start(start);
    osc.stop(start + duration + 0.05);
  }

  /** "tsip-tsip-tsip": a few quick falling chirps. */
  private chirps(pan: number, pitch: number): void {
    let t = this.ctx.currentTime + 0.05;
    const count = Math.round(rand(2, 5));
    for (let i = 0; i < count; i += 1) {
      const top = rand(3600, 4400) * pitch;
      const d = rand(0.06, 0.1);
      this.note(t, d, [top, top * 0.82, top * 0.7], rand(0.04, 0.065), pan);
      t += d + rand(0.06, 0.12);
    }
  }

  /** A clear two-note whistle, rising like a question. */
  private whistle(pan: number, pitch: number): void {
    const t = this.ctx.currentTime + 0.05;
    const low = rand(2200, 2700) * pitch;
    const high = low * rand(1.18, 1.32);
    this.note(t, 0.22, [low * 0.97, low, low], rand(0.04, 0.055), pan);
    this.note(t + 0.28, 0.3, [high * 0.95, high, high * 1.02], rand(0.04, 0.055), pan);
  }

  /** A short, bubbly trill. */
  private trill(pan: number, pitch: number): void {
    const t = this.ctx.currentTime + 0.05;
    const f = rand(3000, 3600) * pitch;
    this.note(t, rand(0.35, 0.6), [f, f * 1.04, f * 0.98], rand(0.03, 0.045), pan, f * 0.06);
  }
}
