/**
 * A small sound mixer, generated live with the Web Audio API: rain, waves,
 * birdsong, a fireplace and crickets on a warm night. Each has its own volume and can be
 * mixed with the others. No audio files, no loops you can hear repeat.
 */

export const AMBIENCE_SOUNDS = ['rain', 'waves', 'birds', 'fire', 'crickets'] as const;
export type AmbienceSound = (typeof AMBIENCE_SOUNDS)[number];
export type AmbienceLevels = Record<AmbienceSound, number>;

export const SOUND_LABEL: Record<AmbienceSound, string> = {
  rain: 'Rain',
  waves: 'Waves',
  birds: 'Birdsong',
  fire: 'Fireplace',
  crickets: 'Crickets',
};

export type AmbienceMood = 'night' | 'day';

/** Seconds between bird songs (min, max): lively by day, sparse at night. */
const BIRD_GAP: Record<AmbienceMood, [number, number]> = {
  day: [0.9, 3],
  night: [1.8, 4.5],
};

const MASTER_LEVEL = 0.6;

/**
 * Events (drops, crackles, birds, wheels) are laid down this far ahead in
 * audio time, so a busy page or a background tab never leaves a gap.
 */
const LOOKAHEAD = 2;
const TICK_MS = 400;

/** Evens out the five sounds so the same slider position sounds about as loud. */
const TRIM: AmbienceLevels = { rain: 1.4, waves: 0.58, birds: 1.5, fire: 1, crickets: 6.5 };

const rand = (min: number, max: number): number => min + Math.random() * (max - min);

/**
 * A loop of noise with no seam: the extra tail is crossfaded into the head
 * (equal power), so it plays on forever without a dip or a click.
 */
function noiseBuffer(ctx: AudioContext, seconds: number, color: 'pink' | 'brown'): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds);
  const fade = Math.floor(ctx.sampleRate * 0.5);
  const raw = new Float32Array(length + fade);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let last = 0;
  for (let i = 0; i < raw.length; i += 1) {
    const white = Math.random() * 2 - 1;
    if (color === 'brown') {
      last = (last + 0.02 * white) / 1.02;
      raw[i] = last * 3.5;
    } else {
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      raw[i] = (b0 + b1 + b2 + white * 0.1848) * 0.11;
    }
  }
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  data.set(raw.subarray(0, length));
  // The loop's end runs straight into its start: blend what would have come
  // next (the tail) into the first half second.
  for (let i = 0; i < fade; i += 1) {
    const k = i / fade;
    data[i] = (raw[i] ?? 0) * Math.sqrt(k) + (raw[length + i] ?? 0) * Math.sqrt(1 - k);
  }
  return buffer;
}

/** A decaying burst of stereo noise used as a reverb tail. */
function space(ctx: AudioContext, seconds: number, curve: number): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch += 1) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, curve);
    }
  }
  return buffer;
}

interface Wave {
  gain: GainNode;
  filter: BiquadFilterNode;
  foam: GainNode;
}

/** One close cricket: a steady tone whose gain is pulsed into chirps. */
interface Cricket {
  osc: OscillatorNode;
  /** Its resting pitch, Hz. */
  base: number;
  gain: GainNode;
  peak: number;
  period: number;
  pulses: number;
  /** Audio time of its next chirp. */
  next: number;
}

/** A looping noise source through a filter into a gain. */
interface Bed {
  filter: BiquadFilterNode;
  gain: GainNode;
}

export class AmbienceEngine {
  private readonly ctx: AudioContext;
  private readonly master: GainNode;
  private readonly out: GainNode;
  private readonly buses: Record<AmbienceSound, GainNode>;
  private readonly room: ConvolverNode;
  private readonly click: AudioBuffer;
  private readonly sources: AudioScheduledSourceNode[] = [];
  private readonly levels: AmbienceLevels = { rain: 0, waves: 0, birds: 0, fire: 0, crickets: 0 };
  private readonly looping = new Set<AmbienceSound>();
  /** How far ahead (audio time) each sound's events are already laid down. */
  private readonly ahead: AmbienceLevels = { rain: 0, waves: 0, birds: 0, fire: 0, crickets: 0 };
  private nextBird = 0;
  private timers: number[] = [];
  private mood: AmbienceMood;
  private running = false;
  private suspendTimer: number | undefined;

