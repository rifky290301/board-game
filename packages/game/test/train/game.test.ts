import { describe, expect, test } from "bun:test";
import {
  applyAction,
  borrowRoutes,
  chooseBotAction,
  createGame,
  emptyHand,
  getMap,
  handSize,
  isRouteOpen,
  mustAct,
  paymentOptions,
  RuleError,
  viewFor,
  type Action,
  type Card,
  type GameState,
  type Hand,
  type Payment,
  type RuleErrorCode,
  tunnelOptions,
} from "../../src/train";
import type { BotLevel } from "../../src/core/game";
import { longestPath } from "../../src/train/engine/graph";
import { scoreGame } from "../../src/train/engine/scoring";
import { seededRng } from "../../src/core/rng";

const map = getMap("jakarta");
const rng = seededRng(1);

function startedGame(playerCount = 2): GameState {
  let state = createGame({ mapId: "jakarta", playerCount, rng });
  for (let i = 0; i < playerCount; i++) {
    const { ticketIds } = state.players[i]!.offer!;
    state = applyAction(state, i, { type: "keepTickets", ticketIds }, rng);
  }
  state.current = 0;
  state.market = ["red", "orange", "yellow", "green", "blue"];
  return state;
}

function expectError(code: RuleErrorCode, run: () => unknown) {
  try {
    run();
  } catch (error) {
    expect(error).toBeInstanceOf(RuleError);
    expect((error as RuleError).code).toBe(code);
    return;
  }
  throw new Error(`Expected ${code}`);
}

const act = (state: GameState, player: number, action: Action) =>
  applyAction(state, player, action, rng);

function allCards(state: GameState): Card[] {
  const inHands = state.players.flatMap((p) =>
    Object.entries(p.hand).flatMap(([card, n]) => Array<Card>(n).fill(card as Card)),
  );
  return [...state.deck, ...state.discard, ...inHands, ...state.market.filter((c) => c !== null)];
}

describe("setup", () => {
  test("deals 4 cards, 3 tickets and 45 trains, and waits for everyone's tickets", () => {
    let state = createGame({ mapId: "jakarta", playerCount: 3, rng });
    for (const player of state.players) {
      expect(handSize(player.hand)).toBe(4);
      expect(player.trains).toBe(45);
      expect(player.offer?.ticketIds).toHaveLength(3);
    }
    expectError("chooseTicketsFirst", () => act(state, state.current, { type: "drawDeck" }));
    const first = state.players[0]!.offer!.ticketIds;
    expectError("invalidTickets", () =>
      act(state, 0, { type: "keepTickets", ticketIds: first.slice(0, 1) }),
    );
    state = act(state, 0, { type: "keepTickets", ticketIds: first.slice(0, 2) });
    expect(state.phase).toBe("setup");
    expect(state.ticketDeck.at(-1)).toBe(first[2]!);
    expectError("noTicketOffer", () => act(state, 0, { type: "keepTickets", ticketIds: first }));
  });
});

describe("drawing cards", () => {
  test("a turn is two cards", () => {
    let state = act(startedGame(), 0, { type: "drawMarket", index: 0 });
    expect(state.players[0]!.hand.red).toBeGreaterThanOrEqual(1);
    expect(state.current).toBe(0);
    expectError("finishDrawing", () => act(state, 0, { type: "drawTickets" }));
    state = act(state, 0, { type: "drawDeck" });
    expect(state.current).toBe(1);
  });

  test("a face-up locomotive takes the whole turn and cannot be the second card", () => {
    const state = startedGame();
    state.market[2] = "loco";
    expect(act(state, 0, { type: "drawMarket", index: 2 }).current).toBe(1);
    state.deck.push("red", "red");
    const second = act(state, 0, { type: "drawMarket", index: 0 });
    expectError("locoAsSecondCard", () => act(second, 0, { type: "drawMarket", index: 2 }));
  });

  test("three face-up locomotives replace the market", () => {
    const state = startedGame();
    state.market = ["loco", "loco", "red", "green", "blue"];
    state.deck.push("loco");
    const next = act(state, 0, { type: "drawMarket", index: 2 });
    expect(next.log.some((e) => e.type === "marketReset")).toBe(true);
    expect(next.market.filter((c) => c === "loco").length).toBeLessThanOrEqual(2);
    expect(allCards(next)).toHaveLength(111); // 110 plus the one pushed above
  });

  test("an empty deck is rebuilt from the discard pile", () => {
    const state = startedGame();
    state.discard.push(...state.deck);
    state.deck = [];
    expect(act(state, 0, { type: "drawDeck" }).deck.length).toBeGreaterThan(0);
  });

  test("the turn ends after one card when no second card is left", () => {
    const state = startedGame();
    state.deck = [];
    state.discard = [];
    state.market = ["red", "loco", null, null, null];
    expect(act(state, 0, { type: "drawMarket", index: 0 }).current).toBe(1);
  });

  test("passing is only possible without any other move", () => {
    const state = startedGame();
    expectError("mustAct", () => act(state, 0, { type: "pass" }));
    Object.assign(state, { deck: [], discard: [], ticketDeck: [], market: [null, null, null, null, null] });
    state.players[0]!.hand = emptyHand();
    expect(act(state, 0, { type: "pass" }).current).toBe(1);
  });
});

