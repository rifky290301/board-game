import type { Chef } from "@kj/game/restaurant";
import type { ReactNode, SVGProps } from "react";
import { Dressed, LOOKS } from "./chefs";

type Point = readonly [number, number];

/** From the shoulder over the elbow to the hand. The edge keeps it apart from the clothes behind it. */
function Arm({
  chef,
  joints,
  sleeve,
  edge,
  long = false,
  seam = true,
  width = 13,
}: {
  chef: Chef;
  joints: readonly [Point, Point, Point];
  sleeve: string;
  edge: string;
  /** With the sleeve down to the wrist instead of the elbow. */
  long?: boolean;
  /** Something of another colour is worn over the shoulder, such as a vest. */
  seam?: boolean;
  width?: number;
}) {
  const { skin } = LOOKS[chef];
  const [shoulder, elbow, hand] = joints;
  const whole = `M${shoulder}L${elbow}L${hand}`;
  const upper = `M${shoulder}L${elbow}`;
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={long ? whole : upper} stroke={edge} strokeWidth={width + 2} />
      <path d={whole} stroke={long ? sleeve : skin} strokeWidth={long ? width - 1 : width - 3.5} />
      <path d={upper} stroke={sleeve} strokeWidth={width} />
      {seam && <circle cx={shoulder[0] + (shoulder[0] < 32 ? 2.5 : -2.5)} cy={shoulder[1] - 0.5} r={width / 2} fill={sleeve} />}
      <circle cx={hand[0]} cy={hand[1]} r={6} fill={skin} />
    </g>
  );
}

const STRAIGHT = "M7 116Q10 92 7 72Q3 52 22 48L32 52 42 48Q61 52 57 72Q54 92 57 116Z";
const WAIST = "M6 116Q16 94 11 76Q3 52 22 48L32 52 42 48Q61 52 53 76Q48 94 58 116Z";

const LEFT: Point = [12, 58];
const RIGHT: Point = [52, 58];

interface Figure {
  behind?: ReactNode;
  clothes: ReactNode;
  /** Arms and what they hold, in front of the face too. */
  front?: ReactNode;
}

