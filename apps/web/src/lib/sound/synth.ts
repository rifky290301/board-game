/**
 * The sounds of the game, made from maths instead of recordings: there is nothing to
 * download, and nobody else's licence to follow.
 */

export const RATE = 44_100;
type Wave = Float32Array<ArrayBuffer>;
type Random = () => number;
/** How something changes from its start (0) to its end (1). */
type Shape = (progress: number) => number;
type Partial = [hz: number, level: number, decaySeconds: number];

interface Recipe {
  seconds: number;
  /** The loudest point, from 0 to 1. This is what balances the sounds against each other. */
  peak: number;
  /** How many versions to make, so that a sound that is heard often does not get dull. */
  takes?: number;
  make: (out: Wave, random: Random) => void;
}

/** Metal, wood or a bell: every partial rings at its own pitch and fades at its own pace. */
function strike(out: Wave, at: number, level: number, partials: Partial[]) {
  const start = Math.round(at * RATE);
  for (const [hz, amount, decay] of partials) {
    const step = (2 * Math.PI * hz) / RATE;
    const end = Math.min(out.length, start + Math.round(decay * 8 * RATE));
    for (let i = start; i < end; i++) {
      const seconds = (i - start) / RATE;
      const envelope = Math.exp(-seconds / decay) * Math.min(1, seconds / 0.0015);
      out[i] += level * amount * envelope * Math.sin(step * (i - start));
    }
  }
}

/** Air, paper and friction: noise around a pitch that can move. */
function hiss(
  out: Wave,
  random: Random,
  { at, seconds, level, hz, q = 0.7 }: { at: number; seconds: number; level: Shape; hz: Shape; q?: number },
) {
  const start = Math.round(at * RATE);
  const length = Math.round(seconds * RATE);
  let band = 0;
  let low = 0;
  for (let i = 0; i < length && start + i < out.length; i++) {
    const progress = i / length;
    const g = Math.tan((Math.PI * hz(progress)) / RATE);
    const high = random() * 2 - 1 - low;
    const mid = (band + g * high) / (1 + g * (g + 1 / q));
    const deep = low + g * mid;
    band = 2 * mid - band;
    low = 2 * deep - low;
    out[start + i] += level(progress) * mid;
  }
}

/** One voice whose pitch moves: a squeak, a whistle or a pop. */
function glide(
  out: Wave,
  { at, seconds, level, hz }: { at: number; seconds: number; level: Shape; hz: Shape },
) {
  const start = Math.round(at * RATE);
  const length = Math.round(seconds * RATE);
  let phase = 0;
  for (let i = 0; i < length && start + i < out.length; i++) {
    const progress = i / length;
    phase += (2 * Math.PI * hz(progress)) / RATE;
    // A little of the octave above makes it less of a test tone.
    out[start + i] += level(progress) * (Math.sin(phase) + 0.25 * Math.sin(2 * phase));
  }
}

/** A chord of air horns. They start a little flat, as real ones do until the air is up. */
function horn(out: Wave, random: Random, seconds: number, notes: number[]) {
  const size = 2048;
  const cycle = Float32Array.from({ length: size }, (_, i) => {
    let sum = 0;
    for (let n = 1; n <= 14; n++) {
      const brightness = 1 / (1 + (n / 5) ** 3);
      sum += (Math.sin((2 * Math.PI * n * i) / size + n * n) * brightness) / n ** 0.6;
    }
    return sum;
  });
  for (const note of notes) {
    let phase = random() * size;
    const wobble = 4.5 + random() * 1.5;
    const length = Math.min(out.length, Math.round((seconds + 0.12) * RATE));
    for (let i = 0; i < length; i++) {
      const t = i / RATE;
      const bend = 1 - 0.035 * Math.exp(-t / 0.045) + 0.0012 * Math.sin(2 * Math.PI * wobble * t);
      phase = (phase + (note * bend * size) / RATE) % size;
      const envelope = Math.min(1, t / 0.035) * Math.min(1, Math.max(0, (seconds + 0.12 - t) / 0.12));
      const index = Math.floor(phase);
      const next = cycle[(index + 1) % size]!;
      out[i] += envelope * (cycle[index]! + (next - cycle[index]!) * (phase - index));
    }
  }
}

