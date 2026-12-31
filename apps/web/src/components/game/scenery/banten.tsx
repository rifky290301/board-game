/** Banten as a picture, by day and by night: Krakatau in its strait, the rhinos in the west, Jakarta in the east. */

import { drawProvince } from "./province";
import { at, Bull, curve, Monas, outline, Palm, Parasol, Plane, Tree, Turtle, type Colors, type Point } from "./shared";

/** A house of the Baduy on stilts, below a roof of palm leaves; the foot is at 0, 0. */
function BaduyHouse({ c, thatch, wood }: { c: Colors; thatch: string; wood: string }) {
  return (
    <>
      <path d="M-11 0V-5M-4 0V-5M4 0V-5M11 0V-5" stroke={wood} strokeWidth={1.8} />
      <path d="M-13 -5V-15H13V-5Z" fill={c.walls[1]} />
      <path d="M-13 -8.4H13M-13 -11.8H13" stroke={wood} strokeWidth={0.7} opacity={0.6} />
      <path d="M-3 -5V-13H3V-5Z" fill={wood} />
      <path d="M-19 -12Q-9 -17 -5 -28H5Q9 -17 19 -12Z" fill={thatch} />
      <path d="M-5 -28 -8 -32M5 -28 8 -32" stroke={thatch} strokeWidth={2} />
    </>
  );
}

