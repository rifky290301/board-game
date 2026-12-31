/** Jakarta as a picture, by day and by night. One drawing with two sets of colours. */

import { getMap } from "@kj/game";
import { memo, type ReactNode } from "react";
import { labelPosition, routeShapes } from "@/lib/board-geometry";

type Point = [x: number, y: number];

interface Colors {
  sea: string;
  shallow: string;
  wave: string;
  sand: string;
  land: string;
  field: string;
  city: string;
  street: string;
  road: string;
  roadEdge: string;
  park: string;
  path: string;
  river: string;
  walls: [string, string, string];
  shade: string;
  roof: string;
  roofCool: string;
  window: string;
  tree: string;
  treeDark: string;
  white: string;
  metal: string;
  gold: string;
  boxes: [string, string, string];
  seaText: string;
  landText: string;
}

/** Paler than any route, so that the routes stay on top. */
const DAY: Colors = {
  sea: "#a6d7ea",
  shallow: "#c2e6ee",
  wave: "#ffffff",
  sand: "#f1e4bf",
  land: "#d9e6c8",
  field: "#cbdcb4",
  city: "#f5f0e2",
  street: "#ebe4d1",
  road: "#ffffff",
  roadEdge: "#ddd4bd",
  park: "#cee5bd",
  path: "#eef3dc",
  river: "#a3d3ea",
  walls: ["#fffaf0", "#e7dfcf", "#d9e1e6"],
  shade: "#8d8571",
  roof: "#dfae97",
  roofCool: "#afc1ce",
  window: "#a9bccb",
  tree: "#a9cf9d",
  treeDark: "#8dbb87",
  white: "#ffffff",
  metal: "#8fa3b5",
  gold: "#efb73e",
  boxes: ["#dfa08c", "#9dbbd3", "#e8cf8f"],
  seaText: "#2f7698",
  landText: "#6f8560",
};

const NIGHT: Colors = {
  sea: "#0b1833",
  shallow: "#102446",
  wave: "#3d5f94",
  sand: "#2b3654",
  land: "#111b2f",
  field: "#16223a",
  city: "#1b2742",
  street: "#22304f",
  road: "#34436a",
  roadEdge: "#141e36",
  park: "#18372f",
  path: "#24493f",
  river: "#143864",
  walls: ["#3a4a72", "#2f3e63", "#43547d"],
  shade: "#0a1226",
  roof: "#54597c",
  roofCool: "#26345a",
  window: "#ffd978",
  tree: "#255045",
  treeDark: "#1c4039",
  white: "#c9d5ea",
  metal: "#5d709a",
  gold: "#ffcf5c",
  boxes: ["#8a5560", "#456a96", "#94824f"],
  seaText: "#7fa6d6",
  landText: "#7285a6",
};

const round = (value: number) => Math.round(value * 10) / 10;