/** The echo of a station hall. */
function hall(out: Wave, amount: number) {
  const dry = out.slice();
  const wet = new Float32Array(out.length);
  for (const [delay, feedback] of [[1309, 0.74], [1637, 0.72], [1811, 0.7], [1931, 0.68]] as const) {
    const line = new Float32Array(delay);
    for (let i = 0; i < out.length; i++) {
      const echo = line[i % delay]!;
      line[i % delay] = dry[i]! + echo * feedback;
      wet[i] += echo / 4;
    }
  }
  for (const delay of [221, 77]) {
    const line = new Float32Array(delay);
    for (let i = 0; i < out.length; i++) {
      const old = line[i % delay]!;
      const value = wet[i]! - old * 0.6;
      line[i % delay] = wet[i]! + old * 0.6;
      wet[i] = old + value * 0.6;
    }
  }
  for (let i = 0; i < out.length; i++) out[i] = dry[i]! + wet[i]! * amount;
}

const fade =
  (power: number): Shape =>
  (p) =>
    (1 - p) ** power;
const between =
  (from: number, to: number): Shape =>
  (p) =>
    from + (to - from) * p;

/** Friction catches and lets go: loudness that jumps between `steps` uneven levels. */
function rough(random: Random, steps: number): Shape {
  const levels = Array.from({ length: steps + 2 }, () => 0.25 + 0.75 * random());
  return (p) => {
    const step = Math.floor(p * steps);
    return levels[step]! + (levels[step + 1]! - levels[step]!) * (p * steps - step);
  };
}

/** Louder and softer again, without a click at either end. */
const swell: Shape = (p) => Math.sin(Math.PI * p);

const bell = (hz: number, seconds: number): Partial[] => [
  [hz, 1, seconds],
  [hz * 2.003, 0.32, seconds * 0.55],
  [hz * 3.01, 0.14, seconds * 0.3],
  [hz * 5.4, 0.07, seconds * 0.1],
];

/** A block of wood, or a knock on a table. */
const wood = (hz: number): Partial[] => [
  [hz, 1, 0.03],
  [hz * 2.42, 0.4, 0.014],
  [hz * 0.5, 0.35, 0.026],
];

/** A chord that suits both the short and the long horn: E flat major. */
const HORN = [311.1, 392, 466.2];

