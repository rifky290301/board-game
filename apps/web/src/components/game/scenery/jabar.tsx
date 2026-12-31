/** West Java as a picture, by day and by night: two seas, volcanoes, lakes and rice fields. */

import { getMap } from "@kj/game";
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
  Palm,
  Plane,
  Ships,
  Streets,
  TownPicture,
  Tree,
  Waves,
  type Colors,
  type Point,
} from "./shared";
import { buildTown, type Town } from "./town";

/** The Java Sea, from Jakarta's bay to the bend below Cirebon. */
const NORTH_SHORE: Point[] = [
  [285, 106], [330, 92], [372, 80], [404, 58], [452, 50], [510, 53], [560, 66], [630, 82], [690, 97], [726, 104],
  [772, 98], [830, 92], [868, 70], [914, 60], [950, 78], [975, 120], [986, 162], [1006, 206], [1040, 246],
  [1074, 290], [1096, 334], [1124, 358],
];
/** The Indian Ocean, from the border with Banten to the lagoon behind Pangandaran. */
const SOUTH_SHORE: Point[] = [
  [28, 498], [54, 516], [58, 558], [44, 600], [32, 642], [38, 692], [62, 732], [82, 780], [110, 822], [150, 843],
  [232, 838], [330, 826], [420, 822], [510, 848], [580, 884], [640, 893], [720, 900], [790, 913], [880, 903],
  [960, 889], [1002, 888], [1028, 902], [1040, 934], [1062, 940], [1082, 912], [1092, 886], [1128, 874],
];
const NORTH: Point[] = [
  [-1200, 60], [-300, 72], [-60, 86], [60, 96], [150, 114], [230, 122], ...NORTH_SHORE,
  [1200, 378], [1300, 372], [1500, 366], [2400, 360],
];
const SOUTH: Point[] = [
  [-1200, 452], [-400, 478], [-120, 490], ...SOUTH_SHORE, [1200, 884], [1400, 900], [2400, 920],
];
const EAST_BORDER: Point[] = [
  [1150, 402], [1160, 470], [1142, 540], [1172, 606], [1177, 680], [1168, 760], [1138, 824],
];
const WEST_BORDER: Point[] = [
  [62, 440], [76, 382], [96, 332], [86, 290], [106, 236], [124, 206], [168, 197], [216, 202], [260, 196], [268, 150],
];

const north = curve(NORTH);
const south = curve(SOUTH);
const provinceOutline = [...NORTH_SHORE, ...EAST_BORDER, ...SOUTH_SHORE.toReversed(), ...WEST_BORDER];
const province = curve(provinceOutline, true);

const HIGHLANDS = curve(
  [
    [120, 470], [150, 380], [252, 398], [380, 404], [470, 398], [600, 352], [700, 372], [800, 420], [890, 470],
    [980, 372], [1070, 430], [1064, 560], [980, 616], [900, 690], [800, 712], [700, 780], [560, 770], [440, 716],
    [330, 720], [220, 690], [140, 590],
  ],
  true,
).d;

const CITARUM = curve([
  [716, 590], [650, 582], [570, 588], [476, 562], [428, 520], [444, 444], [486, 398], [500, 352], [512, 292],
  [424, 288], [392, 224], [410, 160], [398, 110], [402, 58],
]);
const CIMANUK = curve([
  [736, 664], [790, 588], [812, 544], [834, 506], [850, 470], [872, 400], [896, 350], [906, 296], [882, 240],
  [870, 190], [862, 130], [866, 70],
]);
const CITANDUY = curve([
  [936, 604], [948, 648], [962, 704], [1012, 726], [1072, 748], [1118, 770], [1128, 820], [1128, 874],
]);
const CIMANDIRI = curve([[336, 548], [270, 562], [200, 556], [128, 580], [57, 556]]);
const CIBUNI = curve([[424, 600], [372, 672], [336, 752], [330, 826]]);
const RIVERS = [CITARUM, CIMANUK, CITANDUY, CIMANDIRI, CIBUNI];