describe("claiming routes", () => {
  const single = map.routes.find((r) => !r.twin && r.color !== "any" && r.length === 3)!;
  const double = map.routes.find((r) => r.twin)!;

  test("uses cards and trains, and scores at once", () => {
    const state = startedGame();
    const color = single.color as Exclude<Card, "loco">;
    state.players[0]!.hand = { ...emptyHand(), [color]: 2, loco: 1 };
    const claim = (payment: { color: typeof color | null; locos: number }): Action => ({
      type: "claimRoute",
      routeId: single.id,
      payment,
    });
    expectError("invalidPayment", () => act(state, 0, claim({ color, locos: 0 })));
    const next = act(state, 0, claim({ color, locos: 1 }));
    expect(next.players[0]).toMatchObject({ trains: 42, routePoints: 4, hand: emptyHand() });
    expect(next.discard).toHaveLength(state.discard.length + 3);
    expect(next.owners[single.id]).toBe(0);
    next.players[1]!.hand = { ...emptyHand(), [color]: 3 };
    expectError("routeTaken", () => act(next, 1, claim({ color, locos: 0 })));
  });

  test("payments: coloured routes need their colour, grey ones take any single colour", () => {
    const hand = { ...emptyHand(), red: 2, blue: 1, loco: 1 };
    expect(paymentOptions(hand, { length: 2, color: "red" })).toEqual([
      { color: "red", locos: 0 },
      { color: "red", locos: 1 },
    ]);
    expect(paymentOptions(hand, { length: 2, color: "any" })).toEqual([
      { color: "red", locos: 0 },
      { color: "red", locos: 1 },
      { color: "blue", locos: 1 },
    ]);
    expect(paymentOptions({ ...emptyHand(), loco: 2 }, { length: 2, color: "green" })).toEqual([
      { color: null, locos: 2 },
    ]);
  });

  test("double routes: one lane with 2-3 players, two owners with 4-5", () => {
    const twin = map.route.get(double.twin!)!;
    const owners = { [double.id]: 0 };
    expect(isRouteOpen(map, owners, 3, 1, twin)).toBe(false);
    expect(isRouteOpen(map, owners, 4, 1, twin)).toBe(true);
    expect(isRouteOpen(map, owners, 4, 0, twin)).toBe(false);
  });
});