const RECIPES = {
  /** A card slides off the pile, and lands in your hand when its picture does. */
  card: {
    seconds: 0.62,
    peak: 0.5,
    takes: 4,
    make(out, random) {
      const pitch = 0.88 + random() * 0.24;
      const length = 0.15 + random() * 0.04;
      const catches = rough(random, 26);
      const rise: Shape = (p) =>
        catches(p) * Math.min(1, p / 0.12) * (0.5 + 0.5 * p) * Math.min(1, (1 - p) / 0.18);
      hiss(out, random, { at: 0, seconds: length, level: rise, hz: between(2600 * pitch, 5400 * pitch), q: 1.5 });
      hiss(out, random, { at: 0.01, seconds: length, level: (p) => 0.35 * rise(p), hz: () => 8200 * pitch, q: 1.2 });
      // The edge snaps free.
      hiss(out, random, { at: length - 0.006, seconds: 0.022, level: fade(3), hz: () => 3400 * pitch });
      hiss(out, random, { at: 0.44, seconds: 0.05, level: (p) => 1.1 * fade(3)(p), hz: between(1700, 800) });
      strike(out, 0.44, 0.3, [[190 * pitch, 1, 0.022], [410 * pitch, 0.5, 0.012]]);
    },
  },
  /** A card is turned over on the table. */
  flip: {
    seconds: 0.2,
    peak: 0.5,
    takes: 3,
    make(out, random) {
      const pitch = 0.9 + random() * 0.2;
      hiss(out, random, { at: 0, seconds: 0.075, level: (p) => p ** 1.5, hz: between(2800 * pitch, 5600 * pitch) });
      hiss(out, random, { at: 0.074, seconds: 0.04, level: (p) => 1.4 * fade(4)(p), hz: between(2200, 900) });
      strike(out, 0.074, 0.45, [[230 * pitch, 1, 0.02], [520 * pitch, 0.5, 0.011]]);
    },
  },
  /** New tickets rustle as they are unfolded. */
  paper: {
    seconds: 0.55,
    peak: 0.42,
    takes: 2,
    make(out, random) {
      const swell: Shape = (p) => Math.sin(Math.PI * p) * (0.6 + 0.4 * Math.cos(4 * Math.PI * p));
      hiss(out, random, { at: 0, seconds: 0.48, level: (p) => 0.35 * swell(p), hz: between(2600, 4300), q: 0.5 });
      for (let i = 0; i < 46; i++) {
        const at = 0.02 + random() * 0.44;
        const level = random() ** 2 * (0.35 + swell(at / 0.48));
        const hz = 2200 + random() * 5600;
        hiss(out, random, { at, seconds: 0.004 + random() * 0.012, level: (p) => level * fade(2)(p), hz: () => hz, q: 1.4 });
      }
    },
  },
  /** One pair of wheels goes over a joint in the rail. */
  clack: {
    seconds: 0.36,
    peak: 0.55,
    takes: 3,
    make(out, random) {
      for (const [at, level] of [[0, 0.7], [0.082, 1]] as const) {
        const pitch = 0.96 + random() * 0.08;
        strike(out, at, level, [
          [94 * pitch, 0.9, 0.05],
          [188 * pitch, 0.7, 0.045],
          [415 * pitch, 0.4, 0.05],
          [1130 * pitch, 0.26, 0.036],
          [2360 * pitch, 0.16, 0.026],
          [3900 * pitch, 0.08, 0.016],
        ]);
        hiss(out, random, { at, seconds: 0.03, level: (p) => 1.2 * level * fade(4)(p), hz: () => 1700 * pitch });
      }
    },
  },
  horn: {
    seconds: 1.05,
    peak: 0.4,
    make(out, random) {
      horn(out, random, 0.42, HORN);
      hall(out, 0.5);
    },
  },
  longHorn: {
    seconds: 2.4,
    peak: 0.45,
    make(out, random) {
      horn(out, random, 1.55, HORN);
      hall(out, 0.6);
    },
  },
  /** Ting-tong, as before a station announcement. */
  chime: {
    seconds: 1.75,
    peak: 0.5,
    make(out) {
      strike(out, 0, 1, bell(659.3, 0.42));
      strike(out, 0.34, 1, bell(523.3, 0.55));
      hall(out, 0.35);
    },
  },
  /** The ticket is punched, and a small bell rings. */
  ticketDone: {
    seconds: 1.45,
    peak: 0.5,
    make(out, random) {
      for (const [at, level] of [[0, 1], [0.06, 0.7]] as const) {
        strike(out, at, level, [[215, 0.9, 0.018], [1750, 0.6, 0.012], [3120, 0.45, 0.01], [5240, 0.3, 0.007]]);
        hiss(out, random, { at, seconds: 0.014, level: (p) => level * fade(3)(p), hz: () => 4200 });
      }
      strike(out, 0.2, 0.7, bell(1568, 0.3));
      strike(out, 0.31, 0.7, bell(2093, 0.36));
      hall(out, 0.3);
    },
  },
  /** The tunnel costs more. */
  low: {
    seconds: 0.95,
    peak: 0.5,
    make(out) {
      const note = (hz: number): Partial[] => [[hz, 1, 0.24], [hz * 2, 0.55, 0.17], [hz * 3, 0.3, 0.12], [hz * 4, 0.12, 0.07]];
      strike(out, 0, 0.85, note(196));
      strike(out, 0.17, 1, note(155.6));
      hall(out, 0.25);
    },
  },
  /** Two blows of a stamp: one on the ink, one on the map. */
  stamp: {
    seconds: 0.5,
    peak: 0.62,
    make(out, random) {
      for (const [at, level] of [[0, 0.42], [0.19, 1]] as const) {
        strike(out, at, level, [[88, 0.9, 0.06], [146, 0.8, 0.045], [330, 0.5, 0.028], [735, 0.28, 0.016]]);
        hiss(out, random, { at, seconds: 0.04, level: (p) => 1.3 * level * fade(4)(p), hz: between(1300, 600) });
      }
    },
  },
  /** Two coins land on the counter. */
  coin: {
    seconds: 0.7,
    peak: 0.4,
    takes: 3,
    make(out, random) {
      const pitch = 0.96 + random() * 0.08;
      for (const [at, level, hz] of [[0, 0.7, 2350], [0.075, 1, 3140]] as const) {
        strike(out, at, level, [
          [hz * pitch, 1, 0.07],
          [hz * 1.52 * pitch, 0.5, 0.045],
          [hz * 2.37 * pitch, 0.25, 0.02],
        ]);
        hiss(out, random, { at, seconds: 0.008, level: (p) => 0.5 * level * fade(3)(p), hz: () => 6000 });
      }
      hall(out, 0.15);
    },
  },
  /** Something wet goes into a hot pan. */
  sizzle: {
    seconds: 1.3,
    peak: 0.42,
    takes: 2,
    make(out, random) {
      const swell: Shape = (p) => Math.min(1, p / 0.05) * (1 - p) ** 1.6;
      hiss(out, random, { at: 0, seconds: 1.25, level: (p) => 0.55 * swell(p), hz: between(5200, 7400), q: 0.6 });
      hiss(out, random, { at: 0, seconds: 0.9, level: (p) => 0.35 * swell(p), hz: between(2400, 3400), q: 0.8 });
      for (let i = 0; i < 90; i++) {
        const at = random() ** 1.5 * 1.15;
        const level = (0.3 + random()) * (1 - at / 1.25);
        const hz = 2600 + random() * 5200;
        hiss(out, random, { at, seconds: 0.003 + random() * 0.007, level: (p) => level * fade(3)(p), hz: () => hz, q: 1.8 });
      }
    },
  },
  /** A finger on a button. */
  tap: {
    seconds: 0.09,
    peak: 0.16,
    takes: 3,
    make(out, random) {
      const pitch = 0.94 + random() * 0.12;
      strike(out, 0, 1, [[620 * pitch, 1, 0.012], [1480 * pitch, 0.3, 0.006]]);
      hiss(out, random, { at: 0, seconds: 0.01, level: (p) => 0.4 * fade(3)(p), hz: () => 2600 });
    },
  },
  /** Something is picked out of several. */
  pop: {
    seconds: 0.16,
    peak: 0.34,
    make(out) {
      glide(out, { at: 0, seconds: 0.1, level: (p) => Math.min(1, p / 0.06) * fade(1.6)(p), hz: between(360, 980) });
    },
  },
  /** That was everything: two knocks, going up. */
  ready: {
    seconds: 0.3,
    peak: 0.38,
    make(out) {
      strike(out, 0, 0.75, wood(660));
      strike(out, 0.1, 1, wood(990));
    },
  },
  /** Not now, or no longer: two soft notes, going down. */
  back: {
    seconds: 0.5,
    peak: 0.3,
    make(out) {
      const note = (hz: number): Partial[] => [[hz, 1, 0.1], [hz * 2, 0.3, 0.05]];
      strike(out, 0, 0.9, note(440));
      strike(out, 0.11, 1, note(329.6));
    },
  },
  /** That is not allowed. */
  refused: {
    seconds: 0.34,
    peak: 0.36,
    make(out) {
      const buzz: Shape = (p) => Math.min(1, p / 0.08) * Math.min(1, (1 - p) / 0.2);
      for (const at of [0, 0.15]) {
        for (const [hz, level] of [[147, 1], [294, 0.5], [441, 0.35], [735, 0.18]] as const) {
          glide(out, { at, seconds: 0.11, level: (p) => level * buzz(p), hz: () => hz });
        }
      }
    },
  },
  /** Three steps on the way to the market. */
  steps: {
    seconds: 0.72,
    peak: 0.42,
    takes: 2,
    make(out, random) {
      for (const [at, level] of [[0, 0.7], [0.22, 0.85], [0.44, 1]] as const) {
        const pitch = 0.92 + random() * 0.16;
        strike(out, at, level, [[105 * pitch, 1, 0.035], [215 * pitch, 0.5, 0.02]]);
        hiss(out, random, { at, seconds: 0.03, level: (p) => 0.8 * level * fade(3)(p), hz: () => 900 * pitch });
        // The sole rolls off over the gravel.
        hiss(out, random, { at: at + 0.045, seconds: 0.09, level: (p) => 0.45 * level * swell(p), hz: () => 3100 * pitch, q: 0.5 });
      }
    },
  },
  /** One bid: a block of wood that carries across the room. */
  bid: {
    seconds: 0.3,
    peak: 0.45,
    takes: 2,
    make(out, random) {
      strike(out, 0, 1, wood(1180 * (0.97 + random() * 0.06)));
      hall(out, 0.25);
    },
  },
  /** Sold: the hammer comes down twice. */
  gavel: {
    seconds: 0.75,
    peak: 0.6,
    make(out, random) {
      for (const [at, level] of [[0, 0.75], [0.2, 1]] as const) {
        strike(out, at, level, [[250, 1, 0.05], [540, 0.7, 0.035], [1210, 0.4, 0.018], [2350, 0.2, 0.01]]);
        hiss(out, random, { at, seconds: 0.02, level: (p) => level * fade(4)(p), hz: () => 2000 });
      }
      hall(out, 0.35);
    },
  },
  /** An offer flies across the table. */
  whoosh: {
    seconds: 0.36,
    peak: 0.36,
    takes: 2,
    make(out, random) {
      const pitch = 0.92 + random() * 0.16;
      hiss(out, random, { at: 0, seconds: 0.33, level: (p) => swell(p ** 0.7), hz: between(700 * pitch, 3800 * pitch), q: 2.2 });
    },
  },
  /** Agreed: two notes that belong together. */
  deal: {
    seconds: 0.9,
    peak: 0.42,
    make(out) {
      strike(out, 0, 0.8, bell(784, 0.16));
      strike(out, 0.12, 1, bell(1174.7, 0.26));
      hall(out, 0.2);
    },
  },
  /** Somebody digs in a box in the stockroom. */
  box: {
    seconds: 0.5,
    peak: 0.45,
    takes: 3,
    make(out, random) {
      const catches = rough(random, 9);
      hiss(out, random, { at: 0, seconds: 0.3, level: (p) => 0.9 * catches(p) * swell(p), hz: between(700, 1500), q: 0.8 });
      for (const at of [0.05, 0.17, 0.33]) {
        const pitch = 0.85 + random() * 0.3;
        strike(out, at, at > 0.3 ? 1 : 0.5, [[128 * pitch, 1, 0.045], [290 * pitch, 0.5, 0.025]]);
      }
    },
  },
  /** Something new is put up in the restaurant. */
  hammer: {
    seconds: 1.1,
    peak: 0.5,
    make(out, random) {
      for (const [at, level] of [[0, 0.8], [0.16, 1]] as const) {
        strike(out, at, level, [[330, 0.8, 0.03], [1890, 0.5, 0.05], [3270, 0.3, 0.035], [5100, 0.15, 0.02]]);
        hiss(out, random, { at, seconds: 0.015, level: (p) => level * fade(3)(p), hz: () => 3000 });
      }
      [1318.5, 1568, 2093].forEach((hz, i) => strike(out, 0.36 + i * 0.07, 0.35, bell(hz, 0.16)));
      hall(out, 0.2);
    },
  },
  /** A bag goes into the bin, and the lid follows. */
  trash: {
    seconds: 0.72,
    peak: 0.48,
    takes: 2,
    make(out, random) {
      const catches = rough(random, 16);
      hiss(out, random, { at: 0, seconds: 0.24, level: (p) => 0.7 * catches(p) * swell(p), hz: between(3600, 2200), q: 0.7 });
      strike(out, 0.24, 0.9, [[92, 1, 0.05], [180, 0.6, 0.03]]);
      strike(out, 0.4, 0.55, [[410, 1, 0.07], [873, 0.7, 0.06], [1510, 0.5, 0.045], [2660, 0.3, 0.03]]);
      hiss(out, random, { at: 0.4, seconds: 0.03, level: (p) => 0.6 * fade(3)(p), hz: () => 2600 });
    },
  },
  /** Rats. */
  squeak: {
    seconds: 0.46,
    peak: 0.28,
    takes: 2,
    make(out, random) {
      for (const at of [0, 0.13, 0.29]) {
        const hz = 2350 * (0.9 + random() * 0.25);
        glide(out, { at, seconds: 0.08, level: swell, hz: (p) => hz * (1 + 0.28 * Math.sin(Math.PI * p)) });
      }
    },
  },
  /** The roller door of a shop. */
  shutter: {
    seconds: 0.95,
    peak: 0.45,
    make(out, random) {
      for (let i = 0; i < 15; i++) {
        const at = 0.7 * (i / 15) ** 0.85;
        const pitch = 0.9 + random() * 0.2;
        strike(out, at, 0.35 + random() * 0.25, [[310 * pitch, 1, 0.02], [1240 * pitch, 0.6, 0.018], [2780 * pitch, 0.4, 0.012]]);
      }
      hiss(out, random, { at: 0, seconds: 0.72, level: (p) => 0.35 * swell(p), hz: between(1100, 1900), q: 0.6 });
      strike(out, 0.74, 1, [[84, 1, 0.07], [170, 0.7, 0.045], [620, 0.3, 0.03]]);
    },
  },
  /** A chef shows what they can do. */
  power: {
    seconds: 1,
    peak: 0.44,
    make(out, random) {
      hiss(out, random, { at: 0, seconds: 0.3, level: (p) => 0.5 * p ** 1.5 * Math.min(1, (1 - p) / 0.1), hz: between(900, 6000), q: 1.6 });
      glide(out, { at: 0, seconds: 0.28, level: (p) => 0.4 * swell(p), hz: between(260, 780) });
      strike(out, 0.27, 0.8, bell(1046.5, 0.2));
      strike(out, 0.27, 0.6, bell(1568, 0.16));
      hall(out, 0.3);
    },
  },
  /** An attack bounces off. */
  shield: {
    seconds: 0.95,
    peak: 0.45,
    make(out, random) {
      strike(out, 0, 1, [[523, 0.8, 0.14], [1187, 1, 0.16], [1926, 0.7, 0.11], [3110, 0.45, 0.07], [4630, 0.25, 0.04]]);
      hiss(out, random, { at: 0, seconds: 0.03, level: (p) => 1.2 * fade(3)(p), hz: () => 4200 });
      hall(out, 0.25);
    },
  },
  /** The bell on the counter: the dish can be served. */
  served: {
    seconds: 1.2,
    peak: 0.42,
    make(out) {
      strike(out, 0, 0.8, bell(1864.7, 0.24));
      strike(out, 0.15, 1, bell(1864.7, 0.32));
      hall(out, 0.2);
    },
  },
  /** A chef joins your restaurant. */
  welcome: {
    seconds: 1.3,
    peak: 0.46,
    make(out) {
      [523.3, 659.3, 784, 1046.5].forEach((hz, i) => strike(out, i * 0.085, 0.7 + i * 0.1, bell(hz, 0.16 + i * 0.05)));
      hall(out, 0.3);
    },
  },
  tick: {
    seconds: 0.12,
    peak: 0.22,
    make(out) {
      strike(out, 0, 1, [[1050, 1, 0.016], [2640, 0.35, 0.008], [480, 0.4, 0.014]]);
    },
  },
  win: {
    seconds: 2.6,
    peak: 0.55,
    make(out) {
      [523.3, 659.3, 784].forEach((hz, i) => strike(out, i * 0.13, 0.8, bell(hz, 0.35)));
      for (const hz of [523.3, 784, 1046.5, 1318.5]) strike(out, 0.42, 0.55, bell(hz, 0.7));
      hall(out, 0.4);
    },
  },
  lose: {
    seconds: 2.2,
    peak: 0.45,
    make(out) {
      [392, 349.2, 311.1].forEach((hz, i) => strike(out, i * 0.21, 0.8, bell(hz, 0.4)));
      strike(out, 0.66, 1, bell(261.6, 0.7));
      hall(out, 0.4);
    },
  },
} satisfies Record<string, Recipe>;

export type SoundName = keyof typeof RECIPES;
export const SOUND_NAMES = Object.keys(RECIPES) as SoundName[];

/** The same noise every time, so that a sound is the same for everybody. */
function noise(seed: number): Random {
  let state = seed;
  return () => {
    state = (Math.imul(state, 1_664_525) + 1_013_904_223) >>> 0;
    return state / 4_294_967_296;
  };
}

export function render(name: SoundName): Wave[] {
  const { seconds, peak, takes = 1, make }: Recipe = RECIPES[name];
  return Array.from({ length: takes }, (_, take) => {
    const out: Wave = new Float32Array(Math.round(seconds * RATE));
    const random = noise(take * 7919 + 17);
    make(out, random);
    const loudest = out.reduce((max, value) => Math.max(max, Math.abs(value)), 0);
    // What still rings near the end fades out, instead of being cut off.
    const tail = Math.round(out.length / 5);
    for (let i = 0; i < out.length; i++) {
      out[i] *= (peak / loudest) * Math.min(1, (out.length - 1 - i) / tail);
    }
    return out;
  });
}