const COAST_ROAD = curve([
  [-400, 130], [60, 172], [262, 182], [345, 214], [440, 278], [540, 286], [640, 262], [740, 236], [816, 282],
  [900, 352], [980, 388], [1050, 390], [1130, 412], [1300, 424], [1700, 430],
]);
const HILL_ROAD = curve([
  [512, 286], [544, 368], [524, 432], [560, 480], [630, 496], [704, 484], [752, 466], [818, 404], [858, 352],
]);
const BOGOR_ROAD = curve([[250, 183], [262, 262], [222, 330], [226, 420], [264, 520], [320, 512], [420, 480], [520, 470]]);
const ROADS = [COAST_ROAD, HILL_ROAD, BOGOR_ROAD];

const LAKES = {
  jatiluhur: "M474 372Q484 354 502 360Q520 358 522 372Q512 380 510 392Q494 398 490 384Q476 386 474 372Z",
  jatigede: "M806 512Q818 492 836 500Q858 494 862 510Q854 524 838 520Q818 530 806 512Z",
};

const VOLCANOES: [x: number, y: number, width: number, height: number, smoke?: boolean][] = [
  [186, 454, 58, 36], [250, 450, 42, 28], [569, 389, 46, 31], [1003, 448, 84, 50], [853, 650, 54, 34, true],
];

/** Where the drawn sights stand; houses keep this far away. */
const SIGHTS: [x: number, y: number, room: number][] = [
  ...VOLCANOES.map(([x, y, w, h]): [number, number, number] => [x, y - h / 2, w * 0.55]),
  [236, 334, 26], [380, 418, 36], [600, 236, 48], [594, 624, 36], [503, 684, 32], [686, 638, 28], [290, 616, 38],
  [152, 656, 30], [104, 792, 26], [832, 216, 44], [930, 266, 32], [498, 376, 32], [834, 510, 34], [788, 92, 34],
  [1062, 916, 30], [296, 820, 20], [462, 824, 20],
];

const PADDIES: [number, number, number, number][] = [
  [396, 130, 60, 40], [530, 170, 76, 44], [610, 150, 60, 36], [652, 208, 56, 34], [540, 236, 50, 34], [398, 244, 44, 30],
  [800, 146, 56, 40], [772, 262, 60, 36], [930, 214, 44, 34], [960, 320, 60, 28], [866, 246, 40, 30], [650, 130, 44, 30],
  [1020, 372, 50, 30], [390, 322, 40, 26], [700, 740, 60, 34], [940, 770, 70, 36], [1010, 800, 54, 30], [560, 780, 50, 30],
  [250, 760, 60, 34], [330, 690, 50, 30], [1050, 600, 40, 26], [930, 850, 44, 24],
];
/** Outside the province. */
const FIELDS: [number, number, number, number][] = [
  [-60, 180, 80, 50], [30, 250, 60, 44], [-40, 330, 90, 50], [20, 410, 60, 40], [-150, 260, 80, 60], [-160, 420, 90, 44],
  [1210, 440, 70, 44], [1250, 560, 80, 60], [1220, 680, 60, 50], [1290, 760, 90, 50], [1200, 820, 60, 34], [1330, 480, 70, 60],
  [1350, 640, 60, 70], [-260, 180, 90, 60], [-270, 360, 80, 70],
];
const TREES: Point[] = [
  [56, 200], [16, 300], [52, 356], [30, 460], [-20, 240], [-20, 420], [-100, 300], [70, 280], [1190, 500], [1200, 620],
  [1190, 746], [1240, 500], [1250, 640], [1246, 830], [1300, 560], [1320, 700], [1180, 410], [-90, 440], [-200, 320],
];
const WAVES: Point[] = [
  [20, 40], [96, 60], [250, 60], [330, 30], [560, 30], [664, 48], [730, 60], [800, 30], [1000, 40], [1140, 60], [1210, 120],
  [1020, 120], [1060, 200], [1130, 260], [1180, 320], [1240, 240], [-60, 40], [-140, 20], [1290, 60], [120, -40],
  [360, -50], [620, -60], [880, -44], [1100, -50], [-60, 560], [10, 700], [-90, 760], [40, 880], [150, 900], [260, 960],
  [400, 900], [470, 960], [560, 930], [700, 950], [840, 960], [960, 940], [1130, 950], [1240, 960], [-40, 950], [180, 1040],
  [520, 1040], [900, 1050], [-160, 640], [1340, 1000], [1000, 1010], [330, 1010],
];
const CLOUDS = [
  [120, 620, 0.9, -52], [560, 740, 0.8, -124], [1010, 540, 1, -197], [860, 780, 0.9, -172], [250, 300, 0.8, -73],
] as const;

