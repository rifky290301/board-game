import { seededRng } from "../../src/core/rng";
import { createGame } from "../../src/island/game";
import { goods } from "../../src/island/goods";
import { MAPS } from "../../src/island/map";
import type { GameState, Goods } from "../../src/island/types";

/** The places on the map that these tests play on. */
export const { tiles: TILES, spots: SPOTS, paths: PATHS } = MAPS.crescent;

/** Player 0 is about to trade, and nobody has built anything yet. */
export function tradingGame(hands: Partial<Goods>[] = [{}, {}, {}]): GameState {
  const state = createGame("crescent", hands.length, seededRng(1));
  return { ...state, phase: "trade", current: 0, first: 0, turn: 2 * hands.length + 1, hands: hands.map(goods) };
}

export function village(state: GameState, player: number, spot: number, town = false) {
  state.buildings[spot] = { player, town };
}

/** Rolls these numbers on the dice. */
export function dice(a: number, b: number) {
  const rolls = [a, b].map((value) => (value - 0.5) / 6);
  return () => rolls.shift() ?? 0;
}

/** An inland spot, where three tiles meet. */
export const INLAND = SPOTS.find(({ tiles }) => tiles.length === 3)!;
