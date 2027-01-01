import type { Rng } from "../core/rng";
import { RESOURCES, type Goods, type Piece, type Resource } from "./types";

export const COSTS: Record<Piece, Goods> = {
  /** Buffaloes drag the logs into place. */
  road: goods({ teak: 1, buffalo: 1 }),
  village: goods({ teak: 1, brick: 2, rice: 1 }),
  town: goods({ brick: 1, rice: 2, iron: 2 }),
};

export function goods(some: Partial<Goods> = {}): Goods {
  return { teak: 0, brick: 0, rice: 0, buffalo: 0, iron: 0, ...some };
}

export function total(amounts: Goods): number {
  return RESOURCES.reduce((sum, resource) => sum + amounts[resource], 0);
}

export function covers(hand: Goods, price: Goods): boolean {
  return RESOURCES.every((resource) => hand[resource] >= price[resource]);
}

export function plus(a: Goods, b: Goods): Goods {
  return combine((resource) => a[resource] + b[resource]);
}

export function minus(a: Goods, b: Goods): Goods {
  return combine((resource) => a[resource] - b[resource]);
}

/** What is missing from `hand` to pay `price`. */
export function missing(hand: Goods, price: Goods): Goods {
  return combine((resource) => Math.max(0, price[resource] - hand[resource]));
}

function combine(amount: (resource: Resource) => number): Goods {
  const result = goods();
  for (const resource of RESOURCES) result[resource] = amount(resource);
  return result;
}

/** One of the goods, where each single one is equally likely. */
export function pickOne(hand: Goods, rng: Rng): Resource {
  let left = Math.floor(rng() * total(hand));
  return RESOURCES.find((resource) => (left -= hand[resource]) < 0)!;
}