const TOWERS = new Set(["bandung", "bekasi", "depok", "cimahi"]);
const WORKS = new Set(["karawang", "bekasi", "purwakarta"]);
/** Closer to a place than this there are houses, further away mostly trees. */
const TOWN_SIZE = 62;

let town: Town | null = null;
const jabarTown = () =>
  (town ??= buildTown({
    map: getMap("jabar"),
    outline: provinceOutline,
    edge: province.samples,
    lanes: [...RIVERS, ...ROADS].flatMap((c) => c.samples),
    sights: SIGHTS,
    towers: TOWERS,
    works: WORKS,
    reach: 78,
    mix: (_, distance) => (distance < TOWN_SIZE ? [0.18, 0.92] : [0.34, 0.42]),
  }));

function Water({ c, wide }: { c: Colors; wide: number }) {
  return (
    <>
      <path d={`${north.d}V-1000H-1200Z`} fill={c.sea} />
      <path d={`${south.d}V2000H-1200Z`} fill={c.sea} />
      <path d={`${north.d}${south.d}`} fill="none" stroke={c.shallow} strokeWidth={wide} />
    </>
  );
}

export function JabarOutline({ night }: { night: boolean }) {
  const c = night ? NIGHT : DAY;
  return (
    <g aria-hidden>
      <rect x={-1200} y={-1000} width={3600} height={3000} fill={c.land} />
      <Water c={c} wide={36} />
      <path d={province.d} fill={c.city} />
      <path d={HIGHLANDS} fill={c.park} />
      <g fill="none" stroke={c.river} strokeWidth={14}>
        <path d={CITARUM.d} />
        <path d={CIMANUK.d} />
      </g>
    </g>
  );
}

export const JabarScene = memo(function JabarScene({ night }: { night: boolean }) {
  const c = night ? NIGHT : DAY;
  return (
    <g aria-hidden strokeLinejoin="round" strokeLinecap="round">
      <rect x={-1200} y={-1000} width={3600} height={3000} fill={c.land} />
      <Fields c={c} fields={FIELDS} trees={TREES} />
      <Water c={c} wide={26} />
      <path d={province.d} fill={c.city} />
      <Streets id="province-shape" shape={province.d} c={c} />
      <path d={HIGHLANDS} fill={c.park} opacity={0.6} />
      <Fields c={c} fields={PADDIES} trees={[]} furrow={c.city} />
      {night && <CityGlow />}
      <g fill="none" stroke={c.river}>
        {RIVERS.map(({ d }) => (
          <path key={d} d={d} strokeWidth={d === CITARUM.d ? 9 : 6} />
        ))}
      </g>
      <g fill={c.river} stroke={c.shallow} strokeWidth={2}>
        <path d={LAKES.jatiluhur} />
        <path d={LAKES.jatigede} />
      </g>
      <path d={`${north.d}${south.d}`} fill="none" stroke={c.sand} strokeWidth={5} />
      {ROADS.map(({ d }) => (
        <g key={d} fill="none">
          <path d={d} stroke={c.roadEdge} strokeWidth={7} />
          <path d={d} stroke={c.road} strokeWidth={4.4} />
          {night && (
            <path d={d} stroke="#ffd27a" strokeWidth={2} strokeDasharray="0.1 15" opacity={0.75} />
          )}
        </g>
      ))}

      <Waves c={c} at={WAVES} />
      {night && <CoastLights d={`${north.d}${south.d}`} />}
      <Island c={c} x={120} y={66} size={0.8} />
      <Island c={c} x={1150} y={176} />
      <Island c={c} x={-40} y={650} />
      <Island c={c} x={1180} y={930} size={0.9} />
      <Ships c={c} night={night} />
      {([[300, 900], [676, 956], [1120, 96]] as const).map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <FishingBoat c={c} night={night} />
        </g>
      ))}

      {VOLCANOES.map(([x, y, width, height, smoke]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <Volcano c={c} night={night} width={width} height={height} smoke={smoke} />
        </g>
      ))}
      <TownPicture town={jabarTown()} c={c} night={night} />
      <Sights c={c} night={night} />

      <g fontSize={15} fontWeight={600} textAnchor="middle" fill={c.landText}>
        <g fill={c.seaText} fontStyle="italic">
          <text x={1096} y={140}>
            Laut Jawa
          </text>
          <text x={420} y={940}>
            Samudra Hindia
          </text>
        </g>
        <text x={128} y={184}>
          Jakarta
        </text>
        <text transform="translate(44 330) rotate(-90)">Banten</text>
        <text transform="translate(1176 480) rotate(90)">Jawa Tengah</text>
      </g>
      {!night && <Clouds at={CLOUDS} />}
    </g>
  );
});