function Sights({ c, night }: { c: Colors; night: boolean }) {
  const line = outline(c, night);
  const lit = { fill: c.window, opacity: night ? 1 : 0.8 };
  const stone = night ? "#4b5878" : "#b9bfc4";
  const stoneDark = night ? "#3b4764" : "#a0a8b0";
  const ash = night ? "#3a3f55" : "#a59c98";
  const ashDark = night ? "#2b3046" : "#8d8481";
  const lava = night ? "#ff7a45" : "#e8957c";
  const thatch = night ? "#4a4256" : "#8f7f73";
  const wood = night ? "#5a4a45" : "#a98b70";
  const hide = night ? "#59627a" : "#9aa1a8";
  const hideDark = night ? "#4a5268" : "#858d95";
  const steel = night ? "#46557a" : "#a9bccb";
  return (
    <>
      {/* A compass in the bay of Lampung */}
      {at(98, 118, (
        <g opacity={night ? 0.5 : 0.75}>
          <circle r={34} fill="none" stroke={c.wave} strokeWidth={2} />
          <circle r={28} fill="none" stroke={c.wave} strokeWidth={1.2} strokeDasharray="1 6.33" />
          <path d="M0 -44 6 -6 44 0 6 6 0 44-6 6-44 0-6 -6Z" fill={c.wave} />
          <path d="M0 -44V0H6L6 -6ZM44 0H0V6H6ZM0 44V0H-6V6ZM-44 0H0V-6H-6Z" fill={c.seaText} />
          <text y={-50} fontSize={15} fontWeight={800} textAnchor="middle" fill={c.seaText}>
            U
          </text>
        </g>
      ))}
      {/* The child of Krakatau: a bare cone that still grows */}
      {at(198, 346, (
        <>
          <ellipse cy={1} rx={39} ry={10} fill={c.shallow} />
          {night && <circle cy={-46} r={26} fill={lava} opacity={0.18} />}
          <path
            d="M-2 -48q-10 -5 -3 -13q9 -4 2 -13q-4 -7 5 -11"
            fill="none"
            stroke={night ? c.metal : "#fff"}
            strokeWidth={7}
            opacity={night ? 0.5 : 0.85}
          />
          <path d="M-33 2Q-15 -14 -7 -46L-1 -42 7 -46Q15 -15 33 2Q0 8 -33 2Z" fill={ash} />
          <path d="M-1 -42 7 -46Q15 -15 33 2Q18 5 5 5.4Q8 -20 -1 -42Z" fill={ashDark} />
          <path d="M-1 -43Q1 -30 -4 -22T-7 -4M2 -42Q6 -32 9 -26" fill="none" stroke={lava} strokeWidth={3} />
          <path d="M-7 -46-1 -42 7 -46" fill="none" stroke={lava} strokeWidth={2.4} />
          <path d="M-13 -62h.1M9 -60h.1M12 -72h.1" stroke={lava} strokeWidth={3} />
        </>
      ), 0.92)}
      {/* The ferry between Java and Sumatra */}
      {at(520, 118, (
        <>
          <path d="M-36 -6H37L29 5H-31Z" fill={c.boxes[1]} />
          <path d="M-29 -6V-15H24L28 -6ZM-19 -15V-22H15L18 -15Z" fill={c.white} {...line} />
          <path d="M-10 -22V-30H-1V-22Z" fill={c.boxes[0]} />
          <path
            d="M-24 -12h5v3h-5zM-15 -12h5v3h-5zM-6 -12h5v3h-5zM3 -12h5v3h-5zM12 -12h5v3h-5zM5 -20h7v3h-7z"
            fill={night ? c.window : c.metal}
          />
          <path d="M-44 9q6 -5 12 0t12 0M10 9q6 -5 12 0t12 0" fill="none" stroke={c.wave} strokeWidth={2} />
        </>
      ), 0.9)}
      {/* The steelworks of Cilegon */}
      {at(610, 251, (
        <>
          {[-13, -5].map((x) => (
            <path
              key={x}
              d={`M${x} -34q-6 -4 0 -9q6 -4 1 -9`}
              fill="none"
              stroke={night ? c.metal : "#fff"}
              strokeWidth={4}
              opacity={night ? 0.5 : 0.8}
            />
          ))}
          <path d="M-16 0-15 -33H-11L-10 0ZM-8 0-7 -33H-3L-2 0Z" fill={stone} {...line} />
          <path d="M-15.3 -27H-10.7M-7.3 -27H-2.7" stroke={c.boxes[0]} strokeWidth={3} />
          <path d="M-21 0V-13L-11 -19V-13L-1 -19V-13L9 -19V0Z" fill={steel} {...line} />
          <path d="M9 0V-10H22V0Z" fill={c.walls[1]} {...line} />
          <path d="M-17 -9h5v4h-5zM-8 -9h5v4h-5zM1 -9h5v4h-5z" {...lit} />
          <path d="M12 0V-6H19V0Z" fill={lava} />
        </>
      ), 0.92)}
      {/* An egret on the bird island in the bay of Banten */}
      {at(664, 160, (
        <>
          <ellipse cy={1} rx={22} ry={5.5} fill={c.sand} />
          <ellipse cy={-0.6} rx={15} ry={3.6} fill={c.park} />
          <path d="M-1 -1V-12M3 -1V-12" stroke={c.shade} strokeWidth={1.2} />
          <path d="M-14 -9Q-6 -21 5 -19Q9 -21 7 -26Q4 -32 9 -34Q14 -34 13 -30Q9 -30 11 -25Q13 -15 5 -11Q-4 -8 -14 -9Z" fill={c.white} {...line} />
          <path d="M13 -33 20 -30.5 13 -30Z" fill={c.gold} />
          <path d="M10.4 -32h.1" stroke={c.shade} strokeWidth={1.6} />
        </>
      ), 0.86)}
      {/* The great mosque of Banten and its tower */}
      {at(778, 288, (
        <>
          <path d="M-14 0V-9H22V0Z" fill={c.walls[0]} {...line} />
          <path d="M-18 -9H26L18 -15H-10ZM-9 -15H17L12 -20H-4ZM-3 -20H11L7 -25H1ZM1.5 -25H6.5L4 -31Z" fill={c.roof} />
          <path d="M-9 0v-5h4v5zM2 0v-6h5v6zM14 0v-5h4v5z" {...lit} />
          <path d="M-29 0-27 -31H-21L-19 0Z" fill={c.white} {...line} />
          <path d="M-30 -31H-18V-34H-30ZM-28 -34V-39H-20V-34ZM-29.5 -39H-18.5L-21 -43H-27ZM-26 -43Q-26 -47 -24 -49Q-22 -47 -22 -43Z" fill={c.white} {...line} />
          <path d="M-24 0V-31H-21L-19 0Z" fill={c.shade} opacity={0.15} />
          <path d="M-25.5 -24h3v4h-3zM-25.5 -13h3v4h-3z" {...lit} />
          {night && <circle cx={-24} cy={-37} r={9} fill={c.gold} opacity={0.3} />}
        </>
      ), 0.92)}
      {/* The old lighthouse of Anyer */}
      {at(418, 428, (
        <>
          <path d="M-12 1Q-10 -4 0 -4Q10 -4 12 1Q0 5 -12 1Z" fill={stoneDark} />
          <path d="M-5.5 -2-3.5 -29H3.5L5.5 -2Z" fill={c.white} {...line} />
          <path d="M-4.9 -10 -4.5 -16H4.5L4.9 -10ZM-4 -22 -3.7 -27H3.7L4 -22Z" fill={c.boxes[0]} />
          <path d="M-5.5 -29H5.5V-31H-5.5ZM-3 -31V-36H3V-31ZM-4 -36H4L0 -41Z" fill={c.metal} />
          <path d="M-2 -35.5H2V-31.5H-2Z" fill={c.window} />
          {night && <path d="M0 -33.5-44 -46V-24ZM0 -33.5 30 -42V-25Z" fill={c.gold} opacity={0.16} />}
        </>
      ), 0.9)}
      {/* The museum in Rangkasbitung */}
      {at(789, 449, (
        <>
          <path d="M-17 0V-11H17V0Z" fill={c.walls[0]} {...line} />
          <path d="M-20 -11H20L14 -19H-14Z" fill={c.roof} />
          <path d="M-7 -11 0 -18 7 -11Z" fill={c.white} {...line} />
          <path d="M-6 0V-10M-2 0V-10M2 0V-10M6 0V-10" stroke={c.shade} strokeOpacity={0.45} strokeWidth={1.2} />
          <path d="M-14 -8h4v5h-4zM10 -8h4v5h-4z" {...lit} />
        </>
      ), 0.8)}
      {/* The village of the Baduy, with its barn and its bamboo bridge */}
      {at(760, 588, (
        <>
          <path d="M-42 6Q-20 -2 0 5T42 4" fill="none" stroke={c.river} strokeWidth={5} />
          {at(-20, -4, <BaduyHouse c={c} thatch={thatch} wood={wood} />, 0.8)}
          {at(8, -10, <BaduyHouse c={c} thatch={thatch} wood={wood} />, 0.8)}
          <path d="M22 0Q31 -13 41 0" fill="none" stroke={c.gold} strokeWidth={2.2} />
          <path d="M20 0H43M26 -5V0M31.5 -7V0M37 -5V0" stroke={wood} strokeWidth={1.6} />
          {at(-2, 1, (
            <>
              <path d="M-2.6 0V-7Q0 -9 2.6 -7V0Z" fill={c.white} {...line} />
              <circle cy={-10} r={2.3} fill={wood} />
              <path d="M-2.4 -10.6Q0 -13.6 2.4 -10.6Z" fill={c.white} />
            </>
          ))}
          {at(6, 2, (
            <>
              <path d="M-2.6 0V-7Q0 -9 2.6 -7V0Z" fill={night ? "#1a2340" : "#5f6b80"} />
              <circle cy={-10} r={2.3} fill={wood} />
              <path d="M-2.4 -10.6Q0 -13.6 2.4 -10.6Z" fill={night ? "#456a96" : "#6d8fb5"} />
            </>
          ))}
        </>
      ))}
      {/* The land above the clouds near Citorek */}
      {at(794, 690, (
        <>
          <path d="M-32 0-16 -22-7 -13 6 -28 17 -13 23 -19 36 0Z" fill={c.treeDark} />
          <path d="M6 -28 17 -13 23 -19 36 0H10Z" fill={c.tree} />
          <path
            d="M-36 6a6 6 0 0 1 4 -11a9 9 0 0 1 15 -2a8 8 0 0 1 13 1a9 9 0 0 1 16 -1a8 8 0 0 1 13 3a6 6 0 0 1 9 10Z"
            fill={c.white}
            opacity={night ? 0.55 : 0.92}
          />
        </>
      ), 0.84)}
      {/* A Javan rhino in Ujung Kulon */}
      {at(106, 832, (
        <>
          <path d="M-14 -8V0M-7 -7V0M8 -7V0M14 -8V0" stroke={hideDark} strokeWidth={5} strokeLinecap="butt" />
          <path
            d="M-20 -10Q-22 -22 -10 -23Q0 -26 9 -23L12 -27 14.5 -22Q22 -21 24 -16L27.5 -21.5Q28.5 -14 26 -10Q21 -8 17 -10Q14 -5 6 -5H-12Q-19 -5 -20 -10Z"
            fill={hide}
          />
          <path d="M-9 -22.5Q-13 -14 -9 -5.5M5 -23.5Q1 -14 5 -5.5M12 -21Q10 -15 14 -9.5" fill="none" stroke={hideDark} strokeWidth={1.7} />
          <path d="M-20 -14Q-24 -10 -22 -6" fill="none" stroke={hideDark} strokeWidth={1.6} />
          <path d="M19 -17h.1" stroke={c.shade} strokeWidth={2.2} />
          <path d="M-30 1q3 -7 1 -11M-27 1q4 -4 5 -8M28 1q-1 -5 2 -9" fill="none" stroke={c.treeDark} strokeWidth={2} />
        </>
      ), 0.86)}
      {/* A buffalo in the fields */}
      {at(498, 676, (
        <>
          <path d="M-36 3Q0 -5 36 3Q0 11 -36 3Z" fill={c.field} />
          {at(-2, 2, <Bull fill={hideDark} horn={c.white} />, 0.95)}
          {at(27, 1, <Palm c={c} />, 0.9)}
        </>
      ))}
      {/* The rocks of Tanjung Layar, and a surfer off Sawarna */}
      {at(750, 978, (
        <>
          <ellipse cy={3} rx={37} ry={9} fill={c.shallow} />
          <path d="M-24 3Q-22 -14 -13 -29Q-5 -20 -2 3Z" fill={stone} {...line} />
          <path d="M2 3Q4 -20 13 -34Q23 -18 26 3Z" fill={stone} {...line} />
          <path d="M-13 -29Q-5 -20 -2 3H-9Q-8 -14 -13 -29ZM13 -34Q23 -18 26 3H17Q18 -16 13 -34Z" fill={stoneDark} />
          <path d="M-18 -19Q-14 -26 -13 -29Q-9 -25 -7 -20ZM8 -25Q11 -31 13 -34Q17 -29 19 -24Z" fill={c.tree} />
          <path d="M-38 5q6 -5 12 0t12 0M8 6q6 -5 12 0t12 0" fill="none" stroke={c.wave} strokeWidth={2} />
        </>
      ), 0.9)}
      {at(604, 908, (
        <>
          <path d="M-46 12Q-30 -20 0 -22Q-14 -15 -8 -7Q14 -17 44 12Z" fill={c.shallow} />
          <path d="M-32 4Q-20 -17 0 -22Q-14 -15 -8 -7Q2 -12 16 -8" fill="none" stroke={c.wave} strokeWidth={3} />
          <path d="M-4 5 24 -3" stroke={c.boxes[2]} strokeWidth={3.6} />
          <path d="M5 1 8 -6 14 -2M8 -6 10 -14M2 -14 10 -12.5 17 -16" fill="none" stroke={wood} strokeWidth={2.6} />
          <circle cx={11} cy={-18.5} r={3} fill={wood} />
        </>
      ), 0.86)}
      {/* The airport */}
      {at(950, 338, <Plane c={c} night={night} />, 0.58)}
      {/* A dragon boat, as on the Cisadane */}
      {at(910, 142, (
        <>
          <path d="M-34 -6Q-28 2 -18 2H20Q29 2 31 -9L37 -13 41 -8 36 -5Q33 9 21 9H-19Q-32 8 -34 -6Z" fill={c.boxes[0]} />
          <path d="M-34 -6-41 -12-36 -2" fill="none" stroke={c.gold} strokeWidth={2.4} />
          <path d="M31 -9 29 -16 34 -13 36 -18 38 -12Z" fill={c.gold} />
          <path d="M37 -9.5h.1" stroke={c.shade} strokeWidth={2} />
          <path d="M-24 5.5H24" stroke={c.gold} strokeWidth={1.6} strokeDasharray="3 3" />
          {[-20, -10, 0, 10].map((x) => (
            <g key={x}>
              <path d={`M${x - 2.5} 2V-4Q${x} -6 ${x + 2.5} -4V2Z`} fill={c.boxes[1]} />
              <circle cx={x} cy={-7.5} r={2.2} fill={wood} />
              <path d={`M${x + 1} -3 ${x - 5} 12`} stroke={wood} strokeWidth={1.5} />
            </g>
          ))}
          <path d="M-44 13q6 -5 12 0t12 0t12 0t12 0t12 0t12 0t12 0" fill="none" stroke={c.wave} strokeWidth={2} />
        </>
      ), 0.86)}
      {/* Jakarta */}
      {at(1172, 446, <Monas c={c} night={night} />)}
      {/* The university in Depok */}
      {at(1156, 548, (
        <>
          <path d="M-13 0V-20H-4V0ZM4 0V-20H13V0Z" fill={c.walls[0]} {...line} />
          <path d="M-6 0V-28H6V0Z" fill={c.white} {...line} />
          <path d="M-17 -19-8.5 -29 -5 -22ZM17 -19 8.5 -29 5 -22ZM-9 -27 0 -40 9 -27Z" fill={c.roof} />
          <path d="M-10 -15h3v3h-3zM-10 -9h3v3h-3zM7 -15h3v3H7zM7 -9h3v3H7zM-2 -22h4v3h-4zM-2 -15h4v3h-4zM-2 -8h4v3h-4z" {...lit} />
          <ellipse cy={5} rx={22} ry={4.5} fill={c.river} />
        </>
      ), 0.8)}
      {/* The palace of Bogor and its deer */}
      {at(1172, 628, (
        <>
          <path d="M-26 0V-10H26V0Z" fill={c.white} {...line} />
          <path d="M-10 0V-14H10V0Z" fill={c.walls[0]} {...line} />
          <path d="M-12 -14 0 -20 12 -14ZM-26 -10H-11L-13 -13H-24ZM26 -10H11L13 -13H24Z" fill={c.roof} />
          <path d="M-5 -18Q-5 -26 0 -27Q5 -26 5 -18Z" fill={c.metal} />
          <path d="M-22 -7h3v5h-3zM-16 -7h3v5h-3zM13 -7h3v5h-3zM19 -7h3v5h-3zM-2 0v-8h4v8z" {...lit} />
          {[[-15, 13], [10, 15]].map(([x, y]) => (
            <g key={x} transform={`translate(${x} ${y})`}>
              <path d="M-5 0V-5M-2.5 0V-5M3 0V-5M5 0V-5" stroke={wood} strokeWidth={1.3} />
              <path d="M-6.5 -5Q-7.5 -9 -3 -9H3L6 -14 10.5 -12.5 8 -10.5 6 -5Q0 -4 -6.5 -5Z" fill={wood} />
              <path d="M6.5 -14Q4 -17 5.5 -20M7.5 -14Q9.5 -16.5 9 -20M5 -17H3.5M9.400 -17H11" fill="none" stroke={wood} strokeWidth={1.1} />
            </g>
          ))}
        </>
      ), 0.86)}
      {at(72, 616, <Turtle c={c} />, 0.9)}
      {at(1046, 74, <Turtle c={c} />, 0.8)}
      {at(394, 536, <Parasol c={c} />, 0.72)}
      {at(338, 626, <Palm c={c} />, 0.8)}
      {at(222, 850, <Palm c={c} />, 0.9)}
      {at(962, 912, <Parasol c={c} />, 0.8)}
      {at(984, 906, <Palm c={c} />, 0.9)}
      {at(1064, 168, <Palm c={c} />, 0.8)}
      {at(292, 142, <Palm c={c} />, 0.8)}
      {at(398, 218, <Palm c={c} />, 0.7)}
      {at(822, 86, <Palm c={c} />, 0.7)}
      {at(1168, 71, <Palm c={c} />, 0.6)}
      <Tree c={c} x={154} y={862} size={8} />
      <Tree c={c} x={134} y={868} size={7} />
      <Tree c={c} x={196} y={792} size={7} />
      <Tree c={c} x={280} y={786} size={8} />
      <Tree c={c} x={300} y={778} size={7} />
    </>
  );
}

