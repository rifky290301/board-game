import type { Rng } from "./types";

/** Repeatable generator (mulberry32) for tests and simulations only. */
export function seededRng(seed: number): Rng {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Unpredictable generator for real games, so that nobody can work out the deck. */
export const secureRng: Rng = () => crypto.getRandomValues(new Uint32Array(1))[0]! / 4294967296;