describe("tunnels", () => {
  const route = map.route.get("kotatua-monas-1")!; // black, 2 long
  const claim = (payment: Payment, routeId = route.id): Action => ({
    type: "claimRoute",
    routeId,
    payment,
  });
  const twoBlack = claim({ color: "black", locos: 0 });

  /** `top` are the cards that a tunnel will turn over. */
  function dig(hand: Partial<Hand>, top: Card[], tunnels = true): GameState {
    const state = startedGame();
    state.tunnels = tunnels;
    state.players[0]!.hand = { ...emptyHand(), ...hand };
    state.deck.push(...top.toReversed());
    return state;
  }

  test("are ordinary routes unless the rule is switched on", () => {
    expect(createGame({ mapId: "jakarta", playerCount: 2, rng }).tunnels).toBe(false);
    const state = act(dig({ black: 2 }, ["black", "black", "black"], false), 0, twoBlack);
    expect(state.owners[route.id]).toBe(0);
    expect(state.log.some((e) => e.type === "tunnel")).toBe(false);
  });

  test("cost nothing extra when no revealed card matches", () => {
    const before = dig({ black: 2 }, ["red", "blue", "white"]);
    const state = act(before, 0, twoBlack);
    expect(state.owners[route.id]).toBe(0);
    expect(state.current).toBe(1);
    expect(state.log.find((e) => e.type === "tunnel")).toMatchObject({
      color: "black",
      revealed: ["red", "blue", "white"],
      extra: 0,
    });
    expect(state.discard).toHaveLength(before.discard.length + 5);
    expect(allCards(state)).toHaveLength(allCards(before).length);
  });

  test("ask for one more card per match, locomotives included", () => {
    const before = dig({ black: 3, loco: 1 }, ["black", "red", "loco"]);
    const asked = act(before, 0, twoBlack);
    expect(asked.attempt).toMatchObject({ routeId: route.id, extra: 2 });
    expect(asked.current).toBe(0);
    expect(asked.owners[route.id]).toBeUndefined();
    expect(viewFor(asked, 1).attempt).toEqual(asked.attempt);

    expectError("decideTunnel", () => act(asked, 0, { type: "drawDeck" }));
    expectError("decideTunnel", () => act(asked, 0, twoBlack));
    expectError("notYourTurn", () => act(asked, 1, { type: "leaveTunnel" }));
    expectError("invalidPayment", () =>
      act(asked, 0, { type: "payTunnel", payment: { color: "black", locos: 0 } }),
    );

    const paid = act(asked, 0, { type: "payTunnel", payment: { color: "black", locos: 1 } });
    expect(paid.owners[route.id]).toBe(0);
    expect(paid.players[0]).toMatchObject({ trains: 43, routePoints: 2, hand: emptyHand() });
    expect(paid).toMatchObject({ attempt: null, current: 1 });
    expect(allCards(paid)).toHaveLength(allCards(before).length);
  });

  test("give the cards back but end the turn when the player walks away", () => {
    const before = dig({ black: 3 }, ["black", "red", "red"]);
    const left = act(act(before, 0, twoBlack), 0, { type: "leaveTunnel" });
    expect(left.players[0]).toMatchObject({ trains: 45, routePoints: 0 });
    expect(left.players[0]!.hand).toEqual(before.players[0]!.hand);
    expect(left).toMatchObject({ attempt: null, current: 1 });
    expect(left.owners[route.id]).toBeUndefined();
    expectError("noTunnel", () => act(startedGame(), 0, { type: "leaveTunnel" }));
  });

  test("fail at once when the surcharge cannot be paid", () => {
    const before = dig({ black: 2, red: 5 }, ["loco", "red", "red"]);
    const failed = act(before, 0, twoBlack);
    expect(failed.log.at(-1)).toMatchObject({ type: "tunnelFailed", player: 0 });
    expect(failed.players[0]!.hand).toEqual(before.players[0]!.hand);
    expect(failed).toMatchObject({ attempt: null, current: 1 });
  });

  test("paid with locomotives only match other locomotives", () => {
    const all: Payment = { color: null, locos: 2 };
    expect(act(dig({ loco: 2 }, ["black", "black", "red"]), 0, claim(all)).owners[route.id]).toBe(0);
    const asked = act(dig({ loco: 3, black: 4 }, ["loco", "black", "red"]), 0, claim(all));
    expect(asked.attempt?.extra).toBe(1);
    expect(tunnelOptions(asked.players[0]!.hand, route, asked.attempt!)).toEqual([
      { color: null, locos: 1 },
    ]);
  });

  test("grey tunnels match the colour that was offered", () => {
    const grey = map.route.get("hi-senayan-1")!;
    const state = act(
      dig({ green: 4 }, ["green", "red", "blue"]),
      0,
      claim({ color: "green", locos: 0 }, grey.id),
    );
    expect(state.attempt).toMatchObject({ extra: 1 });
  });

  test("turn over what is left when the deck runs out", () => {
    const state = dig({ black: 2 }, []);
    Object.assign(state, { deck: ["red"], discard: [] });
    const claimed = act(state, 0, twoBlack);
    expect(claimed.log.find((e) => e.type === "tunnel")).toMatchObject({ revealed: ["red"] });
    Object.assign(state, { deck: [] });
    const quiet = act(state, 0, twoBlack);
    expect(quiet.owners[route.id]).toBe(0);
    expect(quiet.log.some((e) => e.type === "tunnel")).toBe(false);
  });
});