/** The south of Sumatra, up to the port of Bakauheni. */
const LAMPUNG: Point[] = [
  [-1200, -1000], [-1200, -300], [-800, -60], [-560, 60], [-420, 120], [-340, 60], [-260, 90], [-180, 40], [-120, -10], [-80, 30],
  [-40, 60], [10, 40], [50, 6], [84, -30], [134, -36], [180, -8], [204, 30], [212, 76], [228, 118], [262, 142],
  [304, 164], [344, 184], [382, 176], [414, 186], [444, 176], [456, 140], [464, 90], [472, 20], [480, -100], [466, -400],
  [470, -1000],
];
const EAST_BORDER: Point[] = [
  [1062, 168], [1058, 240], [1054, 310], [1060, 384], [1040, 452], [1016, 522], [958, 546], [900, 544], [850, 566], [832, 622],
  [848, 690], [858, 760], [848, 830], [858, 900],
];
/** Jakarta and the west of Jawa Barat, as far as anyone looks. */
const EAST: Point[] = [
  ...EAST_BORDER, [866, 930], [910, 908], [938, 912], [952, 934], [938, 974], [1100, 1040], [1500, 1040], [1500, 190],
  [1300, 176], [1262, 196], [1220, 238], [1160, 252], [1112, 232], [1090, 186],
];