/** A smooth line through the points, with samples to keep other things away from it. */
function curve(points: Point[], closed = false): { d: string; samples: Point[] } {
  const n = points.length;
  const at = (i: number) =>
    closed ? points[(i + n) % n]! : points[Math.min(n - 1, Math.max(0, i))]!;
  let d = `M${points[0]![0]} ${points[0]![1]}`;
  const samples: Point[] = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1: Point = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Point = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${[...c1, ...c2, ...p2].map(round).join(" ")}`;
    const steps = Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 8);
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const u = 1 - t;
      const mix = (k: 0 | 1) =>
        u ** 3 * p1[k] + 3 * u * u * t * c1[k] + 3 * u * t * t * c2[k] + t ** 3 * p2[k];
      samples.push([mix(0), mix(1)]);
    }
  }
  return { d: closed ? `${d}Z` : d, samples };
}

const COAST: Point[] = [
  [-1200, 104], [-300, 100], [0, 102], [52, 99], [118, 94], [150, 62], [186, 50], [286, 52],
  [322, 70], [350, 92], [410, 96], [464, 90], [500, 64], [556, 60], [610, 64], [642, 88],
  [680, 94], [718, 86], [754, 57], [826, 52], [896, 56], [934, 86], [972, 92], [1010, 86],
  [1042, 62], [1084, 57], [1124, 62], [1158, 92], [1240, 100], [1500, 98], [2400, 104],
];
const LIMITS: Point[] = [
  [1160, 94], [1174, 200], [1180, 360], [1174, 510], [1136, 562], [1080, 616], [1028, 676],
  [1022, 780], [1014, 884], [950, 958], [760, 968], [572, 958], [462, 858], [346, 850],
  [230, 852], [104, 728], [94, 604], [98, 484], [30, 402], [18, 290], [28, 172], [52, 99],
];

const coast = curve(COAST);
const limits = curve(LIMITS);
/** The city: its limits on land, closed along the coast. */
const cityOutline = [...LIMITS, ...COAST.filter(([x]) => x > 52 && x < 1160)];
const CITY = curve(cityOutline, true).d;

const CILIWUNG = curve([
  [690, 1300], [668, 1040], [690, 962], [664, 912], [700, 862], [736, 828], [716, 780], [748, 742],
  [722, 700], [736, 652], [712, 620], [722, 574], [690, 536], [702, 506], [632, 492], [612, 452],
  [634, 420], [640, 376], [618, 340], [592, 300], [606, 262], [588, 224], [596, 180], [578, 130],
  [584, 62],
]);
const WEST_CANAL = curve([
  [632, 492], [560, 494], [500, 470], [470, 430], [424, 398], [414, 340], [448, 290], [446, 230],
  [470, 170], [462, 91],
]);
const EAST_CANAL = curve([
  [738, 640], [800, 596], [880, 600], [952, 586], [986, 520], [972, 440], [1010, 380], [1006, 300],
  [1040, 230], [1012, 150], [1020, 80],
]);
const INNER_RING = curve(
  [
    [372, 188], [360, 262], [372, 342], [404, 432], [494, 520], [600, 604], [690, 634], [786, 590],
    [828, 500], [846, 400], [838, 296], [784, 198], [700, 200], [600, 160], [470, 128],
  ],
  true,
);
const OUTER_RING = curve([
  [112, 110], [128, 216], [160, 330], [142, 452], [140, 580], [206, 726], [380, 764], [520, 752],
  [640, 742], [760, 736], [912, 700], [958, 612], [1092, 500], [1080, 390], [1048, 280], [1094, 200],
  [1100, 66],
]);

/** A steady kind of random, so that the city looks the same on every device. */
function random(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

/** Where the drawn sights stand; houses keep this far away. */
const SIGHTS: [x: number, y: number, reach: number][] = [
  [615, 400, 46], [370, 580, 52], [430, 738, 52], [505, 862, 50], [705, 790, 46], [965, 655, 50],
  [806, 200, 44], [672, 598, 46], [693, 176, 30], [622, 204, 30], [960, 80, 40],
];

const TOWERS = new Set(["hi", "kuningan", "senayan", "menteng", "tanahabang", "monas", "pik", "pluit", "blokm", "grogol"]);
const WORKS = new Set(["pulogadung", "cakung", "marunda", "priok"]);
const GREEN = new Set(["ragunan", "babakan", "tmii", "cibubur", "lebakbulus", "halim", "bintaro", "pasarminggu"]);

interface Buildings {
  walls: [string, string, string];
  shade: string;
  roof: string;
  roofCool: string;
  windows: [string, string, string];
  trees: string;
  treesDark: string;
}

/** Fills the space between the routes. Equal colours share one path, which keeps panning smooth. */
function build(): Buildings {
  const map = getMap("jakarta");
  const lines = routeShapes(map).map((shape) => shape.line);
  const labels = map.cities.map((city) => {
    const { x, y, textAnchor } = labelPosition(city);
    const w = city.name.length * 9.4;
    const left = textAnchor === "start" ? x : textAnchor === "end" ? x - w : x - w / 2;
    return { left, right: left + w, top: y - 15, bottom: y + 5 };
  });
  const lanes = [CILIWUNG, WEST_CANAL, EAST_CANAL, INNER_RING, OUTER_RING].flatMap((c) => c.samples);
  const edge = [...coast.samples, ...limits.samples];
  const near = (points: Point[], x: number, y: number, reach: number) =>
    points.some(([px, py]) => Math.abs(px - x) < reach && Math.abs(py - y) < reach);

  const isFree = (x: number, y: number, margin: number) =>
    lines.every(({ x1, y1, x2, y2 }) => {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const t = Math.min(1, Math.max(0, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy)));
      return Math.hypot(x - x1 - dx * t, y - y1 - dy * t) > margin + 9;
    }) &&
    map.cities.every((city) => Math.hypot(city.x - x, city.y - y) > margin + 16) &&
    labels.every((l) => x < l.left - margin || x > l.right + margin || y < l.top - margin || y > l.bottom + margin);
  const inCity = (x: number, y: number) => {
    let inside = false;
    cityOutline.forEach(([ax, ay], i) => {
      const [bx, by] = cityOutline[(i + 1) % cityOutline.length]!;
      if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
    });
    return inside;
  };

  const out: Buildings = {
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
    if (!inCity(x, y) || near(edge, x, cy, 13) || near(lanes, x, cy, 8 + w / 2)) return false;
    if (SIGHTS.some(([sx, sy, reach]) => Math.hypot(sx - x, sy - cy) < reach + w / 2)) return false;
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

  const spots: { x: number; y: number; at: string }[] = [];
  for (let y = 80; y < 960; y += 13) {
    for (let x = 30; x < 1170; x += 15) {
      const sx = x + next() * 9;
      const sy = y + next() * 7;
      const closest = map.cities.reduce((a, b) =>
        Math.hypot(a.x - sx, a.y - sy) < Math.hypot(b.x - sx, b.y - sy) ? a : b,
      );
      spots.push({ x: sx, y: sy, at: closest.id });
    }
  }

  // The tall buildings choose first, since they need the most room.
  for (const { x, y, at } of spots) {
    if (!TOWERS.has(at) || next() > 0.6) continue;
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
  for (const { x, y, at } of spots) {
    if (!WORKS.has(at) || next() > 0.4) continue;
    if (!place(x, y, 24, 17)) continue;
    out.walls[1] += box(x - 12, y - 8, 24, 8);
    for (const n of [-12, -4, 4]) out.roofCool += `M${round(x + n)} ${round(y - 8)}v-5l8 5z`;
    out.walls[2] += box(x + 7, y - 17, 3, 9);
    for (const n of [-9, -3, 3]) light(x + n, y - 5, 3, 2.4);
  }
  for (const { x, y, at } of spots) {
    const chance = next();
    if (chance < (GREEN.has(at) ? 0.55 : 0.2)) {
      const r = 3.6 + next() * 2.2;
      if (!place(x, y, r * 2, r * 2)) continue;
      const circle = `M${round(x - r)} ${round(y - r)}a${round(r)} ${round(r)} 0 1 0 ${round(r * 2)} 0a${round(r)} ${round(r)} 0 1 0 ${round(-r * 2)} 0z`;
      if (next() > 0.5) out.trees += circle;
      else out.treesDark += circle;
    } else if (chance < 0.85) {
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

let buildings: Buildings | null = null;

/** Only land and water, for pictures that are too small for houses. */
export function JakartaOutline({ night }: { night: boolean }) {
  const c = night ? NIGHT : DAY;
  return (
    <g aria-hidden>
      <rect x={-1200} y={-1000} width={3600} height={3000} fill={c.land} />
      <path d={`${coast.d}V-1000H-1200Z`} fill={c.sea} />
      <path d={coast.d} fill="none" stroke={c.shallow} strokeWidth={36} />
      <path d={CITY} fill={c.city} />
      <Parks c={c} />
      <g fill="none" stroke={c.river} strokeWidth={14}>
        <path d={CILIWUNG.d} />
        <path d={WEST_CANAL.d} />
        <path d={EAST_CANAL.d} />
      </g>
    </g>
  );
}

export const JakartaScene = memo(function JakartaScene({ night }: { night: boolean }) {
  const c = night ? NIGHT : DAY;
  buildings ??= build();
  const b = buildings;
  return (
    <g aria-hidden strokeLinejoin="round" strokeLinecap="round">
      <rect x={-1200} y={-1000} width={3600} height={3000} fill={c.land} />
      <Countryside c={c} />
      <path d={`${coast.d}V-1000H-1200Z`} fill={c.sea} />
      <path d={coast.d} fill="none" stroke={c.shallow} strokeWidth={26} />
      <path d={CITY} fill={c.city} />
      <CityStreets c={c} />
      {night && (
        <>
          <radialGradient id="city-glow" gradientUnits="userSpaceOnUse" cx={590} cy={470} r={430}>
            <stop offset="0" stopColor="#ffb75e" stopOpacity={0.13} />
            <stop offset="1" stopColor="#ffb75e" stopOpacity={0} />
          </radialGradient>
          <circle cx={590} cy={470} r={430} fill="url(#city-glow)" />
        </>
      )}
      <Parks c={c} />
      <g fill="none" stroke={c.river}>
        <path d={CILIWUNG.d} strokeWidth={12} />
        <path d={WEST_CANAL.d} strokeWidth={7} />
        <path d={EAST_CANAL.d} strokeWidth={7} />
      </g>
      <path d={coast.d} fill="none" stroke={c.sand} strokeWidth={4} />
      {[OUTER_RING, INNER_RING].map(({ d }) => (
        <g key={d} fill="none">
          <path d={d} stroke={c.roadEdge} strokeWidth={8} />
          <path d={d} stroke={c.road} strokeWidth={5} />
          {night && (
            <path d={d} stroke="#ffd27a" strokeWidth={2.2} strokeDasharray="0.1 15" opacity={0.75} />
          )}
        </g>
      ))}
      <Sea c={c} night={night} />

      <path d={b.treesDark} fill={c.treeDark} />
      <path d={b.trees} fill={c.tree} />
      {b.walls.map((d, i) => (
        <path key={i} d={d} fill={c.walls[i]} stroke={night ? "none" : c.shade} strokeOpacity={0.45} strokeWidth={0.7} />
      ))}
      <path d={b.shade} fill={c.shade} opacity={night ? 0.35 : 0.16} />
      <path d={b.roofCool} fill={c.roofCool} />
      <path d={b.roof} fill={c.roof} />
      <Windows paths={b.windows} c={c} night={night} />
      <Sights c={c} night={night} />

      <g fontSize={15} fontWeight={600} textAnchor="middle" fill={c.landText}>
        <text x={552} y={45} fill={c.seaText} fontStyle="italic">
          Teluk Jakarta
        </text>
        <text transform="translate(48 640) rotate(-90)">Tangerang</text>
        <text transform="translate(1150 730) rotate(90)">Bekasi</text>
        <text x={330} y={930}>
          Depok
        </text>
      </g>
      {!night && <Clouds />}
    </g>
  );
});

function Windows({ paths, c, night }: { paths: [string, string, string]; c: Colors; night: boolean }) {
  return paths.map((d, i) => (
    <path
      key={i}
      d={d}
      fill={c.window}
      opacity={night ? 0.85 : 0.7}
      className={night && i > 0 ? "animate-twinkle" : undefined}
      style={night && i === 2 ? { animationDelay: "-3.5s" } : undefined}
    />
  ));
}

function CityStreets({ c }: { c: Colors }) {
  let d = "";
  for (let n = -400; n < 1500; n += 46) d += `M${n} 40l170 940M0 ${n}l1200 -190`;
  return (
    <>
      <clipPath id="city-shape">
        <path d={CITY} />
      </clipPath>
      <path d={d} stroke={c.street} strokeWidth={2.6} fill="none" clipPath="url(#city-shape)" />
    </>
  );
}

/** Fields and trees around the city. */
function Countryside({ c }: { c: Colors }) {
  const fields: [number, number, number, number][] = [
    [-60, 540, 70, 44], [30, 780, 90, 60], [120, 880, 80, 44], [200, 950, 90, 40], [350, 985, 100, 40],
    [1110, 640, 60, 36], [1090, 850, 90, 60], [1180, 760, 60, 44], [1130, 960, 90, 40], [1230, 600, 60, 60],
    [-90, 200, 60, 60], [-120, 380, 80, 60], [1250, 250, 50, 80], [1240, 430, 50, 50], [-90, 700, 70, 60],
    [700, 1010, 100, 30], [880, 1010, 70, 30], [470, 950, 40, 26],
  ];
  const trees: Point[] = [
    [20, 600], [34, 684], [60, 730], [14, 850], [150, 838], [90, 940], [260, 900], [250, 986], [400, 900],
    [430, 960], [500, 978], [1070, 700], [1060, 780], [1180, 680], [1160, 880], [1050, 940], [1160, 606],
    [1190, 540], [-20, 460], [0, 330], [-30, 150], [1200, 200], [1206, 350], [620, 1000], [800, 992], [1010, 985],
  ];
  return (
    <>
      {fields.map(([x, y, rx, ry], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${(i % 3) * 14 - 14})`}>
          <rect x={-rx / 2} y={-ry / 2} width={rx} height={ry} rx={6} fill={c.field} />
          <path
            d={[-0.25, 0, 0.25].map((n) => `M${-rx / 2 + 5} ${ry * n}H${rx / 2 - 5}`).join("")}
            stroke={c.land}
            strokeWidth={2.4}
          />
        </g>
      ))}
      {trees.map(([x, y], i) => (
        <Tree key={i} c={c} x={x} y={y} size={i % 2 ? 8 : 10} />
      ))}
    </>
  );
}

