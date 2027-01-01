import type { ReactNode } from "react";

/*
 * What the dishes are put together from, on a field of 64 x 48. What they are served on
 * reaches down to y = 45, and flat plates are then lifted a little to the middle.
 * Food has its own middle at 0,0 and is moved to its place with x and y.
 */

interface At {
  x: number;
  y: number;
  /** Size, and turn in degrees. */
  s?: number;
  r?: number;
}
interface Tone {
  /** The colour, and the darker one below it. */
  c?: string;
  d?: string;
}
type Points = [x: number, y: number][];

function Put({ x, y, s = 1, r = 0, children }: At & { children: ReactNode }) {
  return <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>{children}</g>;
}

// ---------------------------------------------------------------- what it is served on

export function Plate({ c = "#ffffff", d = "#b4c0cf", inner = "#e1e8f0", children }: Tone & { inner?: string; children: ReactNode }) {
  return (
    <g transform="translate(0 -4)">
      <ellipse cx={32} cy={37.2} rx={30} ry={8.3} fill={d} />
      <ellipse cx={32} cy={35.4} rx={30} ry={8.3} fill={c} />
      <ellipse cx={32} cy={35} rx={23} ry={5.6} fill={inner} />
      {children}
    </g>
  );
}

/** A plate of woven rattan with a round of banana leaf. */
export function Woven({ children }: { children: ReactNode }) {
  return (
    <g transform="translate(0 -4)">
      <ellipse cx={32} cy={37.4} rx={30} ry={8.3} fill="#8a5c2b" />
      <ellipse cx={32} cy={35.4} rx={30} ry={8.3} fill="#cf9f5e" />
      <ellipse cx={32} cy={35.4} rx={27.8} ry={7.2} fill="none" stroke="#9a6b34" strokeWidth={1.5} strokeDasharray="2.6 1.8" />
      <ellipse cx={32} cy={35} rx={25} ry={6} fill="#4b9440" />
      <path d="M8 35.6Q32 32.5 56 34.6" fill="none" stroke="#7fbd66" strokeWidth={0.9} />
      {children}
    </g>
  );
}

export function Leaf({ children }: { children: ReactNode }) {
  return (
    <g transform="translate(0 -5)">
      <path d="M1.5 38.5Q12 27 33 27.5T62.5 35.5Q53 46.5 31 46T1.5 38.5Z" fill="#367530" />
      <path d="M1.5 37Q12 25.5 33 26T62.5 34Q53 45 31 44.5T1.5 37Z" fill="#519c45" />
      <path d="M1.5 37Q32 32.5 62.5 34" fill="none" stroke="#8ac873" strokeWidth={1.1} />
      <path d="M12 35.5 17 42M22 34.5 27 43.5M42 33.8 47 42M52 33.8 55 39M14 35 20 29.5M26 34 32 27M40 33.6 46 28" stroke="#3f8537" strokeWidth={0.7} />
      {children}
    </g>
  );
}

/** A bowl with soup. What swims in it has its middle between y = 17 and 27. */
export function Bowl({
  c = "#ffffff",
  d = "#c3cedb",
  band = "#3d7fb8",
  soup,
  shine,
  steam = true,
  children,
}: Tone & { band?: string; soup: string; shine: string; steam?: boolean; children: ReactNode }) {
  return (
    <g>
      {steam && (
        <path d="M24 11Q21.5 8.5 24 6T24 1.5M32 10Q29.5 7.5 32 5T32 .5M40 11Q37.5 8.5 40 6T40 1.5" fill="none" stroke="#b9a899" strokeWidth={1.5} strokeLinecap="round" opacity={0.75} />
      )}
      <path d="M22 42.5H42L40.5 46.5H23.5Z" fill={d} />
      <path d="M4.5 22Q6 39 21 44H43Q58 39 59.5 22Z" fill={c} />
      <path d="M59.5 22Q58 39 43 44H35Q50 39 51.5 24Z" fill={d} />
      <path d="M6.3 31Q32 41.5 57.7 31L56.4 34Q32 44 7.6 34Z" fill={band} />
      <ellipse cx={32} cy={22} rx={27.5} ry={8.4} fill={c} />
      <ellipse cx={32} cy={22} rx={27.5} ry={8.4} fill="none" stroke={d} strokeWidth={0.8} />
      <ellipse cx={32} cy={22.6} rx={24.5} ry={6.9} fill={soup} />
      <path d="M9.5 22.5Q12 17 30 16.2" fill="none" stroke={shine} strokeWidth={1.2} strokeLinecap="round" />
      {children}
    </g>
  );
}