/** What everyone does with their hands says as much about them as the face. */
const FIGURES: Record<Chef, Figure> = {
  // One hand on the hip, and the other shows you the door.
  evict: {
    clothes: (
      <g>
        <path d={WAIST} fill="#a3243b" />
        <path d="M22 48 32 74 42 48 46 50 35 80V98H29V80L18 50Z" fill="#f6d9a0" />
        <path d="M8 108Q14 97 15 94H49Q50 97 56 108L58 118H6Z" fill="#6b3a1c" />
        <path d="M14 93H50L51 99H13Z" fill="#f4b731" />
        <g fill="#e2b06a">
          {[14, 26, 38, 50].map((x) => (
            <path key={x} d={`M${x} 103 ${x + 4} 108 ${x} 113 ${x - 4} 108Z`} />
          ))}
        </g>
        <g fill="#f4b731">
          <circle cx={32} cy={80} r={1.7} />
          <circle cx={32} cy={88} r={1.7} />
        </g>
      </g>
    ),
    front: (
      <g>
        <Arm chef="evict" joints={[LEFT, [-6, 78], [13, 93]]} sleeve="#a3243b" edge="#7c1629" long />
        <g transform="rotate(12 72 46)">
          <rect x={70} y={22} width={4} height={34} rx={2} fill="#6b4426" />
          <rect x={64.5} y={-1} width={15} height={25} rx={4} fill="#b9c2cc" />
          <path d="M68.5 4V19M72 4V19M75.5 4V19" stroke="#7d8894" strokeWidth={1.6} strokeLinecap="round" />
        </g>
        <Arm chef="evict" joints={[RIGHT, [71, 72], [71, 50]]} sleeve="#a3243b" edge="#7c1629" long />
      </g>
    ),
  },
  // A fan, because other people make the air so warm.
  surcharge: {
    clothes: (
      <g>
        <path d={WAIST} fill="#6d2a7c" />
        <path d="M20 48.5 32 78 44 48.5Z" fill="#f6e6fa" />
        <path d="M20 48.5 32 78V84L12 58ZM44 48.5 32 78V84L52 58Z" fill="#561f63" />
        <path d="M14 92H50V98H14Z" fill="#f4b731" />
        <rect x={27} y={90.5} width={10} height={9} rx={2} fill="#fff3c2" />
        <g fill="#fff" stroke="#cdbad3" strokeWidth={0.6}>
          {[[21, 50], [23, 54], [26, 57.5], [30, 59.5], [34, 59.5], [38, 57.5], [41, 54], [43, 50]].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r={2.5} />
          ))}
        </g>
        <path d="M49 66 51 70 55 70.5 52 73.5 52.8 77.5 49 75.5 45.2 77.5 46 73.5 43 70.5 47 70Z" fill="#f4b731" />
      </g>
    ),
    front: (
      <g>
        <Arm chef="surcharge" joints={[LEFT, [-6, 78], [13, 94]]} sleeve="#6d2a7c" edge="#4d1959" long />
        <g transform="rotate(16 69 66)">
          <path d="M69 68 46 50A29 29 0 0 1 92 50Z" fill="#e0548f" />
          <path d="M69 68 50.5 53.5A23.5 23.5 0 0 1 87.5 53.5Z" fill="#f9c5d8" />
          <path d="M69 68 46 50M69 68 53 42.5M69 68 63 39M69 68 75 39M69 68 85 42.5M69 68 92 50" stroke="#a3245e" strokeWidth={1.3} />
        </g>
        <Arm chef="surcharge" joints={[RIGHT, [67, 82], [68, 68]]} sleeve="#6d2a7c" edge="#4d1959" long />
        <circle cx={66} cy={70} r={1.8} fill="#f4b731" />
      </g>
    ),
  },
  // Would rather talk about his arms.
  meatForVegetables: {
    clothes: (
      <g>
        <path d="M6 116Q12 92 5 74Q0 50 20 46L32 50 44 46Q64 50 59 74Q52 92 58 116Z" fill="#a86a3e" />
        <path d="M15 48 23 46Q24 60 32 62T41 46L49 48Q47 66 55 78Q52 92 57 116H7Q12 92 9 78Q17 66 15 48Z" fill="#fff" />
        <path d="M17 76Q25 82 32 76Q39 82 47 76" fill="none" stroke="#cdd5de" strokeWidth={1.8} strokeLinecap="round" />
        <path d="M9 100H55L58 118H6Z" fill="#b3262c" />
        <path d="M8.5 106H56M16 100 15 118M28 100V118M40 100V118M50 100 51 118" stroke="#f3e2c0" strokeWidth={1.5} />
        <path d="M8 96H56V102H8Z" fill="#8d1a20" />
      </g>
    ),
    front: (
      <g strokeLinecap="round" strokeLinejoin="round">
        {[1, -1].map((side) => (
          <g key={side} transform={side < 0 ? "translate(64 0) scale(-1 1)" : undefined}>
            <path d="M8 61-15 64-8 38" fill="none" stroke="#8a522c" strokeWidth={17} />
            <path d="M8 61-15 64-8 38" fill="none" stroke="#a86a3e" strokeWidth={15} />
            <ellipse cx={-2} cy={53.5} rx={9.5} ry={8} fill="#b97a4b" />
            <path d="M-10 57Q-3 64 7 57" fill="none" stroke="#8a522c" strokeWidth={1.6} />
            <path d="M-15.5 45-1.5 41" stroke="#dd2c22" strokeWidth={4.5} />
            <rect x={-14.5} y={23.5} width={16} height={15} rx={6.5} fill="#b97a4b" />
            <path d="M-5 27.5H0M-5 31H1M-5 34.5H0" fill="none" stroke="#8a522c" strokeWidth={1.4} />
          </g>
        ))}
      </g>
    ),
  },
  // It is all too much again.
  swap: {
    clothes: (
      <g>
        <path d={WAIST} fill="#ef5d86" />
        <path d="M20 48Q32 66 44 48L49 51Q32 80 15 51Z" fill="#ffd9e2" />
        <path d="M14 92H50V98H14Z" fill="#b8325b" />
        <g fill="#ffd9e2">
          {[[16, 82], [44, 80], [32, 86], [18, 106], [32, 110], [46, 106]].map(([x, y]) => (
            <circle key={`${x} ${y}`} cx={x} cy={y} r={2} />
          ))}
        </g>
      </g>
    ),
    front: (
      <g>
        <path d="M24 74 14 84 20 98 27 90 35 98 36 82Z" fill="#fff" />
        <path d="M24 76 21 92M28 77 32 92" stroke="#d3dbe6" strokeWidth={1.4} strokeLinecap="round" />
        <Arm chef="swap" joints={[LEFT, [-3, 82], [25, 76]]} sleeve="#ef5d86" edge="#c53d66" />
        <Arm chef="swap" joints={[RIGHT, [75, 46], [47, 19]]} sleeve="#ef5d86" edge="#c53d66" />
        <path d="M43 15 37.5 18M43 19 37 21.5M44.5 22.5 39.5 25" stroke="#dca477" strokeWidth={3.6} strokeLinecap="round" />
      </g>
    ),
  },
  // Straight from the field.
  vegetablesForMeat: {
    clothes: (
      <g>
        <path d={STRAIGHT} fill="#f3ead2" />
        <path d="M17 50 23 48 24 66H40L41 48 47 50 48 72Q50 96 55 116H9Q14 96 16 72Z" fill="#3b8f3f" />
        <path d="M24 66H40V80H24Z" fill="#2f7a34" />
        <circle cx={22} cy={64} r={2} fill="#f4c33a" />
        <circle cx={42} cy={64} r={2} fill="#f4c33a" />
      </g>
    ),
    front: (
      <g>
        <path d="M16 90Q8 72 17 66Q20 72 23 67Q29 72 26 90Z" fill="#4caf50" />
        <path d="M18 88Q15 78 17 70M22 88Q22 78 22 71" stroke="#2f7a34" strokeWidth={1.3} fill="none" strokeLinecap="round" />
        <path d="M29 92 30 72Q33 67 36 72L37 92Z" fill="#f08a24" />
        <path d="M33 71 29 62M33 71V60M33 71 37.5 62" stroke="#3f9a43" strokeWidth={2.2} strokeLinecap="round" />
        <circle cx={43} cy={84} r={7.5} fill="#e0392b" />
        <path d="M43 77 39 75M43 77 47 75M43 77V73" stroke="#2f7a34" strokeWidth={1.7} strokeLinecap="round" />
        <path d="M8 89H56L51 112Q32 117 13 112Z" fill="#c98d3f" />
        <path d="M10 95.5H54M11.5 102H52.5M13 108H51" stroke="#8f5f22" strokeWidth={1.4} />
        <path d="M18 90 20 113M27 90 28 114M37 90 36 114M46 90 44 113" stroke="#a87229" strokeWidth={1.4} />
        <rect x={6} y={86.5} width={52} height={5} rx={2.5} fill="#a87229" />
        <Arm chef="vegetablesForMeat" joints={[LEFT, [-3, 82], [9, 99]]} sleeve="#f3ead2" edge="#cfc19a" />
        <Arm chef="vegetablesForMeat" joints={[RIGHT, [67, 82], [55, 99]]} sleeve="#f3ead2" edge="#cfc19a" />
      </g>
    ),
  },
  // Salutes, and then takes your ingredients.
  requisition: {
    clothes: (
      <g>
        <path d={STRAIGHT} fill="#55683a" />
        <path d="M22 48 32 60 42 48 47 50 37 68 32 62 27 68 17 50Z" fill="#3f4f2a" />
        <path d="M30.5 61H33.5L35.5 84 32 88 28.5 84Z" fill="#2c2f1f" />
        <path d="M32 88V98" stroke="#3f4f2a" strokeWidth={1.4} />
        <rect x={12} y={70} width={12} height={12} rx={1.5} fill="#4a5c31" />
        <path d="M12 74H24" stroke="#3f4f2a" strokeWidth={1.4} />
        <g>
          <path d="M40 68H45V74H40ZM46.5 68H51.5V74H46.5Z" fill="#d6402f" />
          <path d="M41.7 68H43.3V74H41.7ZM48.2 68H49.8V74H48.2Z" fill="#fff" />
          <circle cx={42.5} cy={77.5} r={3} fill="#f4b731" />
          <circle cx={49} cy={77.5} r={3} fill="#f4b731" />
        </g>
        <path d="M9 98H55V105H9Z" fill="#2c2418" />
        <rect x={26.5} y={96.5} width={11} height={10} rx={1.5} fill="#f4b731" />
        <rect x={29.5} y={99} width={5} height={5} fill="#2c2418" />
      </g>
    ),
    front: (
      <g>
        <Arm chef="requisition" joints={[LEFT, [2, 82], [7, 106]]} sleeve="#55683a" edge="#3b4a26" long />
        <Arm chef="requisition" joints={[RIGHT, [78, 52], [53, 26]]} sleeve="#55683a" edge="#3b4a26" long />
        <path d="M53 26 42.5 18.5M54 23.5 44 15.5" stroke="#bb8051" strokeWidth={5} strokeLinecap="round" />
        <path d="M6 53 17 50.5 18.5 55 7.5 58.5ZM58 53 47 50.5 45.5 55 56.5 58.5Z" fill="#f4b731" />
      </g>
    ),
  },
  // Knows every seller by name.
  shelfAnywhere: {
    clothes: (
      <g>
        <path d={STRAIGHT} fill="#fff" />
        <path d="M17 66H47M16 76H48M16 86H48M15 96H49M14 106H50" stroke="#d6402f" strokeWidth={4} />
        <path d="M7 116Q10 92 7 72Q3 52 22 48Q25 84 20 116ZM57 116Q54 92 57 72Q61 52 42 48Q39 84 44 116Z" fill="#35618e" />
        <path d="M22 48Q25 84 20 116M42 48Q39 84 44 116" stroke="#244a70" strokeWidth={1.8} fill="none" />
      </g>
    ),
    front: (
      <g>
        <Arm chef="shelfAnywhere" joints={[LEFT, [-9, 72], [-12, 49]]} sleeve="#35618e" edge="#244a70" />
        <path d="M-16 45 -18 38M-12.5 44V36M-9 45 -7 38M-7 49 -2.5 46" stroke="#a5683d" strokeWidth={3.5} strokeLinecap="round" />
        <path d="M50 94Q50 78 62 78T76 94" fill="none" stroke="#8f5f22" strokeWidth={3} />
        <path d="M62 92Q58 82 64 80Q68 84 67 92ZM68 92Q70 82 76 84Q77 90 73 93Z" fill="#4caf50" />
        <circle cx={54.5} cy={91} r={4.5} fill="#e0392b" />
        <path d="M46 93H80L76 113Q63 117 50 113Z" fill="#dba94c" />
        <path d="M47 99H79M48.5 105H77.5M49.5 111H76.5M54 94 56 114M63 94V115M72 94 70 114" stroke="#96671d" strokeWidth={1.3} />
        <rect x={44.5} y={91} width={37} height={4.5} rx={2.2} fill="#96671d" />
        <Arm chef="shelfAnywhere" joints={[RIGHT, [67, 74], [61, 79]]} sleeve="#35618e" edge="#244a70" />
      </g>
    ),
  },
  // Two hands are not enough.
  blockCounters: {
    clothes: (
      <g>
        <path d={STRAIGHT} fill="#f08a24" />
        <path d="M11 54Q22 46 32 54Q42 46 53 54Q50 80 30 82T11 54Z" fill="#0f8376" />
        <path d="M18 56Q26 70 46 70M16 62Q24 75 40 77" fill="none" stroke="#0a6157" strokeWidth={1.7} strokeLinecap="round" />
        <g fill="#ffd28a">
          {[[16, 92], [28, 98], [40, 92], [50, 100], [18, 108], [40, 109]].map(([x, y]) => (
            <path key={`${x} ${y}`} d={`M${x} ${y - 3.5}L${x + 3} ${y}L${x} ${y + 3.5}L${x - 3} ${y}Z`} />
          ))}
        </g>
      </g>
    ),
    front: (
      <g>
        <path d="M-17 92Q-15 78 -9 78T-1 92" fill="none" stroke="#b3262c" strokeWidth={2.6} />
        <path d="M-14 92Q-20 78 -15 72Q-11 78 -10 92Z" fill="#4caf50" />
        <path d="M-7 92 -4 74Q-1 72 0 76L0 92Z" fill="#e5b066" />
        <path d="M-22 90H4L6 116H-24Z" fill="#e0452b" />
        <path d="M-17 90H-12L-13 116H-19ZM-6 90H-1L1 116H-5Z" fill="#fff" />
        <path d="M65 92Q67 78 73 78T81 92" fill="none" stroke="#1f5fae" strokeWidth={2.6} />
        <circle cx={68} cy={88} r={5} fill="#f4b731" />
        <circle cx={77} cy={87} r={6} fill="#e0392b" />
        <path d="M60 90H86L88 116H58Z" fill="#2f74c4" />
        <path d="M73 96Q80 96 80 103T73 110T66 103T73 96Z" fill="#fff" />
        <path d="M70 103 72.5 105.5 76.5 100.5" fill="none" stroke="#2f74c4" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        <Arm chef="blockCounters" joints={[LEFT, [-4, 68], [-9, 79]]} sleeve="#f08a24" edge="#c76a10" long />
        <Arm chef="blockCounters" joints={[RIGHT, [68, 68], [73, 79]]} sleeve="#f08a24" edge="#c76a10" long />
      </g>
    ),
  },
  // Cuts once.
  butcher: {
    clothes: (
      <g>
        <path d={WAIST} fill="#4a5a68" />
        <path d="M21 48.5 24 48 25 62H39L40 48 43 48.5 46 80Q50 100 53 116H11Q14 100 18 80Z" fill="#fff" />
        <path d="M14 90H50V94H14Z" fill="#d3dbe2" />
        <path d="M21 99H43V112Q32 115 21 112Z" fill="#eef2f5" />
        <path d="M21 99H43" stroke="#c3ccd4" strokeWidth={1.6} />
        <path d="M26 72Q30 68 32 73T27 79Q23 77 26 72ZM39 76Q43 76 42 81T37 81ZM40 104Q43 103 43 107T38 108Z" fill="#d6402f" />
      </g>
    ),
    front: (
      <g>
        <g transform="rotate(-10 -10 48)">
          <rect x={-12.5} y={24} width={5} height={32} rx={2.5} fill="#54331b" />
          <path d="M-20 -1Q-20 -3 -18 -3H-2V27H-14Q-20 26 -20 20Z" fill="#c9d1d9" />
          <path d="M-20 -1Q-20 -3 -18 -3H-15.5V27Q-20 26 -20 20Z" fill="#f2f5f8" />
          <circle cx={-6} cy={2} r={1.9} fill="#8b96a1" />
        </g>
        <Arm chef="butcher" joints={[LEFT, [-11, 72], [-10, 50]]} sleeve="#4a5a68" edge="#34424e" />
        <Arm chef="butcher" joints={[RIGHT, [70, 78], [51, 93]]} sleeve="#4a5a68" edge="#34424e" />
      </g>
    ),
  },
  // Has something for you.
  giveGarbage: {
    clothes: (
      <g>
        <path d={STRAIGHT} fill="#e8e2cf" />
        <path d="M21 48Q32 64 43 48L46 49.5Q32 70 18 49.5Z" fill="#c9c0a5" />
        <g fill="#a9843c">
          <path d="M16 74Q23 69 26 76T18 84Q12 81 16 74Z" />
          <circle cx={41} cy={82} r={3.6} />
          <circle cx={47} cy={88} r={2} />
          <path d="M24 98Q31 95 33 101T25 106Q21 103 24 98Z" />
        </g>
        <path d="M11 110 16 104 20 110 25 105" fill="none" stroke="#b9ae8c" strokeWidth={1.6} strokeLinecap="round" />
      </g>
    ),
    front: (
      <g>
        <Arm chef="giveGarbage" joints={[LEFT, [-11, 54], [10, 26]]} sleeve="#e8e2cf" edge="#bfb593" />
        <path d="M13.5 23.5 19 20.5M14 27 20 25.5" stroke="#bd8455" strokeWidth={3.4} strokeLinecap="round" />
        <path d="M68 76Q56 80 56 96Q56 114 72 115Q88 114 88 97Q88 80 76 76Z" fill="#2c313b" />
        <path d="M66 86Q61 92 62 101M80 84Q84 92 82 104" fill="none" stroke="#59616f" strokeWidth={2.2} strokeLinecap="round" />
        <path d="M66 71 78 71 75 78H69Z" fill="#2c313b" />
        <path d="M66 103Q70 94 78 96Q74 99 75 104L79 109 72 106 67 110Z" fill="#f4d03f" />
        <Arm chef="giveGarbage" joints={[RIGHT, [64, 76], [72, 68]]} sleeve="#e8e2cf" edge="#bfb593" />
      </g>
    ),
  },
  // Psst.
  blackMarket: {
    behind: <path d="M44 54 78 66 84 116H40Z" fill="#181a29" />,
    clothes: (
      <g>
        <path d={STRAIGHT} fill="#c9cede" />
        <path d="M29.5 57 32 54.5 34.5 57 36.5 86 32 92 27.5 86Z" fill="#a3243b" />
        <path d="M7 116Q9 92 5 72Q3 48 20 42L32 60 27 116Z" fill="#23263a" />
        <path d="M20 42 32 58 25 78 14 56Z" fill="#484d6b" />
        <path d="M44 42Q61 48 60 64L78 68 80 116H42L34 76 32 60Z" fill="#8d1f35" />
        <path d="M44 42 32 58 40 78 52 56Z" fill="#484d6b" />
        <g>
          <rect x={50} y={72} width={9} height={12.5} rx={1.5} fill="#f4b731" transform="rotate(5 54 78)" />
          <rect x={64} y={74} width={9} height={12.5} rx={1.5} fill="#5fb3d9" transform="rotate(5 68 80)" />
          <rect x={51} y={92} width={9} height={12.5} rx={1.5} fill="#6fbf73" transform="rotate(5 55 98)" />
          <rect x={66} y={94} width={9} height={12.5} rx={1.5} fill="#f6e6fa" transform="rotate(5 70 100)" />
        </g>
        <path d="M54.5 75 52.5 79H56L54 82.5M68.5 77V83.5M65.5 80.3H71.5" stroke="#23263a" strokeWidth={1.3} fill="none" strokeLinecap="round" />
      </g>
    ),
    front: (
      <g>
        <Arm chef="blackMarket" joints={[LEFT, [-2, 82], [10, 102]]} sleeve="#2a2e46" edge="#14162350" long />
        <path d="M3 99H21V118H1Z" fill="#23263a" />
        <path d="M3 100H21" stroke="#484d6b" strokeWidth={1.8} />
        <path d="M60 62 78 66 82 118" fill="none" stroke="#23263a" strokeWidth={5} strokeLinejoin="round" />
        <circle cx={80} cy={84} r={6} fill="#b57c50" />
        <path d="M76 81.5H71.5M76 85H71M76.5 88.3H72.5" stroke="#b57c50" strokeWidth={3.4} strokeLinecap="round" />
      </g>
    ),
  },
  // Left, left, a bit more. That will be two thousand.
  toll: {
    clothes: (
      <g>
        <path d={STRAIGHT} fill="#3c4450" />
        <path d="M13 52 24 47.5 32 66 40 47.5 51 52 53 76Q52 94 55 116H9Q12 94 11 76Z" fill="#f47b20" />
        <path d="M17 50.3 21.5 48.5 24 116H16ZM47 50.3 42.5 48.5 40 116H48Z" fill="#f5f08a" />
        <path d="M11 84H53L53.5 91H10.5Z" fill="#f5f08a" />
        <path d="M11 86.5H53M11 88.5H53" stroke="#cfd6dd" strokeWidth={1.2} />
        <path d="M32 66V116" stroke="#b9560d" strokeWidth={1.8} />
        <path d="M25 47Q27 62 36 63" fill="none" stroke="#dd2c22" strokeWidth={1.7} />
      </g>
    ),
    front: (
      <g>
        <Arm seam={false} chef="toll" joints={[LEFT, [-9, 74], [-10, 50]]} sleeve="#3c4450" edge="#272d37" long />
        <path d="M-14.5 47V38M-11.3 46V35.5M-8 46V35.5M-4.8 47.5V38M-4.5 52 0 47.5" stroke="#a2673e" strokeWidth={3.3} strokeLinecap="round" />
        <g transform="rotate(18 72 66)">
          <rect x={68} y={28} width={8} height={32} rx={4} fill="#ff5a3c" />
          <rect x={70} y={31} width={2.4} height={25} rx={1.2} fill="#ffc2b0" />
          <rect x={68.5} y={58} width={7} height={16} rx={2} fill="#22262e" />
        </g>
        <Arm seam={false} chef="toll" joints={[RIGHT, [66, 80], [72, 67]]} sleeve="#3c4450" edge="#272d37" long />
      </g>
    ),
  },
};

/**
 * A chef down to the hips. The picture ends at the bottom, so something has to stand in front of that.
 * A few hold something that reaches past the sides.
 */
export function ChefFigure({ chef, ...position }: { chef: Chef } & SVGProps<SVGSVGElement>) {
  const { behind, clothes, front } = FIGURES[chef];
  return (
    <svg viewBox="-26 -8 116 122" preserveAspectRatio="xMidYMax meet" overflow="visible" aria-hidden {...position}>
      {behind}
      <Dressed chef={chef}>{clothes}</Dressed>
      {front}
    </svg>
  );
}