describe("stations", () => {
  const build = (cityId: string, payment: Payment = { color: "red", locos: 0 }): Action => ({
    type: "buildStation",
    cityId,
    payment,
  });
  function withStations(hand: Partial<Hand>): GameState {
    let state = createGame({ mapId: "jakarta", playerCount: 2, stations: true, rng });
    for (const i of [0, 1]) {
      const { ticketIds } = state.players[i]!.offer!;
      state = act(state, i, { type: "keepTickets", ticketIds });
    }
    state.current = 0;
    state.players[0]!.hand = { ...emptyHand(), ...hand };
    return state;
  }

  test("do not exist unless the rule is switched on", () => {
    const state = startedGame();
    expect(state.stations).toBe(false);
    state.players[0]!.hand.red = 1;
    expectError("noStations", () => act(state, 0, build("monas")));
    expect(scoreGame(map, state).every((r) => r.stationPoints === 0)).toBe(true);
  });

  test("take a turn and cost one card more each time, of a single colour", () => {
    let state = withStations({ red: 5, blue: 1, loco: 1 });
    const cards = allCards(state).length;
    state = act(state, 0, build("monas"));
    expect(state.stationOwners).toEqual({ monas: 0 });
    expect(state.players[0]).toMatchObject({ stationsLeft: 2, trains: 45, routePoints: 0 });
    expect(state.current).toBe(1);
    state.current = 0;
    expectError("invalidPayment", () => act(state, 0, build("hi", { color: "blue", locos: 0 })));
    state = act(state, 0, build("hi", { color: "blue", locos: 1 }));
    state.current = 0;
    state = act(state, 0, build("ancol"));
    expect(state.players[0]).toMatchObject({ stationsLeft: 0, hand: { red: 1, blue: 0, loco: 0 } });
    expect(allCards(state)).toHaveLength(cards);
    state.current = 0;
    expectError("noStations", () => act(state, 0, build("pik")));
  });

  test("need a free place that exists, and a whole turn", () => {
    const state = withStations({ red: 4 });
    state.stationOwners = { monas: 1 };
    expectError("stationTaken", () => act(state, 0, build("monas")));
    expectError("stationTaken", () => act(state, 0, build("bandung")));
    expectError("stationTaken", () => act(state, 0, build("constructor")));
    const drawing = act(state, 0, { type: "drawDeck" });
    expectError("finishDrawing", () => act(drawing, 0, build("hi")));
  });

  test("borrow one rival route to complete a ticket, without points for the route", () => {
    const state = withStations({});
    state.owners = { "kotatua-monas-1": 0, "monas-hi-1": 1, "hi-senayan-1": 0 };
    state.players[0]!.tickets = ["kotatua-senayan"];
    state.players[1]!.tickets = [];
    expect(scoreGame(map, state).find((r) => r.player === 0)).toMatchObject({
      ticketPoints: -6,
      stationPoints: 12,
      borrowed: [],
    });
    state.stationOwners = { hi: 0 };
    state.players[0]!.stationsLeft = 2;
    expect(scoreGame(map, state).find((r) => r.player === 0)).toMatchObject({
      ticketPoints: 6,
      stationPoints: 8,
      borrowed: [{ cityId: "hi", routeId: "monas-hi-1" }],
      longestPath: 3,
      longestPathBonus: 10,
    });
  });

  test("one station serves one route, two stations serve two", () => {
    const state = withStations({});
    // The rival owns the whole way from Kota Tua to Senayan.
    state.owners = { "kotatua-monas-1": 1, "monas-hi-1": 1, "hi-senayan-1": 1 };
    const borrow = (stationOwners: Record<string, number>, tickets = ["kotatua-senayan"]) =>
      borrowRoutes(map, { ...state, stationOwners }, 0, tickets).map((loan) => loan.route.id);
    expect(borrow({ monas: 0 })).toEqual([]);
    expect(borrow({ monas: 0, hi: 0 })).toEqual([]);
    expect(borrow({ kotatua: 0, monas: 0, hi: 0 }).sort()).toEqual(Object.keys(state.owners).sort());
    // Another player's station is of no use.
    expect(borrow({ kotatua: 0, monas: 1, hi: 0 })).toEqual([]);
    state.owners["kotatua-monas-1"] = 0;
    expect(borrow({ monas: 0, hi: 0 }).sort()).toEqual(["hi-senayan-1", "monas-hi-1"]);
  });

  test("choose the route that is worth the most", () => {
    const state = withStations({});
    state.owners = {
      "senayan-ragunan": 1, // no such route, must be ignored
      "blokm-kemang": 1,
      "kemang-ragunan": 0,
      "senayan-blokm-1": 0,
      "blokm-lebakbulus": 1,
      "pondokindah-lebakbulus-1": 0,
      "pondokindah-bintaro": 0,
      "tanahabang-senayan": 0,
    };
    // From Blok M: Kemang completes Senayan - Ragunan (6), Lebak Bulus completes Tanah Abang - Bintaro (9).
    const [loan] = borrowRoutes(map, { ...state, stationOwners: { blokm: 0 } }, 0, [
      "senayan-ragunan",
      "tanahabang-bintaro",
    ]);
    expect(loan?.route.id).toBe("blokm-lebakbulus");
  });
});