const CLAY = { c: "#a65a35", d: "#7a3c20", band: "#8a4727" };
export function ClayBowl(props: { soup: string; shine: string; children: ReactNode }) {
  return <Bowl {...CLAY} {...props} />;
}

/** A small dish with something to dip into. */
export function Dip({ c = "#3b2115", ...at }: At & { c?: string }) {
  return (
    <Put {...at}>
      <path d="M-8 0Q-7 7 -3 7H3Q7 7 8 0Z" fill="#fff" />
      <path d="M8 0Q7 7 3 7H-0.5Q4 6 4.6 1Z" fill="#c3cedb" />
      <ellipse rx={8} ry={2.9} fill="#fff" />
      <ellipse cy={0.2} rx={6.3} ry={2} fill={c} />
    </Put>
  );
}

// ---------------------------------------------------------------- what is on it

/** Stands on its y. */
export function Rice({ c = "#fffdf4", d = "#d9d2b8", ...at }: At & Tone) {
  return (
    <Put {...at}>
      <path d="M-14 0Q-13 -14 0 -14.5T14 0Q8 3 0 3T-14 0Z" fill={c} />
      <path d="M14 0Q13 -11 4 -14.2Q9.5 -9 9.3 -1 9 1.5 6.5 2.5 12 1.8 14 0Z" fill={d} opacity={0.55} />
      <g fill={d}>
        {([[-8, -4], [-4, -9], [1, -5], [5, -10], [-1, -12], [-10, -1], [-4, -1], [3, 0], [7, -4], [10, -2]] as Points).map(([x, y]) => (
          <ellipse key={`${x}${y}`} cx={x} cy={y} rx={1.4} ry={0.65} transform={`rotate(${(x * 53 + y * 31) % 180} ${x} ${y})`} />
        ))}
      </g>
    </Put>
  );
}

export function Meat({ c = "#7a4326", d = "#4f2815", ...at }: At & Tone) {
  return (
    <Put {...at}>
      <path d="M-5.6 1.4Q-6.6 -3 -2.4 -4.4T4 -3.6Q7 -1 5.8 2T.5 4.8 -5.6 1.4Z" fill={d} />
      <path d="M-5.6 .4Q-6.2 -3.2 -2.4 -4.4T4 -3.6Q6.6 -1.6 5.4 .8T.3 2.8 -5.6 .4Z" fill={c} />
      <path d="M-3 -2.2Q-.5 -3.4 2 -2.6" fill="none" stroke="#fff" strokeWidth={0.9} strokeLinecap="round" opacity={0.35} />
    </Put>
  );
}

export function Drumstick({ c = "#c9762c", d = "#94501a", ...at }: At & Tone) {
  return (
    <Put {...at}>
      <Bone d="M6 1.5 13.5 5" ends={[[14.4, 3.9], [13.5, 6.3]]} w={2.6} />
      <path d="M-10 1Q-10.5 -7.5 -2 -8T7.5 -1.5Q9.5 2.5 5 4.5T-3 7.5 -10 1Z" fill={d} />
      <path d="M-10 0Q-10 -7.6 -2 -8T7.3 -1.7Q8.4 1.3 4 2.3T-3.5 5 -10 0Z" fill={c} />
      <path d="M-7 -2.5Q-5.5 -6 -1.5 -6" fill="none" stroke="#fff" strokeWidth={1.1} strokeLinecap="round" opacity={0.45} />
    </Put>
  );
}

/** The line of a bone, and the two knobs at each of its ends. */
export function Bone({ d, ends, w = 3 }: { d: string; ends: Points; w?: number }) {
  return (
    <g strokeLinecap="round" fill="none">
      {[["#b89f6c", w + 1.3, w * 0.66 + 0.6], ["#fffaf0", w, w * 0.66]].map(([color, width, r]) => (
        <g key={color} stroke={color as string}>
          <path d={d} strokeWidth={width} />
          {ends.map(([x, y]) => (
            <circle key={`${x} ${y}`} cx={x} cy={y} r={r} fill={color as string} stroke="none" />
          ))}
        </g>
      ))}
    </g>
  );
}