  // Rain
  private readonly rainBed: GainNode;
  private rainDensity = 0.8;
  // Waves
  private readonly waves: Wave[] = [];
  // Birds (with a faint breeze underneath)
  private readonly breeze: Bed;
  private readonly leaves: Bed;
  // Fire
  private readonly roar: Bed;
  private readonly hiss: GainNode;
  // Crickets
  private readonly crickets: Cricket[] = [];
  private readonly chorus: GainNode;
  private readonly farCrickets: GainNode;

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

    this.room = ctx.createConvolver();
    this.room.buffer = space(ctx, 1.1, 4);
    this.room.connect(this.out);
    const bus = (roomSend: number): GainNode => {
      const g = ctx.createGain();
      g.gain.value = 0;
      g.connect(this.out);
      if (roomSend > 0) {
        const s = ctx.createGain();
        s.gain.value = roomSend;
        g.connect(s).connect(this.room);
      }
      return g;
    };
    this.buses = {
      rain: bus(0.3),
      waves: bus(0),
      birds: bus(0.25),
      fire: bus(0.18),
      crickets: bus(0.45),
    };

    this.click = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.08), ctx.sampleRate);
    const clickData = this.click.getChannelData(0);
    for (let i = 0; i < clickData.length; i += 1) clickData[i] = Math.random() * 2 - 1;

    // ---- Rain: a soft hush on the leaves, left and right. Drops come later.
    this.rainBed = ctx.createGain();
    this.rainBed.gain.value = 0.8;
    this.rainBed.connect(this.buses.rain);
    for (const [seconds, pan] of [
      [9.7, -0.45],
      [10.9, 0.45],
    ] as const) {
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 600;
      const bed = this.bed(noiseBuffer(ctx, seconds, 'pink'), 'lowpass', 3800, 0.085, pan, hp);
      bed.gain.connect(this.rainBed);
    }

    // ---- Waves: two shores so they overlap and feel wide.
    const foamNoise = noiseBuffer(ctx, 7.9, 'pink');
    for (const [seconds, pan] of [
      [12.7, -0.55],
      [14.9, 0.55],
    ] as const) {
      const body = this.bed(noiseBuffer(ctx, seconds, 'brown'), 'lowpass', 380, 0.05, pan);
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
      foamSrc.connect(foamFilter).connect(foam).connect(panner).connect(this.buses.waves);
      body.gain.connect(this.buses.waves);
      this.waves.push({ gain: body.gain, filter: body.filter, foam });
      this.sources.push(foamSrc);
    }

    // A steady far-off surf, so there is never a quiet hole between sets.
    const surf = this.bed(noiseBuffer(ctx, 16.3, 'brown'), 'lowpass', 520, 0.06, 0);
    surf.gain.connect(this.buses.waves);

    // ---- Birdsong: over a soft, steady breeze.
    this.breeze = this.bed(noiseBuffer(ctx, 11.3, 'pink'), 'bandpass', 420, 0.05, -0.2);
    this.breeze.filter.Q.value = 0.7;
    this.breeze.gain.connect(this.buses.birds);
    // Leaves stirring in it: a light, airy rustle.
    this.leaves = this.bed(noiseBuffer(ctx, 12.1, 'pink'), 'bandpass', 2600, 0.014, 0.25);
    this.leaves.filter.Q.value = 0.5;
    this.leaves.gain.connect(this.buses.birds);

    // ---- Fire: a low roar that flickers, a faint hiss, crackles on top.
    this.roar = this.bed(noiseBuffer(ctx, 10.3, 'brown'), 'lowpass', 380, 0.07, 0);
    this.roar.gain.connect(this.buses.fire);
    const hiss = this.bed(noiseBuffer(ctx, 8.3, 'pink'), 'bandpass', 3200, 0.004, 0);
    hiss.filter.Q.value = 0.8;
    hiss.gain.connect(this.buses.fire);
    this.hiss = hiss.gain;

    this.farCrickets = ctx.createGain();
    // ---- Crickets, the way a summer night sounds from a window: a wide
    // shimmer of crickets far off, and a couple a little closer.
    // Their tones sit lower than a pure field cricket and every pulse
    // swells and fades (no clicks), so it reads as warm rather than shrill.
    for (const [freq, pan, near] of [
      [3650, -0.55, true],
      [3920, 0.5, true],
      [3380, -0.85, false],
      [3540, 0.2, false],
      [4080, 0.8, false],
      [3760, -0.25, false],
    ] as const) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      const base = freq * rand(0.985, 1.015);
      osc.frequency.value = base;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      const panner = ctx.createStereoPanner();
      panner.pan.value = pan;
      osc.connect(gain).connect(panner).connect(near ? this.buses.crickets : this.farCrickets);
      this.sources.push(osc);
      this.crickets.push({
        osc,
        base,
        gain,
        peak: near ? rand(0.022, 0.03) : rand(0.008, 0.013),
        period: near ? rand(0.5, 0.7) : rand(0.34, 0.6),
        pulses: Math.round(rand(3, 4)),
        next: 0,
      });
    }
    // Far ones are softened and set back in the room.
    const farTone = ctx.createBiquadFilter();
    farTone.type = 'lowpass';
    farTone.frequency.value = 3600;
    farTone.Q.value = 0.4;
    this.farCrickets.connect(farTone).connect(this.buses.crickets);
    const farSend = ctx.createGain();
    farSend.gain.value = 0.5;
    farTone.connect(farSend).connect(this.room);
    // A faint wide shimmer of countless crickets, never quite stopping.
    const chorusBed = this.bed(noiseBuffer(ctx, 10.7, 'pink'), 'bandpass', 3700, 1, 0);
    chorusBed.filter.Q.value = 2.5;
    const flutter = ctx.createOscillator();
    flutter.frequency.value = 17;
    const flutterDepth = ctx.createGain();
    flutterDepth.gain.value = 0.25;
    flutter.connect(flutterDepth).connect(chorusBed.gain.gain);
    this.chorus = ctx.createGain();
    this.chorus.gain.value = 0.012;
    chorusBed.gain.connect(this.chorus).connect(this.buses.crickets);
    this.sources.push(flutter);

    for (const s of this.sources) s.start();
  }

  static create(mood: AmbienceMood): AmbienceEngine | null {
    if (typeof window === 'undefined' || typeof window.AudioContext === 'undefined') return null;
    // On iPhone, Web Audio is silenced by the ring/silent switch unless the
    // page says it plays media (Safari 16.4+), like a music app.
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
    if (session) {
      try {
        session.type = 'playback';
      } catch {
        // Older WebKit: keep the default.
      }
    }
    return new AmbienceEngine(new window.AudioContext(), mood);
  }

  /** Sets one sound's volume, 0 (off) to 1. */
  setLevel(sound: AmbienceSound, level: number): void {
    const value = Math.min(1, Math.max(0, level));
    this.levels[sound] = value;
    // Squared, so the slider feels even to the ear.
    this.buses[sound].gain.setTargetAtTime(value * value * TRIM[sound], this.ctx.currentTime, 0.08);
    if (value > 0 && this.running) this.loop(sound);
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
    for (const sound of AMBIENCE_SOUNDS) if (this.levels[sound] > 0) this.loop(sound);
  }

  stop(): void {
    if (!this.running) return;
    this.running = false;
    for (const t of this.timers) window.clearTimeout(t);
    this.timers = [];
    this.looping.clear();
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(0.0001, now + 0.12);
    this.suspendTimer = window.setTimeout(() => {
      if (!this.running) void this.ctx.suspend();
    }, 160);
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

  /** A looping noise bed: source → (pre) → filter → gain → pan. */
  private bed(
    buffer: AudioBuffer,
    type: BiquadFilterType,
    frequency: number,
    level: number,
    pan: number,
    pre?: AudioNode,
  ): Bed {
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = frequency;
    const gain = this.ctx.createGain();
    gain.gain.value = level;
    const panner = this.ctx.createStereoPanner();
    panner.pan.value = pan;
    if (pre) src.connect(pre).connect(filter);
    else src.connect(filter);
    filter.connect(panner).connect(gain);
    this.sources.push(src);
    return { filter, gain };
  }

  private later(fn: () => void, ms: number): void {
    if (!this.running) return;
    this.timers.push(window.setTimeout(fn, ms));
  }

  /** Runs `step` again after `ms` while this sound is on. */
  private again(sound: AmbienceSound, step: () => void, ms: number): void {
    if (this.levels[sound] <= 0) {
      this.looping.delete(sound);
      return;
    }
    this.later(step, ms);
  }

  /** Starts a sound's moving parts (waves rolling, drops, birds, crackles…). */
  private loop(sound: AmbienceSound): void {
    if (this.looping.has(sound)) return;
    this.looping.add(sound);
    this.ahead[sound] = Math.max(this.ahead[sound], this.ctx.currentTime + 0.05);
    switch (sound) {
      case 'rain':
        this.scheduleShower();
        this.scheduleDrops();
        break;
      case 'waves':
        this.waves.forEach((wave, i) => {
          this.later(() => {
            this.rollWave(wave);
          }, i * rand(2500, 4500));
        });
        break;
      case 'birds':
        this.scheduleBreeze();
        this.nextBird = Math.max(this.nextBird, this.ctx.currentTime + rand(0.3, 1));
        this.scheduleBirds();
        break;
      case 'fire':
        this.scheduleFlicker();
        this.scheduleCrackles();
        break;
      case 'crickets':
        for (const c of this.crickets) c.next = Math.max(c.next, this.ctx.currentTime + rand(0.1, 0.8));
        this.scheduleCrickets();
        break;
    }
  }

  // ---------------------------------------------------------------- rain

  /** The rain thickens and thins slowly, like a real shower. */
  private scheduleShower(): void {
    this.rainDensity = rand(0.55, 1);
    this.rainBed.gain.setTargetAtTime(0.6 + 0.4 * this.rainDensity, this.ctx.currentTime, rand(4, 8));
    this.again('rain', () => {
      this.scheduleShower();
    }, rand(10000, 20000));
  }

  /** The window of audio time still to fill for a sound, then marks it filled. */
  private window(sound: AmbienceSound): [number, number] {
    const from = Math.max(this.ahead[sound], this.ctx.currentTime + 0.05);
    const to = this.ctx.currentTime + LOOKAHEAD;
    this.ahead[sound] = Math.max(from, to);
    return [from, Math.max(from, to)];
  }

  /** Keeps the drops laid down a couple of seconds ahead. */
  private scheduleDrops(): void {
    const [from, to] = this.window('rain');
    const span = to - from;
    const count = Math.round(span * rand(14, 22) * this.rainDensity);
    for (let i = 0; i < count; i += 1) this.drop(from + rand(0, span));
    // Now and then a fat drop rolls off a leaf.
    const drips = Math.round(span * rand(0.3, 1));
    for (let i = 0; i < drips; i += 1) this.leafDrip(from + rand(0, span));
    this.again('rain', () => {
      this.scheduleDrops();
    }, TICK_MS);
  }

  /** A short burst of filtered noise: raindrops, crackles, wheels. */
  private tick(
    t: number,
    bus: GainNode,
    type: BiquadFilterType,
    frequency: number,
    q: number,
    peak: number,
    length: number,
    pan: number,
  ): void {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.click;
    src.playbackRate.value = rand(0.8, 1.2);
    const tone = ctx.createBiquadFilter();
    tone.type = type;
    tone.frequency.value = frequency;
    tone.Q.value = q;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(peak, t + 0.002);
    env.gain.exponentialRampToValueAtTime(0.0001, t + length);
    const panner = ctx.createStereoPanner();
    panner.pan.value = pan;
    src.connect(tone).connect(env).connect(panner).connect(bus);
    src.start(t);
    src.stop(t + Math.min(length + 0.02, 0.08));
  }

  private drop(t: number): void {
    this.tick(t, this.buses.rain, 'bandpass', rand(1800, 5000), rand(3, 7), rand(0.1, 0.28), rand(0.02, 0.05), rand(-0.9, 0.9));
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
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(rand(0.015, 0.03), t + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    const panner = ctx.createStereoPanner();
    panner.pan.value = rand(-0.7, 0.7);
    osc.connect(env).connect(panner).connect(this.buses.rain);
    osc.start(t);
    osc.stop(t + 0.12);
  }

  // --------------------------------------------------------------- waves

  /** One wave: it swells, breaks, then slides back with a hiss of foam. */
  private rollWave(wave: Wave): void {
    const now = this.ctx.currentTime;
    const size = rand(0.55, 1);
    const rise = rand(2.2, 3.6);
    const fall = rand(3.2, 5);

    wave.gain.gain.cancelScheduledValues(now);
    wave.gain.gain.setValueAtTime(wave.gain.gain.value, now);
    wave.gain.gain.linearRampToValueAtTime(0.05 + 0.1 * size, now + rise);
    wave.gain.gain.linearRampToValueAtTime(0.06, now + rise + fall);

    wave.filter.frequency.cancelScheduledValues(now);
    wave.filter.frequency.setValueAtTime(wave.filter.frequency.value, now);
    wave.filter.frequency.linearRampToValueAtTime(500 + 550 * size, now + rise);
    wave.filter.frequency.linearRampToValueAtTime(340, now + rise + fall);

    wave.foam.gain.cancelScheduledValues(now);
    wave.foam.gain.setValueAtTime(0.0001, now);
    wave.foam.gain.setValueAtTime(0.0001, now + rise * 0.8);
    wave.foam.gain.linearRampToValueAtTime(0.022 * size, now + rise + 0.4);
    wave.foam.gain.exponentialRampToValueAtTime(0.0001, now + rise + fall * 0.9);

    // The next wave starts building before this one has fully drawn back.
    this.again('waves', () => {
      this.rollWave(wave);
    }, (rise + fall * rand(0.6, 0.85)) * 1000);
  }

  // --------------------------------------------------------------- birds

  /** The breeze drifts slowly up and down a little, never on a fixed beat. */
  private scheduleBreeze(): void {
    const now = this.ctx.currentTime;
    const strength = Math.random();
    const pace = rand(4, 7);
    this.breeze.gain.gain.setTargetAtTime(0.04 + 0.025 * strength, now, pace);
    this.breeze.filter.frequency.setTargetAtTime(360 + 200 * strength, now, pace);
    this.leaves.gain.gain.setTargetAtTime(0.008 + 0.012 * strength, now, pace);
    this.again('birds', () => {
      this.scheduleBreeze();
    }, rand(8000, 15000));
  }

  /** Near birds at an easy pace, over a soft chorus of far-off ones. */
  private scheduleBirds(): void {
    const horizon = this.ctx.currentTime + LOOKAHEAD;
    if (this.nextBird < this.ctx.currentTime) this.nextBird = this.ctx.currentTime + 0.1;
    while (this.nextBird < horizon) {
      const t = this.nextBird;
      const kind = Math.random();
      const pan = rand(-0.8, 0.8);
      const pitch = rand(0.9, 1.15);
      if (kind < 0.45) this.chirps(t, pan, pitch, 1);
      else if (kind < 0.8) this.whistle(t, pan, pitch);
      else this.trill(t, pan, pitch);
      const [min, max] = BIRD_GAP[this.mood];
      this.nextBird = t + rand(min, max);
    }
    // The far chorus: tiny, quiet chirps, all the time.
    const [from, to] = this.window('birds');
    const span = to - from;
    const far = Math.round(span * (this.mood === 'day' ? rand(1.5, 2.5) : rand(0.8, 1.4)));
    for (let i = 0; i < far; i += 1) this.chirps(from + rand(0, span), rand(-1, 1), rand(0.95, 1.25), 0.3);
    this.again('birds', () => {
      this.scheduleBirds();
    }, TICK_MS);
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
    osc.connect(env).connect(panner).connect(this.buses.birds);
    osc.start(start);
    osc.stop(start + duration + 0.05);
  }

  /** "tsip-tsip-tsip": a few quick falling chirps (`loudness` < 1 for far birds). */
  private chirps(start: number, pan: number, pitch: number, loudness: number): void {
    let t = start;
    const count = Math.round(rand(2, 5));
    for (let i = 0; i < count; i += 1) {
      const top = rand(3600, 4400) * pitch;
      const d = rand(0.06, 0.1);
      this.note(t, d, [top, top * 0.82, top * 0.7], rand(0.04, 0.065) * loudness, pan);
      t += d + rand(0.06, 0.12);
    }
  }

  /** A clear two-note whistle, rising like a question. */
  private whistle(t: number, pan: number, pitch: number): void {
    const low = rand(2200, 2700) * pitch;
    const high = low * rand(1.18, 1.32);
    this.note(t, 0.22, [low * 0.97, low, low], rand(0.04, 0.055), pan);
    this.note(t + 0.28, 0.3, [high * 0.95, high, high * 1.02], rand(0.04, 0.055), pan);
  }

  /** A short, bubbly trill. */
  private trill(t: number, pan: number, pitch: number): void {
    const f = rand(3000, 3600) * pitch;
    this.note(t, rand(0.35, 0.6), [f, f * 1.04, f * 0.98], rand(0.03, 0.045), pan, f * 0.06);
  }

  // ---------------------------------------------------------------- fire

  /** The flames breathe: the roar swells and darkens at an uneven pace. */
  private scheduleFlicker(): void {
    const now = this.ctx.currentTime;
    const heat = Math.random();
    const pace = rand(0.15, 0.6);
    this.roar.gain.gain.setTargetAtTime(0.06 + 0.04 * heat, now, pace);
    this.roar.filter.frequency.setTargetAtTime(260 + 280 * heat, now, pace);
    this.hiss.gain.setTargetAtTime(0.002 + 0.004 * heat, now, pace);
    this.again('fire', () => {
      this.scheduleFlicker();
    }, rand(250, 1100));
  }

  /** Keeps the crackles laid down ahead: tiny clusters, now and then a pop. */
  private scheduleCrackles(): void {
    const [from, to] = this.window('fire');
    const span = to - from;
    const bus = this.buses.fire;
    // About five clusters a second, unevenly.
    const clusters = Math.round(span * rand(3.5, 6.5));
    for (let c = 0; c < clusters; c += 1) {
      let t = from + rand(0, span);
      const clicks = Math.round(rand(1, 5));
      const strength = rand(0.3, 1);
      const pan = rand(-0.35, 0.35);
      for (let i = 0; i < clicks; i += 1) {
        this.tick(t, bus, 'highpass', rand(1400, 4200), rand(0.7, 1.6), rand(0.04, 0.16) * strength, rand(0.004, 0.018), pan);
        t += rand(0.004, 0.03);
      }
    }
    // A knot in the wood pops: a woody knock and a short sizzle after it.
    const pops = Math.random() < span * 0.25 ? 1 : 0;
    for (let p = 0; p < pops; p += 1) {
      const t = from + rand(0, span);
      const pan = rand(-0.3, 0.3);
      this.tick(t, bus, 'bandpass', rand(500, 1100), 1.8, rand(0.25, 0.4), rand(0.03, 0.05), pan);
      for (let i = 0; i < 6; i += 1) {
        this.tick(t + 0.03 + i * rand(0.01, 0.03), bus, 'highpass', rand(3000, 6000), 0.8, rand(0.02, 0.06), 0.008, pan);
      }
    }
    this.again('fire', () => {
      this.scheduleCrackles();
    }, TICK_MS);
  }

  // ------------------------------------------------------------ crickets

  /** Lays each cricket's chirps a couple of seconds ahead, on its own beat. */
  private scheduleCrickets(): void {
    const horizon = this.ctx.currentTime + LOOKAHEAD;
    for (const c of this.crickets) {
      if (c.next < this.ctx.currentTime) c.next = this.ctx.currentTime + 0.05;
      while (c.next < horizon) {
        this.chirp(c, c.next);
        // A steady beat with a little give; now and then one rests a moment.
        c.next += c.period * rand(0.94, 1.06) + (Math.random() < 0.03 ? rand(1.5, 4) : 0);
      }
    }
    // The far chorus swells and settles slowly.
    this.chorus.gain.setTargetAtTime(rand(0.009, 0.015), this.ctx.currentTime, 3);
    this.again('crickets', () => {
      this.scheduleCrickets();
    }, TICK_MS);
  }

  /**
   * One chirp: a few pulses of the cricket's tone, each swelling and fading
   * smoothly, with the pitch easing down a touch across the chirp.
   */
  private chirp(c: Cricket, t: number): void {
    const g = c.gain.gain;
    const peak = c.peak * rand(0.8, 1.1);
    const spacing = rand(0.036, 0.042);
    c.osc.frequency.setValueAtTime(c.base, t);
    c.osc.frequency.linearRampToValueAtTime(c.base * 0.985, t + spacing * c.pulses);
    for (let p = 0; p < c.pulses; p += 1) {
      const at = t + p * spacing;
      // The first pulse is a little softer, like the wing finding its stroke.
      g.setTargetAtTime(p === 0 ? peak * 0.7 : peak, at, 0.005);
      g.setTargetAtTime(0, at + 0.016, 0.006);
    }
  }
}