describe("the end", () => {
  test("everyone, including the player who triggered it, gets one more turn", () => {
    let state = startedGame(3);
    state.players[0]!.trains = 2;
    const turn = () => {
      const player = state.current;
      state.market = ["red", "red", "red", "red", "red"];
      state = act(state, player, { type: "drawMarket", index: 0 });
      state = act(state, player, { type: "drawMarket", index: 1 });
    };
    turn();
    expect(state.finalTurns).toBe(3);
    turn();
    turn();
    expect(state.phase).toBe("playing");
    expect(state.current).toBe(0);
    turn();
    expect(state.phase).toBe("finished");
    expect(state.results).toHaveLength(3);
    expectError("gameFinished", () => act(state, 1, { type: "drawDeck" }));
  });

  test("tickets add or subtract points and ties for the longest path share the bonus", () => {
    const state = startedGame();
    const route = map.route.get("kebonjeruk-tanahabang")!;
    const other = map.routes.find((r) => r.length === route.length && r.id !== route.id)!;
    state.owners = { [route.id]: 0, [other.id]: 1 };
    state.players[0]!.tickets = ["kotatua-senayan"];
    state.players[1]!.tickets = [];
    const [first, second] = scoreGame(map, state);
    expect(first).toMatchObject({ player: 1, longestPathBonus: 10, total: 10 });
    expect(second).toMatchObject({ player: 0, longestPathBonus: 10, ticketPoints: -6, total: 4 });
  });

  test("the longest path may revisit a place but not a route", () => {
    const r = (a: string, b: string, length: number) =>
      ({ id: a + b, a, b, length, color: "any", twin: null, lane: 0, tunnel: false }) as const;
    const loop = [r("a", "b", 2), r("b", "c", 3), r("c", "a", 4)];
    expect(longestPath(loop)).toBe(9);
    expect(longestPath([...loop, r("a", "d", 5)])).toBe(14);
    expect(longestPath([r("x", "a", 1), r("x", "b", 2), r("x", "c", 3)])).toBe(5);
    expect(longestPath([])).toBe(0);
  });
});

describe("secrecy", () => {
  test("a view never contains other hands, tickets or the order of the decks", () => {
    const state = startedGame(3);
    const view = viewFor(state, 0);
    expect(view.you.tickets).toEqual(state.players[0]!.tickets);
    const json = JSON.stringify(view);
    for (const other of [1, 2]) {
      for (const ticket of state.players[other]!.tickets) expect(json).not.toContain(`"${ticket}"`);
    }
    for (const player of view.players) {
      expect(Object.keys(player).sort()).toEqual(
        [
          "choosingTickets",
          "handCount",
          "routePoints",
          "stationsLeft",
          "ticketCount",
          "trains",
        ].sort(),
      );
    }
    expect(Object.keys(view)).not.toContain("deck");
    expect(Object.keys(view)).not.toContain("ticketDeck");
  });
});

describe("full bot games", () => {
  const lineups: BotLevel[][] = [
    ["easy", "easy"],
    ["hard", "medium", "easy"],
    ["medium", "easy", "hard", "hard"],
    ["hard", "easy", "medium", "hard", "easy"],
  ];
  test.each(lineups.map((levels) => [levels.join(" "), levels] as const))("%s", (_, levels) => {
    for (let game = 0; game < 12; game++) {
      const rules = { tunnels: game % 2 === 1, stations: game % 4 >= 2 };
      let state = createGame({ mapId: "jakarta", playerCount: levels.length, ...rules, rng });
      while (state.phase !== "finished") {
        const player = levels.findIndex((_, i) => mustAct(state, i));
        state = act(state, player, chooseBotAction(viewFor(state, player), levels[player]!, rng));
        expect(state.turn).toBeLessThan(800);
      }
      // Nothing is lost or duplicated over a whole game.
      expect(allCards(state)).toHaveLength(110);
      const tickets = [...state.ticketDeck, ...state.players.flatMap((p) => p.tickets)];
      expect(new Set(tickets).size).toBe(30);
      expect(tickets).toHaveLength(30);
      state.players.forEach((player, i) => {
        const used = map.routes
          .filter((r) => state.owners[r.id] === i)
          .reduce((sum, r) => sum + r.length, 0);
        expect(player.trains + used).toBe(45);
        const built = Object.values(state.stationOwners).filter((owner) => owner === i).length;
        expect(player.stationsLeft + built).toBe(rules.stations ? 3 : 0);
      });
    }
  }, 30_000);
});