/** Looks to the left. */
export function Fish({ c = "#b98a4a", d = "#7d5526", grill = false, ...at }: At & Tone & { grill?: boolean }) {
  return (
    <Put {...at}>
      <path d="M13 0 22.5 -7Q20 0 22.5 7Z" fill={d} />
      <path d="M-4 -7.4Q2 -12.5 8 -6Z" fill={d} />
      <path d="M-20 1Q-12 -9.5 0 -8.5T16 0Q10 8 -2 8.5T-20 1Z" fill={d} />
      <path d="M-20 0Q-12 -9.5 0 -8.5T16 0Q9 5.5 -2 6T-20 0Z" fill={c} />
      {grill && <path d="M-5 -6.5 -2 5M0 -7 3 5M5 -6 8 4" stroke="#43280f" strokeWidth={1.5} strokeLinecap="round" opacity={0.75} />}
      <path d="M-10.5 -5.5Q-7.5 0 -10 5" fill="none" stroke={d} strokeWidth={1.1} />
      <circle cx={-14} cy={-1.4} r={1.7} fill="#fff" />
      <circle cx={-14.2} cy={-1.4} r={0.9} fill="#22252d" />
    </Put>
  );
}

/** A slice of fish with its skin around it. */
export function FishSlice({ c = "#fbeedd", d = "#8d939f", ...at }: At & Tone) {
  return (
    <Put {...at}>
      <path d="M-8 2Q-8 -6 0 -6.3T8 2Q6.5 5 3.5 3.5T-3.5 3.5 -8 2Z" fill={d} />
      <path d="M-6.6 1.4Q-6.4 -4.7 0 -4.9T6.6 1.4Q5.5 3 3 2T-3 2 -6.6 1.4Z" fill={c} />
      <circle cy={-1.6} r={1.2} fill="#d9bfa0" />
      <path d="M-4 -1Q-3 -2.8 -1.8 -3.2M4 -1Q3 -2.8 1.8 -3.2" fill="none" stroke="#dcc2a4" strokeWidth={0.8} />
    </Put>
  );
}

export function Shrimp({ c = "#f5814f", d = "#c9501f", ...at }: At & Tone) {
  return (
    <Put {...at}>
      <path d="M5 4.5 9 3.2 8 7.5Z" fill={d} />
      <path d="M4.4 -4.4A5.6 5.6 0 1 0 4.6 5" fill="none" stroke={d} strokeWidth={5} strokeLinecap="round" />
      <path d="M4.2 -4.8A5.6 5.6 0 1 0 4 4.6" fill="none" stroke={c} strokeWidth={3.8} strokeLinecap="round" />
      <path d="M-.6 -7.4 -.2 -4M-5.4 -4 -2.6 -2.2M-6.6 1 -3.4 .6M-3.6 5.4 -1.8 2.8" stroke={d} strokeWidth={0.9} />
      <circle cx={4.6} cy={-5.2} r={0.8} fill="#22252d" />
    </Put>
  );
}

/** Half of a boiled egg. */
export function Egg({ c = "#ffffff", d = "#cdd5de", ...at }: At & Tone) {
  return (
    <Put {...at}>
      <ellipse cy={0.9} rx={5.6} ry={4.4} fill={d} />
      <ellipse rx={5.6} ry={4.2} fill={c} />
      <ellipse cx={0.3} cy={0.1} rx={3} ry={2.5} fill="#f6a821" />
      <ellipse cx={-0.5} cy={-0.6} rx={1.1} ry={0.7} fill="#ffd27a" />
    </Put>
  );
}

/** A boiled egg in one piece, in the colour of its sauce. */
export function WholeEgg({ c = "#b5763a", d = "#80491c", ...at }: At & Tone) {
  return (
    <Put {...at}>
      <ellipse rx={5.8} ry={4.9} fill={d} />
      <ellipse cx={-0.5} cy={-0.7} rx={5.1} ry={4} fill={c} />
      <ellipse cx={-2} cy={-2} rx={1.7} ry={1} fill="#fff" opacity={0.5} />
    </Put>
  );
}

export function FriedEgg(at: At) {
  return (
    <Put {...at}>
      <path d="M-10.5 1Q-11 -3.5 -6 -3.6T1 -5Q7 -6 9 -2.5T8.5 3 1 4.8 -6 4.4 -10.5 1Z" fill="#e2b877" />
      <path d="M-9.6 .6Q-9.8 -2.9 -5.6 -3T1 -4.3Q6.3 -5 8.1 -2.2T7.6 2.3 1 3.9 -5.6 3.5 -9.6 .6Z" fill="#fff" />
      <ellipse cx={-0.5} cy={-0.8} rx={3.9} ry={2.8} fill="#f6a821" />
      <ellipse cx={-1.7} cy={-1.7} rx={1.3} ry={0.7} fill="#ffdc94" />
    </Put>
  );
}

