import { describe, expect, test } from "bun:test";
import { COLORS, getMap, isConnected, MAP_IDS, TRAINS_PER_PLAYER } from "../../src/train";
import { shortestPath } from "../../src/train/engine/graph";

describe.each([...MAP_IDS])("%s map", (mapId) => {
  const map = getMap(mapId);

  test("goes by its own id", () => {
    expect(map.id).toBe(mapId);
  });

  test("ids are unique", () => {
    for (const list of [map.cities, map.routes, map.tickets]) {
      expect(new Set(list.map((item) => item.id)).size).toBe(list.length);
    }
  });

  test("every place can be reached and has at least three ways out", () => {
    for (const city of map.cities) {
      expect(isConnected(map.routes, map.cities[0]!.id, city.id)).toBe(true);
      const neighbours = new Set(map.routesAt.get(city.id)!.flatMap((r) => [r.a, r.b]));
      expect(neighbours.size - 1).toBeGreaterThanOrEqual(3);
    }
  });

  test("colours are balanced", () => {
    const spaces = COLORS.map((color) =>
      map.routes.filter((r) => r.color === color).reduce((sum, r) => sum + r.length, 0),
    );
    expect(Math.max(...spaces) - Math.min(...spaces)).toBeLessThanOrEqual(3);
  });

  test("tickets are worth their shortest path and fit in one player's trains", () => {
    expect(map.tickets).toHaveLength(30);
    for (const ticket of map.tickets) {
      const path = shortestPath(map, ticket.a, ticket.b, (r) => r.length);
      expect(path?.cost).toBe(ticket.points);
      expect(ticket.points).toBeLessThan(TRAINS_PER_PLAYER);
    }
  });

  test("tunnels cover both halves of a double route", () => {
    const tunnels = map.routes.filter((r) => r.tunnel);
    expect(tunnels.length).toBeGreaterThanOrEqual(6);
    for (const { twin } of tunnels) expect(map.route.get(twin!)!.tunnel).toBe(true);
  });

  test("every place appears on a ticket", () => {
    const used = new Set(map.tickets.flatMap((t) => [t.a, t.b]));
    expect(map.cities.filter((c) => !used.has(c.id))).toEqual([]);
  });

  test("route lengths match the drawn distance, so train slots look even", () => {
    for (const route of map.routes) {
      const a = map.city.get(route.a)!;
      const b = map.city.get(route.b)!;
      const slot = (Math.hypot(a.x - b.x, a.y - b.y) - 34) / route.length;
      expect(slot).toBeGreaterThan(30);
      expect(slot).toBeLessThan(52);
    }
  });
});
