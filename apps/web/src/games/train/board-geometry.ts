import type { City, GameMap, Route } from "@kj/game/train";

export const SLOT_HEIGHT = 14;
const SLOT_GAP = 4;
/** Space kept free around a station at both ends of a route. */
const STATION_CLEARANCE = 17;
const LANE_OFFSET = 8.5;

export interface RouteShape {
  route: Route;
  /** The full line, used as the touch target. */
  line: { x1: number; y1: number; x2: number; y2: number };
  angle: number;
  slotWidth: number;
  slots: { x: number; y: number }[];
}

/** Engines disagree on the last digits of roots and angles, which would break hydration. */
const round = (value: number) => Math.round(value * 100) / 100;

export function routeShapes(map: GameMap): RouteShape[] {
  return map.routes.map((route) => {
    const a = map.city.get(route.a)!;
    const b = map.city.get(route.b)!;
    const distance = Math.hypot(b.x - a.x, b.y - a.y);
    const ux = (b.x - a.x) / distance;
    const uy = (b.y - a.y) / distance;
    const shift = route.lane * LANE_OFFSET;
    const at = (d: number) => ({
      x: round(a.x + ux * d - uy * shift),
      y: round(a.y + uy * d + ux * shift),
    });

    const step = (distance - STATION_CLEARANCE * 2) / route.length;
    const start = at(STATION_CLEARANCE);
    const end = at(distance - STATION_CLEARANCE);
    // Keep symbols and trains upright, whichever way the route was written.
    const angle = (Math.atan2(uy, ux) * 180) / Math.PI;
    return {
      route,
      line: { x1: start.x, y1: start.y, x2: end.x, y2: end.y },
      angle: round(angle > 90 ? angle - 180 : angle <= -90 ? angle + 180 : angle),
      slotWidth: round(step - SLOT_GAP),
      slots: Array.from({ length: route.length }, (_, i) =>
        at(STATION_CLEARANCE + step * (i + 0.5)),
      ),
    };
  });
}

export function labelPosition(
  city: City,
  /** Extra distance, for places that are drawn larger. */
  gap = 0,
): {
  x: number;
  y: number;
  textAnchor: "start" | "middle" | "end";
} {
  const side = city.label;
  const reach = (side.length > 1 ? 12 : 18) + gap;
  const east = side.includes("e");
  const west = side.includes("w");
  const dy = side.startsWith("n") ? -reach + 1 : side.startsWith("s") ? reach + 12 : 6;
  return {
    x: city.x + (east ? reach : west ? -reach : 0),
    y: city.y + dy,
    textAnchor: east ? "start" : west ? "end" : "middle",
  };
}