export function Tofu({ c = "#f0c069", d = "#c48a34", side = "#fbf1d6", ...at }: At & Tone & { side?: string }) {
  return (
    <Put {...at}>
      <path d="M-6 -2 0 -5 6 -2V3L0 6.2-6 3Z" fill={side} />
      <path d="M0 1V6.2L6 3V-2Z" fill={d} opacity={0.55} />
      <path d="M-6 -2 0 -5 6 -2 0 1Z" fill={c} />
      <path d="M-6 -2V3L0 6.2 6 3V-2" fill="none" stroke={d} strokeWidth={0.9} strokeLinejoin="round" />
    </Put>
  );
}

/** Stands on its y. */
export function Noodles({ c = "#f2b632", d = "#c07f10", ...at }: At & Tone) {
  return (
    <Put {...at}>
      <path d="M-15 0Q-14 -12 0 -12.5T15 0Q8 3.4 0 3.4T-15 0Z" fill={d} />
      <g fill="none" stroke={c} strokeWidth={2.1} strokeLinecap="round">
        <path d="M-13 .5Q-12 -10 -1 -10.5T12.5 -1" />
        <path d="M-9.5 1.5Q-9 -6.5 0 -7T9.5 1" />
        <path d="M-5.5 2Q-5 -3 0 -3.4T6 2" />
        <path d="M-13.5 -2Q-4 3 2 -4T13 -3.5M-8 -9Q0 -3 9 -8" />
      </g>
    </Put>
  );
}

export function Sprouts(at: At) {
  return (
    <Put {...at}>
      <g fill="none" stroke="#c9bf97" strokeWidth={2.3} strokeLinecap="round">
        <path d="M-8 3Q-4 -3 0 1T7 -2M-6 -2Q-1 -6 3 -2T8 3M-4 5Q1 1 6 5" />
      </g>
      <g fill="none" stroke="#fffdf2" strokeWidth={1.5} strokeLinecap="round">
        <path d="M-8 3Q-4 -3 0 1T7 -2M-6 -2Q-1 -6 3 -2T8 3M-4 5Q1 1 6 5" />
      </g>
      <g fill="#e9c53c">
        <ellipse cx={-8.3} cy={3.3} rx={1.7} ry={1.2} />
        <ellipse cx={7.5} cy={-2.4} rx={1.7} ry={1.2} />
        <ellipse cx={-6.3} cy={-2.3} rx={1.7} ry={1.2} />
        <ellipse cx={6.5} cy={5.2} rx={1.7} ry={1.2} />
      </g>
    </Put>
  );
}

export function Greens({ c = "#56a63c", d = "#2f7427", ...at }: At & Tone) {
  return (
    <Put {...at}>
      <path d="M-9 3Q-12 -3 -6 -4.5 -5 -9 0 -7.5 5 -9.5 6.5 -5 12 -4 9 2.5 5 6 0 4.5-5 6.5-9 3Z" fill={d} />
      <path d="M-8 1.5Q-10 -3 -5.5 -3.8-4.5 -7.8 0 -6.4 4.6 -8 5.8 -4.2 10 -3.4 8 1 4 3.6 0 2.4-4.5 4-8 1.5Z" fill={c} />
      <path d="M-5.5 1Q-4 -2 -2.5 -4.5M1 1.5Q1.5 -2 3 -5M5 .5Q6 -1 6.8 -2" fill="none" stroke="#a5d98c" strokeWidth={0.9} strokeLinecap="round" />
    </Put>
  );
}

/** One leaf, of basil or lime. */
export function Sprig({ c = "#3f8f35", ...at }: At & { c?: string }) {
  return (
    <Put {...at}>
      <path d="M-5 0Q0 -4.6 5 0Q0 4.6 -5 0Z" fill={c} />
      <path d="M-5 0H3.5" stroke="#a5d98c" strokeWidth={0.7} />
    </Put>
  );
}

export function Chilli({ c = "#d9281e", ...at }: At & { c?: string }) {
  return (
    <Put {...at}>
      <path d="M-5 -1.6Q-2.5 -3.2 0 -1.4T6.5 2.2Q1 3.6 -2.4 1.9T-5 -1.6Z" fill={c} />
      <path d="M-4.6 -1.7 -7 -3.2" stroke="#3f8f35" strokeWidth={1.4} strokeLinecap="round" />
    </Put>
  );
}

/** Small things that are strewn over a dish. */
export function Bits({ c, at, w = 1.5, h = 0.8 }: { c: string; at: Points; w?: number; h?: number }) {
  return (
    <g fill={c}>
      {at.map(([x, y]) => (
        <ellipse key={`${x} ${y}`} cx={x} cy={y} rx={w} ry={h} transform={`rotate(${Math.round(x * 47 + y * 29) % 180} ${x} ${y})`} />
      ))}
    </g>
  );
}

