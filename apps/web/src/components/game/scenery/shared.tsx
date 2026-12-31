import type { ReactNode } from "react";
import type { Town } from "./town";

export type Point = [x: number, y: number];

export interface Colors {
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
export const DAY: Colors = {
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

export const NIGHT: Colors = {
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

export const round = (value: number) => Math.round(value * 10) / 10;

/** A thin edge around light walls, which are bright enough by themselves at night. */
export const outline = (c: Colors, night: boolean) => ({
  stroke: c.shade,
  strokeOpacity: night ? 0 : 0.5,
  strokeWidth: 0.8,
});

/** A smooth line through the points, with samples to keep other things away from it. */
export function curve(points: Point[], closed = false): { d: string; samples: Point[] } {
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

/** Houses, towers, factories and trees. */
export function TownPicture({ town: b, c, night }: { town: Town; c: Colors; night: boolean }) {
  return (
    <>
      <path d={b.treesDark} fill={c.treeDark} />
      <path d={b.trees} fill={c.tree} />
      {b.walls.map((d, i) => (
        <path key={i} d={d} fill={c.walls[i]} stroke={night ? "none" : c.shade} strokeOpacity={0.45} strokeWidth={0.7} />
      ))}
      <path d={b.shade} fill={c.shade} opacity={night ? 0.35 : 0.16} />
      <path d={b.roofCool} fill={c.roofCool} />
      <path d={b.roof} fill={c.roof} />
      <Windows paths={b.windows} c={c} night={night} />
    </>
  );
}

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

/** Streets inside a shape. */
export function Streets({ id, shape, c }: { id: string; shape: string; c: Colors }) {
  let d = "";
  for (let n = -400; n < 1500; n += 46) d += `M${n} 40l170 940M0 ${n}l1200 -190`;
  return (
    <>
      <clipPath id={id}>
        <path d={shape} />
      </clipPath>
      <path d={d} stroke={c.street} strokeWidth={2.6} fill="none" clipPath={`url(#${id})`} />
    </>
  );
}

/** Fields and single trees. */
export function Fields({
  c,
  fields,
  trees,
  furrow = c.land,
}: {
  c: Colors;
  fields: readonly (readonly [x: number, y: number, width: number, height: number])[];
  trees: readonly Point[];
  /** The colour of the lines in a field. */
  furrow?: string;
}) {
  return (
    <>
      {fields.map(([x, y, rx, ry], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${(i % 3) * 14 - 14})`}>
          <rect x={-rx / 2} y={-ry / 2} width={rx} height={ry} rx={6} fill={c.field} />
          <path
            d={[-0.25, 0, 0.25].map((n) => `M${-rx / 2 + 5} ${ry * n}H${rx / 2 - 5}`).join("")}
            stroke={furrow}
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

export function Tree({ c, x, y, size = 8 }: { c: Colors; x: number; y: number; size?: number }) {
  return (
    <>
      <circle cx={x} cy={y - size * 0.7} r={size} fill={c.treeDark} />
      <circle cx={x - size * 0.2} cy={y - size} r={size * 0.62} fill={c.tree} />
    </>
  );
}

export function Waves({ c, at }: { c: Colors; at: readonly Point[] }) {
  return (
    <path
      d={at.map(([x, y]) => `M${x} ${y}q4 -4 8 0q4 4 8 0`).join("")}
      fill="none"
      stroke={c.wave}
      strokeWidth={1.8}
      opacity={0.75}
    />
  );
}

/** Lamps along the shore. */
export function CoastLights({ d }: { d: string }) {
  return (
    <path d={d} fill="none" stroke="#ffd27a" strokeWidth={2.6} strokeDasharray="0.1 19" opacity={0.7} />
  );
}

export function Island({ c, x, y, size = 1 }: { c: Colors; x: number; y: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <ellipse rx={30} ry={10} fill={c.shallow} />
      <ellipse rx={21} ry={6.5} fill={c.sand} />
      <ellipse cy={-1.5} rx={14} ry={4.5} fill={c.park} />
      <Palm c={c} />
    </g>
  );
}

/** Two palms; the foot is at 0, -2. */
export function Palm({ c }: { c: Colors }) {
  return (
    <>
      <path d="M-3 -2Q-1 -10 -4 -17M6 -2Q5 -8 8 -13" stroke={c.treeDark} strokeWidth={1.6} fill="none" />
      <path
        d="M-4 -17q-7 -4 -11 2q6 -2 11 -2q-3 3 -3 8q4 -3 3 -8q6 0 9 5q0 -7 -9 -5M8 -13q-5 -3 -8 1q4 -1 8 -1q-2 3 -1 6q3 -2 1 -6q4 0 6 4q0 -6 -6 -4"
        fill={c.tree}
        stroke={c.treeDark}
        strokeWidth={0.8}
      />
    </>
  );
}

export function Ships({ c, night }: { c: Colors; night: boolean }) {
  return (
    <>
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

export function Clouds({ at }: { at: readonly (readonly [x: number, y: number, size: number, delay: number])[] }) {
  return at.map(([x, y, size, delay]) => (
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

export function Monas({ c, night }: { c: Colors; night: boolean }) {
  const line = outline(c, night);
  return (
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
  );
}

/** A harbour crane. */
export function Crane({ c, night, box }: { c: Colors; night: boolean; box: string }) {
  return (
    <>
      <path
        d="M-9 0V-30M9 0V-30M-9 -14H9M-24 -32H20M0 -46 -22 -32M0 -46 18 -32M0 -46V-32"
        fill="none"
        stroke={c.metal}
        strokeWidth={2.2}
      />
      <path d="M-17 -32V-22" stroke={c.metal} strokeWidth={1} />
      <path d="M-23 -22h12v6h-12z" fill={box} />
      {night && <circle cy={-46} r={2} fill="#ff8a7a" className="animate-twinkle" />}
    </>
  );
}

/** An aeroplane on its runway. */
export function Plane({ c, night }: { c: Colors; night: boolean }) {
  const line = outline(c, night);
  return (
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
  );
}

/** The lights of the big cities. */
export function CityGlow({ at }: { at: readonly (readonly [x: number, y: number, reach: number])[] }) {
  return (
    <>
      <radialGradient id="town-glow">
        <stop offset="0" stopColor="#ffb75e" stopOpacity={0.2} />
        <stop offset="1" stopColor="#ffb75e" stopOpacity={0} />
      </radialGradient>
      {at.map(([x, y, r]) => (
        <circle key={x} cx={x} cy={y} r={r} fill="url(#town-glow)" />
      ))}
    </>
  );
}

/** A mountain with an open top; the foot is at 0, 0. */
export function Volcano({
  c,
  night,
  width: w,
  height: h,
  smoke,
}: {
  c: Colors;
  night: boolean;
  width: number;
  height: number;
  smoke?: boolean;
}) {
  const half = w / 2;
  const rim = w * 0.1;
  return (
    <>
      {smoke && (
        <path
          d={`M0 ${-h}q-7 -5 -1 -10q7 -4 1 -10q-4 -5 3 -8`}
          fill="none"
          stroke={night ? c.metal : "#fff"}
          strokeWidth={4.5}
          opacity={night ? 0.5 : 0.85}
        />
      )}
      <path
        d={`M${-half} 0Q${-half * 0.42} ${-h * 0.3} ${-rim} ${-h}L${-rim * 0.2} ${-h + 3} ${rim} ${-h}Q${half * 0.42} ${-h * 0.3} ${half} 0Z`}
        fill={c.tree}
      />
      <path
        d={`M${-rim * 0.2} ${-h + 3}L${rim} ${-h}Q${half * 0.42} ${-h * 0.3} ${half} 0H${half * 0.12}Q${half * 0.16} ${-h * 0.4} ${-rim * 0.2} ${-h + 3}Z`}
        fill={c.treeDark}
      />
      <path
        d={`M${-half * 0.5} ${-h * 0.16}Q${-half * 0.3} ${-h * 0.3} ${-half * 0.22} ${-h * 0.52}M${half * 0.6} ${-h * 0.1}Q${half * 0.4} ${-h * 0.24} ${half * 0.32} ${-h * 0.42}`}
        fill="none"
        stroke={c.shade}
        strokeOpacity={0.3}
        strokeWidth={1.4}
      />
    </>
  );
}

/** A narrow boat with outriggers. */
export function FishingBoat({ c, night }: { c: Colors; night: boolean }) {
  return (
    <>
      <path d="M-15 -2Q0 6 15 -2L11 4H-11Z" fill={c.boxes[0]} />
      <path d="M-12 8H12M-7 1V8M7 1V8" fill="none" stroke={c.metal} strokeWidth={1.2} />
      <path d="M0 0V-20" stroke={c.metal} strokeWidth={1.4} />
      <path d="M1.5 -19Q12 -10 11 -3H1.5Z" fill={c.white} />
      {night && <circle cy={-21} r={1.8} fill={c.window} />}
    </>
  );
}

/** A waterfall over a green cliff. */
export function Waterfall({ c, night }: { c: Colors; night: boolean }) {
  const line = outline(c, night);
  return (
    <>
      <path d="M-26 0V-24Q-16 -36 0 -34Q18 -36 27 -22V0Z" fill={c.treeDark} />
      <path d="M-13 0V-28H15V0Z" fill={c.walls[2]} {...line} />
      <path d="M-8 -28Q-9 -14 -10 1H-3Q-2 -14 -2 -28ZM3 -28Q4 -14 4 1H11Q9 -14 8 -28Z" fill={c.white} />
      <ellipse cy={2} rx={22} ry={5} fill={c.river} />
      <Tree c={c} x={-23} y={-22} size={7} />
      <Tree c={c} x={23} y={-22} size={6} />
    </>
  );
}

/** A sea turtle. */
export function Turtle({ c }: { c: Colors }) {
  return (
    <>
      <path d="M-9 -4-15 -9M8 -4 14 -10M-8 4-13 9M8 4 13 8" stroke={c.treeDark} strokeWidth={4} />
      <circle cx={13} cy={0} r={3.6} fill={c.treeDark} />
      <ellipse rx={11} ry={7.5} fill={c.tree} />
      <path d="M-5 -4 0 -6 5 -4V3L0 5-5 3Z" fill="none" stroke={c.treeDark} strokeWidth={1.4} />
    </>
  );
}

/** A bull that runs or stands to the right; the feet are at 0, 0. */
export function Bull({ fill, horn, run }: { fill: string; horn: string; run?: boolean }) {
  return (
    <>
      <path
        d={run ? "M-9 -8-17 -1M-5 -7-8 1M9 -7 17 0M6 -7 11 1" : "M-9 -8V0M-4 -7V0M5 -7V0M10 -8V0"}
        stroke={fill}
        strokeWidth={3.2}
      />
      <path d="M-12 -14Q-12 -19 -5 -18Q3 -21 11 -18L17 -22 23 -18Q24 -14 19 -13L14 -10Q10 -5 3 -6H-7Q-12 -7 -12 -14Z" fill={fill} />
      <path d="M-12 -15Q-17 -13 -16 -7" fill="none" stroke={fill} strokeWidth={1.6} />
      <path d="M16 -21Q14 -27 19 -28M19 -20.5Q20 -26 24 -26" fill="none" stroke={horn} strokeWidth={1.8} />
    </>
  );
}

/** A parasol on the beach. */
export function Parasol({ c }: { c: Colors }) {
  return (
    <>
      <path d="M0 4V-14" stroke={c.metal} strokeWidth={1.6} />
      <path d="M-12 -11Q-10 -21 0 -22Q10 -21 12 -11Q6 -14 0 -11Q-6 -14 -12 -11Z" fill={c.boxes[0]} />
      <path d="M-4 -12Q-4 -19 0 -22Q4 -19 4 -12Q2 -13 0 -11Q-2 -13 -4 -12Z" fill={c.white} />
    </>
  );
}

/** Puts a drawing on the map. */
export function at(x: number, y: number, art: ReactNode, size = 1) {
  return (
    <g transform={`translate(${x} ${y})${size === 1 ? "" : ` scale(${size})`}`}>{art}</g>
  );
}