/** Krakatau, its neighbour Sertung, and Peucang; those have places nearby. */
const ISLES: Point[][] = [
  [[236, 352], [246, 336], [270, 331], [292, 342], [296, 361], [276, 374], [250, 373]],
  [[136, 322], [144, 304], [156, 306], [158, 330], [150, 348], [138, 342]],
  [[58, 730], [70, 710], [96, 704], [118, 718], [120, 740], [98, 756], [70, 752]],
];

export const { Scene: BantenScene, Outline: BantenOutline } = drawProvince({
  id: "banten",
  // From the cape of Merak to the border with Jakarta.
  northShore: [
    [530, 164], [566, 150], [606, 152], [632, 172], [662, 184], [696, 184], [724, 176], [752, 154], [788, 148], [820, 166],
    [846, 192], [884, 194], [924, 178], [966, 152], [1012, 146], [1046, 152],
  ],
  northBeyond: [
    [],
    [
      [1072, 160], [1090, 186], [1112, 232], [1160, 252], [1220, 238], [1262, 196], [1300, 176], [1420, 164], [1600, 190], [2000, 170],
      [2400, 176],
    ],
  ],
  // From the cape of Ujung Kulon to the bay of Pelabuhan Ratu.
  southShore: [
    [62, 852], [96, 884], [160, 892], [216, 884], [254, 852], [276, 816], [326, 800], [396, 800], [470, 796], [540, 786],
    [588, 784], [628, 816], [662, 864], [700, 894], [744, 916], [778, 950], [826, 956],
  ],
  southBeyond: [
    [],
    [
      [866, 930], [910, 908], [938, 912], [952, 934], [938, 974], [900, 1012], [880, 1044], [906, 1084], [1000, 1104], [1200, 1112],
      [1600, 1150], [2400, 1160],
    ],
  ],
  eastBorder: EAST_BORDER,
  // Up the coast of the strait: Sumur, Tanjung Lesung, Labuan, Carita and Anyer.
  westBorder: [
    [56, 818], [78, 790], [120, 780], [164, 776], [200, 762], [222, 734], [226, 696], [240, 652], [256, 608], [258, 566],
    [282, 544], [314, 550], [330, 586], [356, 608], [384, 594], [394, 556], [398, 510], [406, 466], [404, 428], [424, 402],
    [444, 370], [452, 326], [474, 290], [498, 254], [512, 210],
  ],
  westIsCoast: true,
  // And Sangiang, Tunda and the islands north of Jakarta.
  isles: [
    ...ISLES,
    [[384, 214], [396, 202], [412, 208], [410, 224], [394, 230]],
    [[806, 82], [824, 76], [838, 84], [824, 92]],
    [[1120, 96], [1130, 90], [1140, 96], [1130, 102]],
    [[1158, 70], [1168, 64], [1180, 70], [1168, 77]],
  ],
  // Sumatra and Panaitan.
  farIsles: [LAMPUNG, [[-120, 720], [-96, 680], [-50, 676], [-20, 704], [-40, 744], [-90, 756]]],
  townsBeyond: [...ISLES, LAMPUNG, EAST],
  shipsPassBehind: true,
  highlands: [
    curve([[452, 420], [480, 372], [530, 366], [556, 410], [552, 478], [528, 522], [474, 526], [440, 486]], true).d,
    curve(
      [
        [640, 660], [690, 576], [780, 540], [838, 590], [850, 690], [858, 780], [838, 860], [770, 872], [700, 816], [640, 760],
      ],
      true,
    ).d,
    curve([[60, 832], [84, 796], [150, 786], [206, 770], [232, 740], [266, 780], [240, 844], [170, 882], [92, 872]], true).d,
    curve([[290, 720], [350, 660], [400, 640], [450, 690], [440, 760], [370, 786], [300, 772]], true).d,
    curve([[866, 760], [940, 690], [1030, 670], [1160, 690], [1280, 660], [1400, 720], [1380, 860], [1200, 900], [1040, 850], [900, 850]], true).d,
    curve([[286, 100], [330, 52], [390, 50], [414, 94], [390, 128], [320, 126]], true).d,
  ].join(""),
  rivers: [
    [[784, 720], [742, 676], [724, 596], [706, 530], [756, 486], [764, 410], [738, 350], [748, 290], [768, 230], [786, 152]],
    [[1010, 742], [1046, 676], [1020, 580], [978, 520], [980, 440], [960, 380], [936, 300], [928, 230], [944, 164]],
    [[1110, 800], [1130, 690], [1128, 590], [1118, 480], [1144, 390], [1148, 300], [1140, 246]],
    [[552, 620], [490, 632], [430, 622], [388, 628], [366, 608]],
    [[640, 700], [648, 760], [624, 806]],
  ],
  mainRivers: 2,
  // The toll road to Merak, the road along the coasts, and those of the neighbours.
  roads: [
    [
      [1500, 430], [1300, 424], [1180, 396], [1060, 402], [980, 420], [900, 398], [800, 358], [700, 330], [620, 322], [560, 268],
      [548, 196],
    ],
    [
      [548, 196], [524, 268], [474, 336], [450, 400], [444, 460], [422, 560], [350, 640], [282, 690], [320, 730], [400, 730],
      [500, 756], [584, 756], [660, 822], [712, 868], [800, 918], [880, 902], [948, 884], [1010, 960], [1100, 1010], [1300, 1020],
    ],
    [[430, 580], [530, 560], [600, 470], [660, 462], [737, 480], [838, 500], [950, 510], [1050, 520], [1100, 520]],
    [[1130, 380], [1120, 500], [1112, 640], [1130, 760], [1220, 830], [1400, 840]],
    [[424, 140], [434, 60], [400, 10], [330, -30], [300, -160], [310, -500]],
    [[250, 104], [262, 50], [330, -30]],
  ],
  // The swamp lake of Rawa Danau.
  lakes: ["M532 352Q534 338 550 338Q566 340 566 352Q560 364 548 362Q534 364 532 352Z"],
  // Rajabasa, Karang, Pulosari, Halimun, Salak and Gede.
  volcanoes: [
    [352, 112, 62, 46], [491, 433, 54, 46], [502, 517, 44, 32], [902, 802, 58, 40], [976, 738, 68, 48], [1176, 760, 108, 80, true],
  ],
  sights: [
    // The names of the neighbours.
    [320, 56, 30], [350, 56, 24], [1056, 921, 24], [1100, 921, 24],
    [610, 236, 28], [772, 270, 34], [416, 410, 16], [789, 440, 20], [744, 568, 26], [780, 566, 28], [794, 678, 30], [106, 820, 30],
    [496, 664, 34], [528, 664, 16], [950, 336, 34], [1172, 416, 26], [1156, 532, 20], [1172, 620, 30], [394, 528, 12], [338, 618, 11],
    [222, 842, 12], [962, 904, 12], [984, 898, 12],
    [1064, 160, 11], [292, 134, 11], [154, 862, 12], [134, 868, 10], [196, 792, 10], [280, 786, 12], [300, 778, 10], [548, 350, 26],
  ],
  paddies: [
    [640, 268, 40, 24], [840, 290, 44, 26], [900, 236, 40, 24], [700, 384, 44, 26], [660, 400, 40, 24], [840, 410, 38, 22],
    [620, 372, 38, 22], [860, 440, 36, 22], [900, 460, 38, 22], [630, 508, 40, 24], [600, 580, 44, 26], [580, 640, 40, 24],
    [480, 600, 40, 24], [450, 650, 36, 22], [540, 700, 40, 24], [340, 660, 36, 22], [330, 744, 40, 24], [460, 760, 40, 22],
    [690, 716, 38, 22], [720, 780, 36, 22], [970, 220, 38, 22], [800, 200, 38, 22], [680, 236, 34, 20], [640, 566, 34, 20],
  ],
  fields: [
    [240, 40, 60, 34], [380, 10, 64, 36], [420, 90, 36, 22], [300, -60, 80, 44], [390, -110, 80, 44], [220, -110, 80, 44],
    [120, -120, 80, 50], [0, -60, 80, 44], [-120, -90, 90, 50], [-260, 0, 90, 50], [-400, 20, 90, 50], [890, 660, 40, 24],
    [900, 570, 40, 22], [1000, 570, 44, 24], [1040, 590, 34, 20], [1160, 700, 60, 30], [1240, 660, 70, 40], [1250, 560, 80, 44],
    [1290, 470, 80, 44], [1250, 360, 80, 44], [1330, 290, 80, 44], [1240, 280, 60, 34], [1400, 380, 80, 50], [1400, 600, 80, 50],
    [1010, 850, 50, 28], [1040, 790, 50, 28], [1150, 880, 70, 38], [1250, 920, 80, 44], [1100, 980, 70, 34], [1380, 940, 80, 44],
  ],
  trees: [
    [226, 60], [300, 20], [360, -10], [440, 20], [420, 50], [390, 150], [350, 160], [250, -40], [160, -70], [60, -50],
    [-20, -10], [-200, -20], [870, 640], [920, 640], [930, 580], [1050, 560], [1150, 650], [1210, 680], [1230, 610], [1200, 520],
    [1260, 520], [1220, 330], [1300, 360], [1360, 440], [1340, 540], [1320, 640], [880, 730], [866, 830], [1000, 800], [1020, 830],
    [1130, 840], [1200, 840], [1180, 960], [1000, 990], [1300, 880], [1340, 800],
  ],
  waves: [
    [40, 80], [30, 180], [160, 170], [180, 220], [90, 240], [290, 200], [330, 230], [310, 320], [350, 300], [360, 400],
    [320, 410], [340, 470], [230, 420], [170, 440], [100, 420], [40, 340], [70, 500], [210, 500], [280, 500], [340, 540],
    [150, 570], [60, 600], [190, 620], [20, 680], [150, 690], [440, 230], [450, 280], [490, 60], [560, 110], [580, 60],
    [640, 90], [660, 130], [700, 60], [730, 120], [780, 110], [860, 60], [870, 130], [960, 90], [990, 120], [1040, 40],
    [1100, 120], [1130, 170], [1190, 130], [1230, 180], [1180, 220], [1260, 100], [1340, 120], [1400, 60], [40, 920], [130, 940],
    [230, 930], [300, 860], [330, 940], [400, 850], [480, 860], [500, 940], [560, 840], [600, 920], [640, 970], [690, 940],
    [820, 1010], [900, 960], [840, 970], [420, 1000], [250, 1010], [560, 1020], [120, 1040], [-60, 860], [-100, 560], [-60, 420],
    [-140, 260], [-60, 160], [700, 1060], [860, 1070], [620, -60], [900, -50], [1100, -50],
  ],
  islands: [[-220, 420, 1], [1240, 60, 0.6], [1330, -20, 0.8], [-160, 960, 1], [610, 90, 0.6]],
  boats: [[130, 500], [360, 256], [486, 968], [340, 890], [800, 120], [916, 950], [1140, 208], [300, 456]],
  clouds: [[330, 250, 0.8, -52], [700, 420, 0.8, -124], [1130, 480, 0.9, -197], [240, 620, 0.9, -172], [900, 700, 0.8, -73]],
  towers: ["jakarta", "tangerang", "serpong", "depok"],
  works: ["cilegon", "cikande", "merak"],
  glow: [[1110, 354, 190], [1001, 399, 130], [577, 302, 120], [680, 311, 110], [1090, 635, 120], [956, 497, 110], [257, 106, 90]],
  seas: [["Laut Jawa", 730, 96], ["Selat Sunda", 330, 284], ["Samudra Hindia", 430, 910]],
  neighbours: [["Lampung", 336, 60], ["Jawa Barat", 1078, 926]],
  Sights,
});