/** A pool of sauce, twice as wide as it is high. */
export function Sauce({ c, d, ...at }: At & { c: string; d?: string }) {
  return (
    <Put {...at}>
      {d && <path d="M-10.4 .6C-10.8 -4 -5.4 -4.4 -2 -3.6 2 -4.8 10 -4 10.4 .4 10.8 4.4 5.4 5.4 1 4.9 -3.6 5.8 -10 5 -10.4 .6Z" fill={d} />}
      <path d="M-10.4 -.4C-10.8 -5 -5.4 -5.4 -2 -4.6 2 -5.8 10 -5 10.4 -.6 10.8 3.2 5.4 4 1 3.5 -3.6 4.4 -10 3.8 -10.4 -.4Z" fill={c} />
      <path d="M-6.5 -1.8Q-4 -3.2 -1 -3" fill="none" stroke="#fff" strokeWidth={0.9} strokeLinecap="round" opacity={0.4} />
    </Put>
  );
}

export function Cracker({ c = "#ffe3b0", d = "#dba95d", ...at }: At & Tone) {
  return (
    <Put {...at}>
      <path d="M-8 1Q-9 -4 -4.5 -5.5T3 -6 8 -1.5 5 5 -2 5.6 -8 1Z" fill={d} />
      <path d="M-7.6 .2Q-8.2 -4.2 -4.2 -5.4T2.8 -5.8 7.3 -1.8 4.6 4 -2 4.6 -7.6 .2Z" fill={c} />
      <path d="M-4.5 -1.5Q-3 -4 -1 -2.5T2 -3.5M-3 2Q-1 0 1 1.5T5 0" fill="none" stroke={d} strokeWidth={1} strokeLinecap="round" />
    </Put>
  );
}

export function Lime(at: At) {
  return (
    <Put {...at}>
      <circle r={4.6} fill="#4f9a36" />
      <circle r={3.8} fill="#eef7cf" />
      <circle r={3} fill="#b9dd6b" />
      <path d="M0 -3V3M-2.6 -1.5 2.6 1.5M-2.6 1.5 2.6 -1.5" stroke="#eef7cf" strokeWidth={0.7} />
    </Put>
  );
}

export function Tomato(at: At) {
  return (
    <Put {...at}>
      <ellipse cy={0.5} rx={5} ry={4.3} fill="#a91d14" />
      <ellipse rx={5} ry={4.1} fill="#e2402c" />
      <ellipse rx={3.6} ry={2.8} fill="#f4836a" />
      <path d="M0 -2.8V2.8M-3.6 0H3.6" stroke="#e2402c" strokeWidth={1.1} />
      <g fill="#ffe2a6">
        <circle cx={-1.7} cy={-1.2} r={0.5} />
        <circle cx={1.7} cy={-1.2} r={0.5} />
        <circle cx={-1.7} cy={1.3} r={0.5} />
        <circle cx={1.7} cy={1.3} r={0.5} />
      </g>
    </Put>
  );
}

export function Cucumber(at: At) {
  return (
    <Put {...at}>
      <ellipse cy={0.5} rx={4.4} ry={3.7} fill="#2f7427" />
      <ellipse rx={4.4} ry={3.5} fill="#4f9a36" />
      <ellipse rx={3.6} ry={2.7} fill="#dff0bd" />
      <g fill="#a9cf78">
        <circle cx={-1.3} cy={-0.5} r={0.5} />
        <circle cx={1.3} cy={-0.5} r={0.5} />
        <circle cy={1.1} r={0.5} />
      </g>
    </Put>
  );
}

/** From left to right, with its handle on the right. */
export function Satay({ c = "#8a4a22", d = "#56290f", ...at }: At & Tone) {
  return (
    <Put {...at}>
      <path d="M-23 0H25" stroke="#d3a55f" strokeWidth={1.7} strokeLinecap="round" />
      {[-15, -6.5, 2].map((x) => (
        <g key={x}>
          <rect x={x - 4} y={-3.6} width={8} height={7.6} rx={2.6} fill={d} />
          <rect x={x - 4} y={-3.8} width={8} height={6} rx={2.6} fill={c} />
          <path d={`M${x - 2} -2H${x + 1}`} stroke="#fff" strokeWidth={1} strokeLinecap="round" opacity={0.35} />
        </g>
      ))}
    </Put>
  );
}
