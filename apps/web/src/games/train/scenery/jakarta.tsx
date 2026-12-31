/** Jakarta as a picture, by day and by night. One drawing with two sets of colours. */

import { getMap } from "@kj/game/train";
import { memo, type ReactNode } from "react";
import {
  Clouds,
  CoastLights,
  Crane,
  curve,
  DAY,
  Fields,
  Island,
  Monas,
  NIGHT,
  outline,
  Plane,
  round,
  Ships,
  Streets,
  TownPicture,
  Tree,
  Waves,
  type Colors,
  type Point,
} from "./shared";
import { buildTown, type Town } from "./town";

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

/** Where the drawn sights stand; houses keep this far away. */
const SIGHTS: [x: number, y: number, room: number][] = [
  [615, 400, 46], [370, 580, 52], [430, 738, 52], [505, 862, 50], [705, 790, 46], [965, 655, 50],
  [806, 200, 44], [672, 598, 46], [693, 176, 30], [622, 204, 30], [960, 80, 40],
];

const TOWERS = new Set(["hi", "kuningan", "senayan", "menteng", "tanahabang", "monas", "pik", "pluit", "blokm", "grogol"]);
const WORKS = new Set(["pulogadung", "cakung", "marunda", "priok"]);
const GREEN = new Set(["ragunan", "babakan", "tmii", "cibubur", "lebakbulus", "halim", "bintaro", "pasarminggu"]);

const CLOUDS = [
  [120, 560, 1, -52], [560, 700, 0.8, -124], [1010, 450, 1.1, -197], [860, 890, 0.9, -172], [250, 330, 0.8, -73],
] as const;

let town: Town | null = null;
const jakartaTown = () =>
  (town ??= buildTown({
    map: getMap("jakarta"),
    outline: cityOutline,
    edge: [...coast.samples, ...limits.samples],
    lanes: [CILIWUNG, WEST_CANAL, EAST_CANAL, INNER_RING, OUTER_RING].flatMap((c) => c.samples),
    sights: SIGHTS,
    towers: TOWERS,
    works: WORKS,
    reach: Infinity,
    mix: (place) => [GREEN.has(place) ? 0.55 : 0.2, 0.85],
  }));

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
  return (
    <g aria-hidden strokeLinejoin="round" strokeLinecap="round">
      <rect x={-1200} y={-1000} width={3600} height={3000} fill={c.land} />
      <Countryside c={c} />
      <path d={`${coast.d}V-1000H-1200Z`} fill={c.sea} />
      <path d={coast.d} fill="none" stroke={c.shallow} strokeWidth={26} />
      <path d={CITY} fill={c.city} />
      <Streets id="city-shape" shape={CITY} c={c} />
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

      <TownPicture town={jakartaTown()} c={c} night={night} />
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
      {!night && <Clouds at={CLOUDS} />}
    </g>
  );
});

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
  return <Fields c={c} fields={fields} trees={trees} />;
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
      <Waves c={c} at={waves} />
      {night && <CoastLights d={coast.d} />}
      <Island c={c} x={66} y={64} />
      <Island c={c} x={404} y={60} size={0.8} />
      <Island c={c} x={1204} y={62} />
      <Ships c={c} night={night} />
    </>
  );
}

function Sights({ c, night }: { c: Colors; night: boolean }) {
  const at = (x: number, y: number, art: ReactNode, size = 1) => (
    <g transform={`translate(${x} ${y})${size === 1 ? "" : ` scale(${size})`}`}>{art}</g>
  );
  const line = outline(c, night);
  const lit = { fill: c.window, opacity: night ? 1 : 0.8 };
  return (
    <>
      {/* Monas */}
      {at(615, 428, <Monas c={c} night={night} />)}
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
      {at(942, 96, <Crane c={c} night={night} box={c.boxes[0]} />)}
      {at(976, 96, <Crane c={c} night={night} box={c.boxes[2]} />)}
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
      {at(966, 660, <Plane c={c} night={night} />)}
    </>
  );
}
