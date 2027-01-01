import { MAP_IDS, type MapId } from "@kj/game/island";
import { geometryOf, type Point } from "../geometry";

/** What floats close to an island, where it has room. Farther out the sea is the same everywhere. */
interface Sea {
  /** Small boats, and how far they sail to both sides. */
  boats: (Point & { reach: number; size: number })[];
  whale: Point;
  compass: Point;
}

const SEAS: Record<MapId, Sea> = {
  crescent: {
    boats: [
      { x: 40, y: 165, reach: 100, size: 0.8 },
      { x: 740, y: 985, reach: 90, size: 0.8 },
    ],
    whale: { x: 1300, y: 175 },
    compass: { x: 1120, y: 1000 },
  },
  lagoon: {
    boats: [
      { x: 40, y: 165, reach: 100, size: 0.8 },
      { x: 190, y: 1020, reach: 90, size: 0.8 },
      { x: 685, y: 575, reach: 65, size: 0.65 },
    ],
    whale: { x: 1295, y: 165 },
    compass: { x: 1190, y: 1010 },
  },
  turtle: {
    boats: [
      { x: 160, y: 190, reach: 110, size: 0.8 },
      { x: 590, y: 1235, reach: 90, size: 0.8 },
    ],
    whale: { x: 1295, y: 270 },
    compass: { x: 250, y: 1160 },
  },
  butterfly: {
    boats: [
      { x: 685, y: 95, reach: 90, size: 0.8 },
      { x: 905, y: 990, reach: 70, size: 0.8 },
    ],
    whale: { x: 1320, y: 110 },
    compass: { x: 505, y: 965 },
  },
};

/** Places for waves. Those on an island, or under something that floats, are left out. */
const WAVES: [x: number, y: number][] = [
  [-420, 120], [-300, 210], [-120, 90], [-60, 260], [-400, 480], [-170, 520], [-330, 640], [-130, 760], [-420, 800], [-40, 900],
  [-210, 1020], [60, 1040], [170, 60], [330, 30], [640, 10], [1010, -10], [1230, 30], [1420, 110], [1690, 130], [1330, 400],
  [1450, 470], [1720, 470], [1410, 640], [1640, 740], [1760, 760], [1420, 900], [1290, 890], [1500, 1040], [960, 960], [840, 1080],
  [560, 1060], [420, 1150], [1250, 1120], [300, -130], [760, -150], [1150, -160], [180, 1260], [700, 1250], [1080, 1270],
  [300, 250], [520, 130], [800, 190], [50, 380], [60, 700], [200, 930], [560, 540], [800, 610], [1290, 1230], [880, 1390], [360, 1400],
];

const isNear = (a: Point, b: Point, x: number, y: number) => Math.abs(a.x - b.x) < x && Math.abs(a.y - b.y) < y;

function seaOf(map: MapId) {
  const { boats, whale, compass } = SEAS[map];
  const { isSea } = geometryOf(map);
  const waves = WAVES.map(([x, y]) => ({ x, y })).filter(
    (wave) =>
      isSea(wave, 45) &&
      !isNear(wave, whale, 130, 90) &&
      !isNear(wave, compass, 115, 90) &&
      !boats.some((boat) => isNear(wave, boat, boat.reach + 70 * boat.size + 30, 65)),
  );
  return { boats, whale, compass, waves };
}

export const SEA_OF = Object.fromEntries(MAP_IDS.map((map) => [map, seaOf(map)])) as Record<MapId, ReturnType<typeof seaOf>>;
