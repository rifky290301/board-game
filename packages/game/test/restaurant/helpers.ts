import { expect } from "bun:test";
import { seededRng } from "../../src/core/rng";
import {
  MARKETS,
  RuleError,
  type Action,
  type ActionCard,
  type Answer,
  type Bundle,
  type Chef,
  type Dish,
  type GameState,
  type Ingredient,
  type Market,
  type Place,
  type PlayerState,
  type RuleErrorCode,
} from "../../src/restaurant";
import { applyAction, createGame } from "../../src/restaurant/engine/game";

export const rng = seededRng(1);

export const act = (state: GameState, player: number, action: Action) =>
  applyAction(state, player, action, rng);

/** Answers whatever this player has to decide first. */
export const answer = (state: GameState, player: number, reply: Answer) =>
  act(state, player, { type: "choose", id: state.players[player]!.choices[0]?.id ?? 0, answer: reply });

/** The chefs that this player can still choose from. */
export function optionsOf(state: GameState, player: number): Chef[] {
  const [choice] = state.players[player]!.choices;
  return choice?.type === "chef" ? choice.options : [];
}

export function expectError(code: RuleErrorCode, run: () => unknown) {
  try {
    run();
  } catch (error) {
    expect(error).toBeInstanceOf(RuleError);
    expect((error as RuleError).code).toBe(code);
    return;
  }
  throw new Error(`Expected ${code}`);
}

/** Chefs whose powers do nothing on their own, so that tests only see what they ask for. */
const QUIET: Chef[] = ["blackMarket", "giveGarbage", "requisition", "shelfAnywhere", "swap", "evict"];

/** A game in the planning phase, where nobody has anything that could get in the way of a test. */
export function newGame(playerCount = 2, ...changes: Partial<PlayerState>[]): GameState {
  let state = createGame({ playerCount, rng });
  for (let i = 0; i < playerCount; i++) state = answer(state, i, { type: "chef", chef: optionsOf(state, i)[0]! });
  state.players.forEach((player, i) => {
    const plain = { chef: QUIET[i], cuisine: "papua", cards: [], pantry: [], money: 1000 };
    Object.assign(player, structuredClone({ ...plain, ...changes[i] }));
  });
  return state;
}

/** Sends everyone somewhere, and uses no powers on the way. */
export function visit(state: GameState, ...places: (Place | [Market, number])[]): GameState {
  places.forEach((plan, player) => {
    const [place, want] = Array.isArray(plan) ? plan : [plan, null];
    state = act(state, player, { type: "go", place, want });
  });
  while (state.phase === "powers" && state.players.every(({ choices }) => choices.length === 0)) {
    const waiting = state.players.findIndex(({ today }) => !today.ready && today.place);
    state = act(state, waiting, { type: "done" });
  }
  return state;
}

/** Ends the current phase for everyone who has not done so. */
export function allDone(state: GameState): GameState {
  const { turn } = state;
  for (let i = 0; i < state.players.length && state.turn === turn; i++) {
    if (!state.players[i]!.today.ready) state = act(state, i, { type: "done" });
  }
  return state;
}

/** A game in the cooking phase, in which the first player has these things. */
export function kitchen(changes: Partial<PlayerState>, other: Partial<PlayerState> = {}): GameState {
  const state = visit(newGame(2, changes, other), "supplier", "supplier");
  return allDone(state);
}

export function dish(changes: Partial<Dish> & Pick<Dish, "kind" | "use">): Action {
  return { type: "cook", dish: { boost: false, card: null, keep: null, spoil: null, ...changes } };
}

export function bundle(changes: Partial<Bundle> = {}): Bundle {
  return { money: 0, garbage: 0, ingredients: [], recipes: [], upgrades: [], cards: [], ...changes };
}

/** Everything that exists, wherever it is, in alphabetical order. */
export function inventory(state: GameState) {
  const { players, markets, recipes, cards } = state;
  const choices = players.flatMap((p) => p.choices);
  const ingredients: Ingredient[] = [
    ...players.flatMap((p) => p.pantry),
    ...MARKETS.flatMap((market) => {
      const { display, draw, discard } = markets[market];
      return [...display.filter((item) => item !== null), ...draw, ...discard];
    }),
  ];
  const recipeIds = [
    ...players.flatMap((p) => Object.values(p.recipes).filter((id) => id !== null)),
    ...Object.values(recipes).flatMap((deck) => [...deck.draw, ...deck.discard]),
    ...choices.flatMap((choice) => (choice.type === "recipe" ? choice.options : [])),
  ];
  const actionCards: ActionCard[] = [
    ...players.flatMap((p) => p.cards),
    ...cards.draw,
    ...cards.discard,
    ...choices.flatMap((choice) => (choice.type === "cards" ? choice.options : [])),
  ];
  return { ingredients: ingredients.sort(), recipeIds: recipeIds.sort(), actionCards: actionCards.sort() };
}