function Tree({ c, x, y, size = 8 }: { c: Colors; x: number; y: number; size?: number }) {
  return (
    <>
      <circle cx={x} cy={y - size * 0.7} r={size} fill={c.treeDark} />
      <circle cx={x - size * 0.2} cy={y - size} r={size * 0.62} fill={c.tree} />
    </>
  );
}

function Parks({ c }: { c: Colors }) {
  return (
    <g fill={c.park}>
      <path d="M615 354 661 400 615 446 569 400Z" />
      <path d="M598 383 632 417M632 383 598 417" stroke={c.path} strokeWidth={3} />
      <ellipse cx={370} cy={584} rx={50} ry={34} />
      <path d="M392 700Q430 676 476 702Q498 736 466 776Q424 800 392 772Q374 734 392 700Z" />
      <path d="M660 772Q700 742 744 776Q760 812 716 830Q668 832 654 806Z" />
      <path d="M456 846Q498 812 552 838Q572 872 532 896Q484 908 462 884Z" />
      <path d="M930 760Q972 742 1000 772Q1008 832 968 852Q930 840 922 802Z" />
      <path d="M664 158H722V206H672Z" />
    </g>
  );
}

function Sea({ c, night }: { c: Colors; night: boolean }) {
  const waves: Point[] = [
    [20, 24], [96, 40], [330, 18], [390, 66], [440, 30], [664, 40], [706, 62], [730, 14], [860, 30], [1000, 20],
    [1140, 34], [1210, 70], [230, 30], [-60, 60], [-140, 20], [1290, 30], [120, -40], [360, -50], [620, -60],
    [880, -44], [1100, -50],
  ];
  return (
    <>
      <path
        d={waves.map(([x, y]) => `M${x} ${y}q4 -4 8 0q4 4 8 0`).join("")}
        fill="none"
        stroke={c.wave}
        strokeWidth={1.8}
        opacity={0.75}
      />
      {night && (
        <path d={coast.d} fill="none" stroke="#ffd27a" strokeWidth={2.6} strokeDasharray="0.1 19" opacity={0.7} />
      )}
      {([[66, 64, 1], [404, 60, 0.8], [1204, 62, 1]] as const).map(([x, y, size]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${size})`}>
          <ellipse rx={30} ry={10} fill={c.shallow} />
          <ellipse rx={21} ry={6.5} fill={c.sand} />
          <ellipse cy={-1.5} rx={14} ry={4.5} fill={c.park} />
          <path d="M-3 -2Q-1 -10 -4 -17M6 -2Q5 -8 8 -13" stroke={c.treeDark} strokeWidth={1.6} fill="none" />
          <path
            d="M-4 -17q-7 -4 -11 2q6 -2 11 -2q-3 3 -3 8q4 -3 3 -8q6 0 9 5q0 -7 -9 -5M8 -13q-5 -3 -8 1q4 -1 8 -1q-2 3 -1 6q3 -2 1 -6q4 0 6 4q0 -6 -6 -4"
            fill={c.tree}
            stroke={c.treeDark}
            strokeWidth={0.8}
          />
        </g>
      ))}
      {/* Both ships cross the bay at the same speed, so they never meet. */}
      {[0, -75].map((delay, i) => (
        <g
          key={delay}
          className="animate-sail"
          style={{ animationDelay: `${delay}s`, transform: `translateX(${i ? 860 : 230}px)` }}
        >
          <g transform="translate(0 15)">{i ? <Freighter c={c} night={night} /> : <Phinisi c={c} night={night} />}</g>
        </g>
      ))}
    </>
  );
}

function Phinisi({ c, night }: { c: Colors; night: boolean }) {
  return (
    <>
      <path d="M-15 -4H17L12 3H-10Z" fill={night ? "#6a5148" : "#b98a6a"} />
      <path d="M-4 -4V-25M6 -4V-22" stroke={night ? "#6a5148" : "#b98a6a"} strokeWidth={1.4} />
      <path d="M-5.5 -23V-6H-15ZM-2.5 -23Q5 -14 4 -6H-2.5ZM7.5 -20Q16 -13 15 -6H7.5Z" fill={c.white} />
      {night && <circle cx={-4} cy={-26} r={1.8} fill={c.window} />}
    </>
  );
}

function Freighter({ c, night }: { c: Colors; night: boolean }) {
  return (
    <>
      <path d="M-27 -5H27L21 4H-23Z" fill={c.metal} />
      <path d="M-24 -14h8v9h-8z" fill={c.white} />
      <path d="M-13 -11h8v6h-8zM5 -11h8v6h-8z" fill={c.boxes[0]} />
      <path d="M-4 -11h8v6h-8zM-13 -17h8v6h-8z" fill={c.boxes[1]} />
      <path d="M-4 -17h8v6h-8zM14 -11h7v6h-7z" fill={c.boxes[2]} />
      {night && <path d="M-22 -12h1.8v2h-1.8zM-19 -12h1.8v2h-1.8z" fill={c.window} />}
    </>
  );
}

const CLOUD = "M-40 0a12 12 0 0 1 3 -23.5a20 20 0 0 1 37 -7a16 16 0 0 1 28 7a12 12 0 0 1 7 23.5z";

function Clouds() {
  const clouds: [x: number, y: number, size: number, delay: number][] = [
    [120, 560, 1, -52], [560, 700, 0.8, -124], [1010, 450, 1.1, -197], [860, 890, 0.9, -172], [250, 330, 0.8, -73],
  ];
  return clouds.map(([x, y, size, delay]) => (
    <g
      key={x}
      className="animate-drift"
      style={{ animationDelay: `${delay}s`, transform: `translateX(${x}px)` }}
    >
      <path d={CLOUD} transform={`translate(16 ${y + 30}) scale(${size})`} fill="#5b6f7d" opacity={0.13} />
      <g transform={`translate(0 ${y}) scale(${size})`} opacity={0.82}>
        <path d={CLOUD} fill="#fff" />
        <path d="M-40 0a12 12 0 0 1 -9 -6q30 5 88 0a12 12 0 0 1 -4 6z" fill="#c9dbe6" />
      </g>
    </g>
  ));
}

function Sights({ c, night }: { c: Colors; night: boolean }) {
  const at = (x: number, y: number, art: ReactNode, size = 1) => (
    <g transform={`translate(${x} ${y})${size === 1 ? "" : ` scale(${size})`}`}>{art}</g>
  );
  const line = { stroke: c.shade, strokeOpacity: night ? 0 : 0.5, strokeWidth: 0.8 };
  const lit = { fill: c.window, opacity: night ? 1 : 0.8 };
  return (
    <>
      {/* Monas */}
      {at(615, 428, (
        <>
          <Tree c={c} x={-24} y={-20} size={5} />
          <Tree c={c} x={24} y={-20} size={5} />
          <path d="M-17 0H17L14 -5H-14ZM-6 -5H6L5 -9H-5ZM-5 -9H5L14 -16H-14Z" fill={c.walls[0]} {...line} />
          <path d="M-4 -16 -1.7 -56H1.7L4 -16Z" fill={c.white} {...line} />
          <path d="M0 -16H4L1.7 -56H0Z" fill={c.shade} opacity={0.18} />
          <path d="M-4 -56H4L3 -59H-3Z" fill={c.metal} />
          {night && <circle cy={-65} r={12} fill={c.gold} opacity={0.22} />}
          <path d="M0 -71Q6 -65 3.4 -59H-3.4Q-6 -65 0 -71Z" fill={c.gold} />
        </>
      ))}
      {/* The stadiums of Senayan and Tanjung Priok */}
      {([[370, 598, 1], [806, 212, 0.78]] as const).map(([x, y, size]) => (
        <g key={x}>
          {at(x, y, (
            <>
              <path d="M-42 -20V-7A42 17 0 0 0 42 -7V-20Z" fill={c.walls[1]} {...line} />
              <path d="M-34 -8V2M-24 -4V7M-12 -2V9.5M0 -1V10M12 -2V9.5M24 -4V7M34 -8V2" stroke={c.shade} strokeOpacity={0.35} strokeWidth={1.6} />
              <ellipse cy={-20} rx={42} ry={18} fill={c.walls[0]} {...line} />
              <ellipse cy={-20} rx={27} ry={10.5} fill={c.treeDark} />
              <path d="M-15 -24H15L18 -16H-18ZM0 -24V-16" fill={c.tree} stroke={c.white} strokeWidth={0.8} />
              {night && <ellipse cy={-21} rx={27} ry={12} fill="#fff6cf" opacity={0.28} />}
            </>
          ), size)}
        </g>
      ))}
      {/* Kota Tua */}
      {at(622, 218, (
        <>
          <path d="M-22 0V-13H22V0Z" fill={c.walls[0]} {...line} />
          <path d="M-24 -13 -18 -21H18L24 -13ZM-3.5 -21V-25H3.5V-21ZM-5 -25 0 -30 5 -25Z" fill={c.roof} />
          <path d="M-18 -9h4v5h-4zM-11 -9h4v5h-4zM7 -9h4v5h-4zM14 -9h4v5h-4zM-3 0v-8h6v8z" {...lit} />
        </>
      ))}
      {/* Ancol */}
      {at(693, 172, (
        <>
          <path d="M-10 26 0 0 10 26" fill="none" stroke={c.metal} strokeWidth={2.6} />
          <g className="animate-wheel">
            <circle r={19} fill="none" stroke={c.metal} strokeWidth={2} />
            <path d="M-19 0H19M0 -19V19M-13.4 -13.4 13.4 13.4M13.4 -13.4 -13.4 13.4" stroke={c.metal} strokeWidth={1} />
            {Array.from({ length: 8 }, (_, i) => (
              <circle
                key={i}
                cx={round(19 * Math.cos((i * Math.PI) / 4))}
                cy={round(19 * Math.sin((i * Math.PI) / 4))}
                r={3.4}
                fill={night ? c.window : c.boxes[i % 3]}
              />
            ))}
          </g>
        </>
      ))}
      {/* The port */}
      {[942, 976].map((x) => (
        <g key={x}>
          {at(x, 96, (
            <>
              <path
                d="M-9 0V-30M9 0V-30M-9 -14H9M-24 -32H20M0 -46 -22 -32M0 -46 18 -32M0 -46V-32"
                fill="none"
                stroke={c.metal}
                strokeWidth={2.2}
              />
              <path d="M-17 -32V-22" stroke={c.metal} strokeWidth={1} />
              <path d="M-23 -22h12v6h-12z" fill={c.boxes[x === 942 ? 0 : 2]} />
              {night && <circle cy={-46} r={2} fill="#ff8a7a" className="animate-twinkle" />}
            </>
          ))}
        </g>
      ))}
      {/* Kuningan */}
      {at(672, 630, (
        <>
          <path d="M-29 0V-34H-17V0ZM9 0V-46L20 -40V0Z" fill={c.walls[2]} {...line} />
          <path d="M-15 0V-54L-9 -60 -3 -54V0Z" fill={c.walls[0]} {...line} />
          <path d="M-1 0V-26H8V0ZM21 0V-22H31V0Z" fill={c.walls[1]} {...line} />
          <path d="M-9 -60V-68" stroke={c.metal} strokeWidth={1.4} />
          <path
            d={[
              [-27, -30, 6], [-22, -30, 6], [-13, -50, 10], [-7.5, -50, 10], [1, -22, 4], [4.5, -22, 4],
              [11.5, -36, 7], [16, -36, 7], [23.5, -18, 3], [27, -18, 3],
            ]
              .flatMap(([x, y, rows]) => Array.from({ length: rows! }, (_, i) => `M${x} ${y! + i * 5}h2.4v2.6h-2.4z`))
              .join("")}
            {...lit}
          />
        </>
      ))}
      {/* Ragunan */}
      {at(430, 772, (
        <>
          <Tree c={c} x={-28} y={-22} size={12} />
          <Tree c={c} x={-12} y={-40} size={11} />
          <Tree c={c} x={27} y={-14} size={11} />
          <Tree c={c} x={-30} y={4} size={9} />
          <g fill={night ? "#a98a55" : "#ecc878"} stroke={night ? "none" : "#b98d43"} strokeWidth={0.8}>
            <path d="M-5 4V-14H-3L4 -40 3 -45 6 -48 14 -45 13 -42 9 -41 9 -14 11 -10V4H8V-6H-2V4Z" />
          </g>
          <path d="M0 -12h3v3h-3zM5 -14h3v4h-3zM4 -24h3v4h-3zM6 -33h2.4v4h-2.4zM-4 -9h3v3h-3z" fill={night ? "#6d5636" : "#b98d43"} />
        </>
      ))}
      {/* Setu Babakan */}
      {at(505, 866, (
        <>
          <ellipse cx={-10} cy={13} rx={30} ry={9} fill={c.river} />
          <path d="M4 4V-9H34V4Z" fill={c.walls[0]} {...line} />
          <path d="M-1 -8 8 -21H30L39 -8Z" fill={c.roof} />
          <path d="M9 -5h4v5h-4zM25 -5h4v5h-4zM16 4v-9h6v9z" {...lit} />
          <Tree c={c} x={-24} y={-2} size={9} />
          <Tree c={c} x={-8} y={-8} size={8} />
        </>
      ))}
      {/* Taman Mini */}
      {at(703, 806, (
        <>
          <path d="M-20 0V-11H20V0Z" fill={c.walls[0]} {...line} />
          <path
            d="M-32 -32Q-20 -16 0 -17Q20 -16 32 -32Q29 -14 22 -10H-22Q-29 -14 -32 -32ZM-18 -34Q-10 -23 0 -23.5Q10 -23 18 -34Q16 -21 10 -17H-10Q-16 -21 -18 -34Z"
            fill={c.roof}
          />
          <path d="M-15 -7h4v4h-4zM-7 -7h4v4h-4zM11 -7h4v4h-4zM1 0v-8h6v8z" {...lit} />
          <Tree c={c} x={-34} y={10} size={7} />
        </>
      ))}
      {/* Halim */}
      {at(966, 660, (
        <>
          <path d="M-36 22 40 6" stroke={c.metal} strokeWidth={11} strokeOpacity={0.55} />
          <path d="M-32 21 36 7" stroke={c.white} strokeWidth={1.4} strokeDasharray="5 5" />
          <g transform="translate(0 -10) rotate(-12)">
            <path d="M-26 -14H-20L-12 -4H-22Z" fill={c.boxes[0]} />
            <path d="M-24 -5H20Q30 -3 31 1Q28 5 18 5H-16Q-24 3 -24 -5Z" fill={c.white} {...line} />
            <path d="M-4 1H8L-6 13H-12Z" fill={c.metal} />
            <path d="M-12 -2h3v2.4h-3zM-6 -2h3v2.4h-3zM0 -2h3v2.4h-3zM6 -2h3v2.4h-3zM12 -2h3v2.4h-3zM20 -3l6 2.4h-6z" fill={night ? c.window : c.metal} />
          </g>
          {night && <path d="M-34 28 42 12M-38 15 36 -1" stroke="#ffd27a" strokeWidth={2} strokeDasharray="0.1 9" fill="none" />}
        </>
      ))}
    </>
  );
}
