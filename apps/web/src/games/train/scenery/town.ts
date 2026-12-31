import type { GameMap } from "@kj/game/train";
import { labelPosition, routeShapes } from "../board-geometry";
import { round, type Point } from "./shared";

/** A steady kind of random, so that the city looks the same on every device. */
function random(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

export interface Town {
  walls: [string, string, string];
  shade: string;
  roof: string;
  roofCool: string;
  windows: [string, string, string];
  trees: string;
  treesDark: string;
}

interface TownPlan {
  map: GameMap;
  /** Nothing is built outside this shape. */
  outline: Point[];
  /** Other land where houses may stand. */
  isles?: Point[][];
  /** The coast and the border. */
  edge: Point[];
  /** Rivers and roads. */
  lanes: Point[];
  /** Where larger drawings stand; houses keep this far away. */
  sights: readonly (readonly [x: number, y: number, reach: number])[];
  /** Places with tall buildings, and places with factories. */
  towers: ReadonlySet<string>;
  works: ReadonlySet<string>;
  /** How far from such a place they still stand. */
  reach: number;
  /** The share of trees, and of trees and houses together, near a place. */
  mix: (place: string, distance: number) => [trees: number, built: number];
}

/** Fills the space between the routes. Equal colours share one path, which keeps panning smooth. */
export function buildTown({ map, outline, isles = [], edge, lanes, sights, towers, works, reach, mix }: TownPlan): Town {
  const lines = routeShapes(map).map((shape) => shape.line);
  const labels = map.cities.map((city) => {
    const { x, y, textAnchor } = labelPosition(city);
    const w = city.name.length * 9.4;
    const left = textAnchor === "start" ? x : textAnchor === "end" ? x - w : x - w / 2;
    return { left, right: left + w, top: y - 15, bottom: y + 5 };
  });
  const near = (points: Point[], x: number, y: number, margin: number) =>
    points.some(([px, py]) => Math.abs(px - x) < margin && Math.abs(py - y) < margin);

  const isFree = (x: number, y: number, margin: number) =>
    lines.every(({ x1, y1, x2, y2 }) => {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const t = Math.min(1, Math.max(0, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy)));
      return Math.hypot(x - x1 - dx * t, y - y1 - dy * t) > margin + 9;
    }) &&
    map.cities.every((city) => Math.hypot(city.x - x, city.y - y) > margin + 16) &&
    labels.every((l) => x < l.left - margin || x > l.right + margin || y < l.top - margin || y > l.bottom + margin);
  const isInside = (x: number, y: number) =>
    [outline, ...isles].some((shape) => {
      let inside = false;
      shape.forEach(([ax, ay], i) => {
        const [bx, by] = shape[(i + 1) % shape.length]!;
        if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
      });
      return inside;
    });

  const out: Town = {
    walls: ["", "", ""], shade: "", roof: "", roofCool: "", windows: ["", "", ""], trees: "", treesDark: "",
  };
  const next = random(20261231);
  const taken: { x: number; y: number; w: number; h: number }[] = [];
  const box = (x: number, y: number, w: number, h: number) =>
    `M${round(x)} ${round(y)}h${round(w)}v${round(h)}h${round(-w)}z`;
  const light = (x: number, y: number, w = 1.8, h = 2.2) => {
    out.windows[Math.floor(next() * 3) as 0 | 1 | 2] += box(x, y, w, h);
  };
  /** Whether something of this size can stand with its foot at x, y. */
  const fits = (x: number, y: number, w: number, h: number) => {
    const cy = y - h / 2;
    if (!isInside(x, y) || near(edge, x, cy, 13) || near(lanes, x, cy, 8 + w / 2)) return false;
    if (sights.some(([sx, sy, room]) => Math.hypot(sx - x, sy - cy) < room + w / 2)) return false;
    if (taken.some((t) => Math.abs(t.x - x) < (t.w + w) / 2 + 2 && y - h < t.y + 1 && y > t.y - t.h - 1)) return false;
    for (const px of [x - w / 2, x, x + w / 2]) {
      for (const py of [y, cy, y - h]) if (!isFree(px, py, 2)) return false;
    }
    return true;
  };
  const place = (x: number, y: number, w: number, h: number) => {
    if (!fits(x, y, w, h)) return false;
    taken.push({ x, y, w, h });
    return true;
  };

  const spots: { x: number; y: number; at: string; away: number }[] = [];
  for (let y = 80; y < 960; y += 13) {
    for (let x = 30; x < 1170; x += 15) {
      const sx = x + next() * 9;
      const sy = y + next() * 7;
      const closest = map.cities.reduce((a, b) =>
        Math.hypot(a.x - sx, a.y - sy) < Math.hypot(b.x - sx, b.y - sy) ? a : b,
      );
      spots.push({ x: sx, y: sy, at: closest.id, away: Math.hypot(closest.x - sx, closest.y - sy) });
    }
  }

  // The tall buildings choose first, since they need the most room.
  for (const { x, y, at, away } of spots) {
    if (!towers.has(at) || away > reach || next() > 0.6) continue;
    const w = 9 + Math.floor(next() * 3) * 2;
    const h = 18 + next() * 20;
    if (!place(x, y, w, h)) continue;
    const kind = Math.floor(next() * 3) as 0 | 1 | 2;
    out.walls[kind] += box(x - w / 2, y - h, w, h);
    out.shade += box(x + w / 2 - w * 0.3, y - h, w * 0.3, h);
    if (next() > 0.5) out.roofCool += box(x - w / 2 + 2, y - h - 2.5, w - 4, 2.5);
    for (let wy = y - h + 3.5; wy < y - 3; wy += 4.6) {
      for (let wx = x - w / 2 + 1.8; wx < x + w / 2 - 2.5; wx += 3.4) if (next() > 0.25) light(wx, wy);
    }
  }
  for (const { x, y, at, away } of spots) {
    if (!works.has(at) || away > reach || next() > 0.4) continue;
    if (!place(x, y, 24, 17)) continue;
    out.walls[1] += box(x - 12, y - 8, 24, 8);
    for (const n of [-12, -4, 4]) out.roofCool += `M${round(x + n)} ${round(y - 8)}v-5l8 5z`;
    out.walls[2] += box(x + 7, y - 17, 3, 9);
    for (const n of [-9, -3, 3]) light(x + n, y - 5, 3, 2.4);
  }
  for (const { x, y, at, away } of spots) {
    const chance = next();
    const [trees, built] = mix(at, away);
    if (chance < trees) {
      const r = 3.6 + next() * 2.2;
      if (!place(x, y, r * 2, r * 2)) continue;
      const circle = `M${round(x - r)} ${round(y - r)}a${round(r)} ${round(r)} 0 1 0 ${round(r * 2)} 0a${round(r)} ${round(r)} 0 1 0 ${round(-r * 2)} 0z`;
      if (next() > 0.5) out.trees += circle;
      else out.treesDark += circle;
    } else if (chance < built) {
      if (!place(x, y, 13, 12)) continue;
      out.walls[next() > 0.5 ? 0 : 1] += box(x - 5, y - 6.5, 10, 6.5);
      const roof = `M${round(x - 6.5)} ${round(y - 6)}l3 -5h7l3 5z`;
      if (next() > 0.3) out.roof += roof;
      else out.roofCool += roof;
      if (next() > 0.3) light(x - 3, y - 4.4, 2.2, 2.4);
      if (next() > 0.5) light(x + 1, y - 4.4, 2.2, 2.4);
    }
  }
  return out;
}