/** The lights of the big cities. */
function CityGlow() {
  return (
    <>
      <radialGradient id="town-glow">
        <stop offset="0" stopColor="#ffb75e" stopOpacity={0.2} />
        <stop offset="1" stopColor="#ffb75e" stopOpacity={0} />
      </radialGradient>
      {([[630, 510, 190], [290, 210, 170], [1050, 350, 110], [220, 380, 110], [900, 690, 120]] as const).map(([x, y, r]) => (
        <circle key={x} cx={x} cy={y} r={r} fill="url(#town-glow)" />
      ))}
    </>
  );
}

function Volcano({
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
function FishingBoat({ c, night }: { c: Colors; night: boolean }) {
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

function Sights({ c, night }: { c: Colors; night: boolean }) {
  const at = (x: number, y: number, art: ReactNode, size = 1) => (
    <g transform={`translate(${x} ${y})${size === 1 ? "" : ` scale(${size})`}`}>{art}</g>
  );
  const line = outline(c, night);
  const lit = { fill: c.window, opacity: night ? 1 : 0.8 };
  const brick = night ? "#7a4a4c" : "#d08a72";
  const brickDark = night ? "#5c383f" : "#b96f5a";
  return (
    <>
      {/* Jakarta, beyond the border */}
      {at(196, 190, (
        <>
          <path d="M-31 0V-26H-22V0ZM19 0V-32H28V0ZM30 0V-20H38V0Z" fill={c.walls[2]} {...line} />
          <Monas c={c} night={night} />
        </>
      ), 0.86)}
      {/* The Kujang monument in Bogor */}
      {at(236, 358, (
        <>
          <Tree c={c} x={-17} y={0} size={7} />
          <Tree c={c} x={18} y={1} size={6} />
          <path d="M-11 0H11L8 -6H-8ZM-7 -6H7L5 -10H-5Z" fill={c.walls[1]} {...line} />
          <path d="M-3.6 -10-2.4 -30H2.4L3.6 -10Z" fill={c.white} {...line} />
          <path
            d="M-2 -30Q-1 -33 -4 -36Q-8 -42 -3 -47Q3 -52 0 -60Q10 -54 9 -44L6 -43 8 -40 5 -39 6 -36Q3 -34 2 -30Z"
            fill={c.metal}
          />
        </>
      ))}
      {/* Tea on the slopes of Puncak */}
      {at(380, 436, (
        <>
          <path d="M-36 0Q-26 -26 -2 -30Q26 -28 36 0Z" fill={c.tree} />
          <path
            d="M-31 -5Q-20 -14 -2 -14Q18 -14 31 -5M-26 -13Q-14 -20 -2 -20.5Q14 -20 26 -12M-18 -21Q-10 -26 -2 -26Q10 -26 18 -20"
            fill="none"
            stroke={c.treeDark}
            strokeWidth={3.4}
            strokeDasharray="4 3.4"
          />
          <path d="M9 -29V-35H19V-29Z" fill={c.walls[0]} {...line} />
          <path d="M7 -34.5 14 -40 21 -34.5Z" fill={c.roof} />
          <path d="M12.5 -33h3v4h-3z" {...lit} />
        </>
      ))}
      {/* Whoosh, on its viaduct */}
      {at(600, 242, (
        <>
          <path d="M-36 8V20M-12 8V20M12 8V20M36 8V20" stroke={c.metal} strokeWidth={4} />
          <path d="M-48 5H48" stroke={c.metal} strokeWidth={5} />
          <path d="M-42 2V-11H14Q30 -10 41 -1Q43 2 39 2Z" fill={c.white} {...line} />
          <path d="M-42 -2.5H39L41 -1Q42.5 1 40 2H-42Z" fill={night ? "#b0474c" : "#e08b86"} />
          <path d="M18 -8.5Q26 -7 31 -3.5H22Q18 -3.5 18 -6Z" fill={night ? c.window : c.metal} />
          <path d="M-38 -8h7v3.6h-7zM-28 -8h7v3.6h-7zM-18 -8h7v3.6h-7zM-8 -8h7v3.6h-7zM2 -8h7v3.6h-7z" fill={night ? c.window : c.metal} />
        </>
      ))}
      {/* Gedung Sate in Bandung */}
      {at(594, 644, (
        <>
          <path d="M-36 0V-14H36V0Z" fill={c.walls[1]} {...line} />
          <path d="M-13 0V-21H13V0Z" fill={c.walls[0]} {...line} />
          <path d="M-39 -13 -33 -21H-13V-13ZM39 -13 33 -21H13V-13ZM-17 -20 -9 -29H9L17 -20ZM-7 -29 -4 -35H4L7 -29Z" fill={c.roof} />
          <path d="M0 -35V-47" stroke={c.metal} strokeWidth={1.4} />
          <path d="M-1.8 -38h3.6M-1.8 -41h3.6M-1.8 -44h3.6" stroke={c.gold} strokeWidth={2} />
          <path d="M-32 -10h4v6h-4zM-25 -10h4v6h-4zM-18 -10h4v6h-4zM14 -10h4v6h-4zM21 -10h4v6h-4zM28 -10h4v6h-4zM-9 -16h4v5h-4zM5 -16h4v5h-4zM-3.5 0v-9a3.5 3.5 0 0 1 7 0v9z" {...lit} />
        </>
      ), 0.86)}
      {/* The white crater at Ciwidey */}
      {at(503, 684, (
        <>
          <path d="M-31 4Q-30 -12 -14 -13L-6 -17 6 -13Q28 -14 31 3Q22 17 0 17Q-24 16 -31 4Z" fill={c.walls[1]} {...line} />
          <ellipse cy={3} rx={24} ry={9.5} fill={night ? "#2f7380" : "#a9e2dc"} />
          <path d="M-12 1h9M2 5h11M-6 8h7" stroke={c.white} strokeWidth={1.3} opacity={0.7} />
          <path d="M22 -6V-20M22 -12 27 -17M22 -14 18 -18M-23 -6V-17M-23 -11 -27 -15" fill="none" stroke={c.shade} strokeWidth={1.5} />
        </>
      ))}
      {/* A ram from Garut */}
      {at(686, 652, (
        <>
          <path d="M-13 0V-9M-7 0V-8M7 0V-8M13 0V-9" stroke={c.shade} strokeWidth={2.6} />
          <path d="M-17 -12a7 7 0 0 1 3 -11a8 8 0 0 1 12 -4a8 8 0 0 1 12 1a7 7 0 0 1 7 8a6 6 0 0 1 -5 9q-13 5 -25 1a5 5 0 0 1 -4 -4z" fill={c.white} {...line} />
          <path d="M15 -27Q25 -28 27 -18Q26 -13 21 -14Q15 -16 15 -27Z" fill={night ? "#4a4f6e" : "#8a7d6d"} />
          <path d="M17 -25a6 6 0 1 0 5 8a3 3 0 1 0 -4 -3" fill="none" stroke={c.gold} strokeWidth={3} />
        </>
      ))}
      {/* The stone terraces of Gunung Padang */}
      {at(290, 632, (
        <>
          <path d="M-38 2Q-30 -24 -6 -30Q22 -30 38 2Z" fill={c.tree} />
          <path d="M-26 -5H26M-19 -13H20M-12 -21H13" stroke={c.path} strokeWidth={5} />
          <path
            d="M-22 -4v-7M-15 -4v-5M-8 -4v-8M0 -4v-5M8 -4v-7M16 -4v-5M22 -4v-7M-15 -12v-6M-7 -12v-5M3 -12v-7M11 -12v-5M16 -12v-6M-8 -20v-6M0 -20v-7M8 -20v-5"
            stroke={c.metal}
            strokeWidth={2.6}
          />
        </>
      ))}
      {/* A waterfall at Ciletuh */}
      {at(152, 674, (
        <>
          <path d="M-26 0V-24Q-16 -36 0 -34Q18 -36 27 -22V0Z" fill={c.treeDark} />
          <path d="M-13 0V-28H15V0Z" fill={c.walls[2]} {...line} />
          <path d="M-8 -28Q-9 -14 -10 1H-3Q-2 -14 -2 -28ZM3 -28Q4 -14 4 1H11Q9 -14 8 -28Z" fill={c.white} />
          <ellipse cy={2} rx={22} ry={5} fill={c.river} />
          <Tree c={c} x={-23} y={-22} size={7} />
          <Tree c={c} x={23} y={-22} size={6} />
        </>
      ))}
      {/* The lighthouse near Ujung Genteng, and a turtle on its way to the beach */}
      {at(104, 806, (
        <>
          <path d="M-7 2-4.5 -26H4.5L7 2Z" fill={c.white} {...line} />
          <path d="M-6.3 -5-5.6 -12H5.6L6.3 -5ZM-5 -19-4.6 -25H4.6L5 -19Z" fill={brick} />
          <path d="M-4.5 -32H4.5V-26H-4.5Z" {...lit} />
          <path d="M-6 -32 0 -38 6 -32Z" fill={brickDark} />
          {night && <path d="M4 -29 40 -38V-20ZM-4 -29-40 -38V-20Z" fill={c.window} opacity={0.18} />}
        </>
      ))}
      {at(64, 850, (
        <>
          <path d="M-9 -4-15 -9M8 -4 14 -10M-8 4-13 9M8 4 13 8" stroke={c.treeDark} strokeWidth={4} />
          <circle cx={13} cy={0} r={3.6} fill={c.treeDark} />
          <ellipse rx={11} ry={7.5} fill={c.tree} />
          <path d="M-5 -4 0 -6 5 -4V3L0 5-5 3Z" fill="none" stroke={c.treeDark} strokeWidth={1.4} />
        </>
      ))}
      {/* Patimban port and Kertajati airport */}
      {at(772, 100, <Crane c={c} night={night} box={c.boxes[0]} />, 0.9)}
      {at(806, 98, <Crane c={c} night={night} box={c.boxes[1]} />, 0.9)}
      {at(840, 214, <Plane c={c} night={night} />, 0.8)}
      {/* The split gate of the palace in Cirebon */}
      {at(930, 288, (
        <>
          <path
            d="M-30 -34q-6 0 -6 -5q0 -5 6 -5q2 -6 9 -5q7 -1 8 5q6 0 6 5t-6 5zM12 -38q-5 0 -5 -4t5 -4q2 -5 8 -4q6 -1 7 4q5 0 5 4t-5 4z"
            fill="none"
            stroke={night ? c.metal : c.river}
            strokeWidth={2.4}
          />
          <path d="M-26 0V-11H-21V-20H-16V-28H-11V-34H-5V0Z" fill={brick} {...line} />
          <path d="M26 0V-11H21V-20H16V-28H11V-34H5V0Z" fill={brickDark} {...line} />
          <path d="M-26 -11H-5M-21 -20H-5M-16 -28H-5M26 -11H5M21 -20H5M16 -28H5" stroke={c.walls[0]} strokeWidth={1.8} />
        </>
      ))}
      {/* The beach at Pangandaran */}
      {at(296, 828, <Palm c={c} />, 1.1)}
      {at(462, 834, <Palm c={c} />)}
      {at(1050, 926, <Palm c={c} />, 1.1)}
      {at(1070, 922, (
        <>
          <path d="M0 4V-14" stroke={c.metal} strokeWidth={1.6} />
          <path d="M-12 -11Q-10 -21 0 -22Q10 -21 12 -11Q6 -14 0 -11Q-6 -14 -12 -11Z" fill={c.boxes[0]} />
          <path d="M-4 -12Q-4 -19 0 -22Q4 -19 4 -12Q2 -13 0 -11Q-2 -13 -4 -12Z" fill={c.white} />
        </>
      ))}
    </>
  );
}
