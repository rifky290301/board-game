/** Central Java as a picture, by day and by night: temples, volcanoes, and Karimunjawa in the sea. */

import { drawProvince } from "./province";
import { at, Crane, curve, outline, Palm, Parasol, Tree, Turtle, Waterfall, type Colors } from "./shared";

function Sights({ c, night }: { c: Colors; night: boolean }) {
  const line = outline(c, night);
  const lit = { fill: c.window, opacity: night ? 1 : 0.8 };
  const brick = night ? "#7a4a4c" : "#d08a72";
  const brickDark = night ? "#5c383f" : "#b96f5a";
  const stone = night ? "#4b5878" : "#b9bfc4";
  const stoneDark = night ? "#3b4764" : "#a0a8b0";
  return (
    <>
      {/* Karimunjawa and its ferry */}
      {at(606, 112, <Palm c={c} />, 0.9)}
      {at(560, 178, <Turtle c={c} />)}
      {at(790, 128, (
        <>
          <path d="M-30 -5H31L24 4H-26Z" fill={c.metal} />
          <path d="M-24 -5V-13H20L23 -5ZM-16 -13V-19H12L15 -13Z" fill={c.white} {...line} />
          <path d="M-8 -19V-26H0V-19Z" fill={c.boxes[0]} />
          <path d="M-20 -11h5v3h-5zM-12 -11h5v3h-5zM-4 -11h5v3h-5zM4 -11h5v3h-5zM12 -11h5v3h-5zM5 -18h6v3h-6z" fill={night ? c.window : c.metal} />
        </>
      ))}
      {/* A compass on the open sea */}
      {at(176, 140, (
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
      {/* Shallots from Brebes */}
      {at(166, 436, (
        <>
          <path
            d="M-15 -14q-3 -7 -7 -9M-15 -14v-11M-15 -14q3 -7 6 -9M15 -14q-3 -7 -6 -9M15 -14v-11M15 -14q3 -7 7 -9M0 -18q-3 -8 -7 -10M0 -18v-13M0 -18q3 -8 7 -10"
            fill="none"
            stroke={c.treeDark}
            strokeWidth={2.6}
          />
          <path
            d="M-15 0Q-23 -1 -22 -7Q-21 -12 -15 -16Q-9 -12 -8 -7Q-7 -1 -15 0ZM15 0Q7 -1 8 -7Q9 -12 15 -16Q21 -12 22 -7Q23 -1 15 0ZM0 2Q-10 1 -9 -7Q-8 -14 0 -19Q8 -14 9 -7Q10 1 0 2Z"
            fill={night ? "#7d4f70" : "#dba0b9"}
            {...line}
          />
          <path d="M-3 0Q-7 -8 0 -17M3 0Q7 -8 0 -17M-15 -1V-14M15 -1V-14" fill="none" stroke={c.shade} strokeOpacity={0.35} strokeWidth={1} />
        </>
      ))}
      {/* Batik drying in Pekalongan */}
      {at(500, 424, (
        <>
          <path d="M-28 0V-25M28 0V-25" stroke={c.metal} strokeWidth={2.4} />
          <path d="M-28 -23Q0 -18 28 -23" fill="none" stroke={c.metal} strokeWidth={1.4} />
          <path d="M-24 -22H-10V-3H-24Z" fill={c.boxes[0]} {...line} />
          <path d="M-7 -21H7V-2H-7Z" fill={c.boxes[1]} {...line} />
          <path d="M10 -21H24V-3H10Z" fill={c.boxes[2]} {...line} />
          <path
            d="M-24 -8-10 -20M-22 -3-10 -13M-24 -15-16 -22M10 -8 24 -20M12 -3 24 -13M10 -15 18 -21"
            stroke={c.white}
            strokeWidth={1.6}
            opacity={0.8}
          />
          <path d="M-3 -16h.1M3 -16h.1M0 -12h.1M-3 -8h.1M3 -8h.1" stroke={c.white} strokeWidth={3} />
        </>
      ))}
      {/* An old steam engine from Ambarawa */}
      {at(572, 484, (
        <>
          <path d="M-46 3H42" stroke={c.metal} strokeWidth={2} />
          <path
            d="M27 -33a6 6 0 0 1 9 -5a7.5 7.5 0 0 1 13 -4a6 6 0 0 1 4 10q-6 3 -12 1q-8 4 -14 -2z"
            fill={night ? c.metal : "#fff"}
            opacity={night ? 0.6 : 0.95}
          />
          <path d="M-41 -3V-15H-25V-3ZM-22 -3V-24H-9V-3Z" fill={night ? "#38466b" : "#7f8f9f"} />
          <path d="M-9 -4V-17H20Q25 -17 25 -10.5Q25 -4 20 -4Z" fill={night ? "#2c3858" : "#6b7b8c"} />
          <path d="M-25 -24H-6V-27.5H-25ZM14 -17V-24H12L13 -28H22L23 -24H21V-17ZM0 -17Q0 -22.5 4 -22.5Q8 -22.5 8 -17Z" fill={night ? "#1f2942" : "#566475"} />
          <path d="M-19 -20h7v7h-7z" {...lit} />
          <path d="M25 -5 33 1.5H22Z" fill={brick} />
          <path d="M-9 -7.5H25" stroke={brick} strokeWidth={2} />
          <g fill={brickDark} stroke={c.walls[0]} strokeWidth={1.4}>
            <circle cx={-37} cy={-1} r={3.2} />
            <circle cx={-29} cy={-1} r={3.2} />
            <circle cx={-15} cy={-2.5} r={4.8} />
            <circle cx={-4} cy={-2.5} r={4.8} />
            <circle cx={7} cy={-2.5} r={4.8} />
            <circle cx={18} cy={-1} r={3.2} />
          </g>
        </>
      ))}
      {/* The port of Semarang, and Lawang Sewu */}
      {at(662, 362, <Crane c={c} night={night} box={c.boxes[1]} />, 0.8)}
      {at(806, 428, (
        <>
          <path d="M-36 0V-17H36V0Z" fill={c.walls[1]} {...line} />
          <path d="M-39 -16 -33 -25H33L39 -16Z" fill={c.roof} />
          <path d="M-19 0V-30H-8V0ZM8 0V-30H19V0Z" fill={c.walls[0]} {...line} />
          <path d="M-20.5 -29.5Q-13.5 -43 -6.5 -29.5ZM6.5 -29.5Q13.5 -43 20.5 -29.5Z" fill={c.roofCool} />
          <path
            d="M-33 -3v-8h3v8zM-27.5 -3v-8h3v8zM-5 -3v-8h3v8zM2 -3v-8h3v8zM24.5 -3v-8h3v8zM30 -3v-8h3v8zM-16.5 -17v-8h2.5v8zM-13 -17v-8h2.5v8zM10.5 -17v-8h2.5v8zM14 -17v-8h2.5v8zM-16.5 -3v-8h6v8zM10.5 -3v-8h6v8z"
            {...lit}
          />
        </>
      ), 0.8)}
      {/* The brick minaret of Kudus */}
      {at(822, 326, (
        <>
          <path d="M-14 0V-8H14V0ZM-11 -8V-14H11V-8ZM-7.5 -14V-30H7.5V-14ZM-10.5 -30V-35H10.5V-30Z" fill={brick} {...line} />
          <path d="M0 0V-35H10.5V-30H7.5V-14H11V-8H14V0Z" fill={brickDark} opacity={0.6} />
          <path d="M-6.5 -35V-42M6.5 -35V-42M0 -35V-42" stroke={c.shade} strokeWidth={1.6} />
          <path d="M-13 -41 0 -49 13 -41ZM-7 -47.5 0 -55 7 -47.5Z" fill={c.roof} />
          <path d="M-3.5 -25h.1M3.5 -25h.1M-3.5 -19h.1M3.5 -19h.1" stroke={c.white} strokeWidth={2.8} />
          <path d="M-2.5 0v-6h5v6z" {...lit} />
        </>
      ), 0.86)}
      {/* An old oil well in the teak forest of Cepu */}
      {at(1042, 502, (
        <>
          <Tree c={c} x={-34} y={0} size={8} />
          <Tree c={c} x={34} y={1} size={7} />
          <path d="M-7 0 0 -20 7 0M-3.5 -9H3.5" fill="none" stroke={c.metal} strokeWidth={2.6} />
          <path d="M-20 -14 17 -25" stroke={night ? "#8a5560" : "#cf8d7c"} strokeWidth={3.6} />
          <path d="M-20 -21Q-27 -14 -21 -6L-17 -14Z" fill={night ? "#8a5560" : "#cf8d7c"} />
          <path d="M-22 -7V0M-26 0H-17" stroke={c.metal} strokeWidth={1.8} />
          <path d="M11 -4h11v4h-11z" fill={c.boxes[2]} />
          <path d="M16.5 -4V-24" stroke={c.metal} strokeWidth={1.8} />
        </>
      ))}
      {/* A temple on the plateau of Dieng, between the steam of the craters */}
      {at(362, 474, (
        <>
          <path d="M-22 0q-6 -6 0 -11q5 -5 0 -11M24 0q-5 -5 1 -10q5 -4 0 -9" fill="none" stroke={night ? c.metal : "#fff"} strokeWidth={4.5} opacity={night ? 0.5 : 0.85} />
          <path d="M-15 0V-4H15V0ZM-10 -4V-15H10V-4ZM-8 -15V-19H8V-15ZM-6 -19V-23H6V-19ZM-3.5 -23V-27H3.5V-23Z" fill={stone} {...line} />
          <path d="M-11.5 -14.5H11.5M-9 -19H9M-7 -23H7" stroke={stoneDark} strokeWidth={1.6} />
          <path d="M-3 -4v-7h6v7z" {...lit} />
        </>
      ))}
      {/* Borobudur */}
      {at(636, 722, (
        <>
          <path d="M-32 0V-5H32V0ZM-27 -5V-10H27V-5ZM-21 -10V-14.5H21V-10ZM-15 -14.5V-18.5H15V-14.5Z" fill={stone} {...line} />
          <path d="M-32 -5H32M-27 -10H27M-21 -14.5H21" stroke={stoneDark} strokeWidth={1.5} />
          <path d="M-6.5 -18.5Q-7 -28 0 -29Q7 -28 6.5 -18.5ZM-1 -28V-36H1V-28Z" fill={stoneDark} />
          <path
            d="M-26.5 -10q0 -5 2.5 -5t2.5 5zM21.5 -10q0 -5 2.5 -5t2.5 5zM-20.5 -14.5q0 -5 2.5 -5t2.5 5zM15.5 -14.5q0 -5 2.5 -5t2.5 5zM-13 -18.5q0 -5 2.5 -5t2.5 5zM8 -18.5q0 -5 2.5 -5t2.5 5z"
            fill={stoneDark}
          />
          <path d="M-2.5 0v-4h5v4z" {...lit} />
        </>
      ), 0.72)}
      {/* The towers of Prambanan */}
      {at(872, 790, (
        <>
          <path d="M-42 0V-5H42V0Z" fill={stoneDark} {...line} />
          {([[-27, 0.66], [27, 0.66], [0, 1]] as const).map(([x, size]) => (
            <g key={x} transform={`translate(${x} -5) scale(${size})`}>
              <path d="M-11 0V-13L-9 -15V-24L-7 -26V-35L-5 -37V-44L0 -56 5 -44V-37L7 -35V-26L9 -24V-15L11 -13V0Z" fill={stone} {...line} />
              <path d="M2 0V-52L5 -44V-37L7 -35V-26L9 -24V-15L11 -13V0Z" fill={stoneDark} opacity={0.7} />
              <path d="M-11 -13.5H11M-9 -24.5H9M-7 -35.5H7" stroke={stoneDark} strokeWidth={1.8} />
              <path d="M-3 0v-8h6v8z" {...lit} />
            </g>
          ))}
        </>
      ))}
      {/* The Tugu monument of Yogyakarta */}
      {at(742, 862, (
        <>
          <path d="M-13 0V-4H13V0ZM-9 -4V-15H9V-4ZM-5 -15-3.5 -34H3.5L5 -15Z" fill={c.white} {...line} />
          <path d="M-3.5 -34 0 -45 3.5 -34ZM-9 -15H9V-13H-9ZM-9 -6H9V-4H-9Z" fill={c.gold} />
          {night && <circle cy={-40} r={9} fill={c.gold} opacity={0.2} />}
        </>
      ), 0.86)}
      {/* A joglo in Solo */}
      {at(812, 652, (
        <>
          <path d="M-26 0H26V3H-26Z" fill={c.metal} />
          <path d="M-21 0V-12M-11 0V-13M11 0V-13M21 0V-12" stroke={c.shade} strokeWidth={2} />
          <path d="M-8 0V-11H8V0Z" {...lit} />
          <path d="M-28 -11 -14 -16.5 -8 -27H8L14 -16.5 28 -11Z" fill={c.roof} />
          <path d="M-14 -16.5H14" stroke={brickDark} strokeWidth={1.2} opacity={0.6} />
        </>
      ), 0.72)}
      {/* The waterfall at Tawangmangu */}
      {at(982, 688, <Waterfall c={c} night={night} />, 0.74)}
      {/* The harbour of Cilacap, and the beaches in the south */}
      {at(112, 868, <Crane c={c} night={night} box={c.boxes[0]} />, 0.72)}
      {at(430, 838, <Palm c={c} />, 1.1)}
      {at(546, 856, <Palm c={c} />)}
      {at(516, 846, <Parasol c={c} />)}
      {at(110, 916, <Palm c={c} />)}
      {at(196, 918, <Palm c={c} />, 0.9)}
      {at(884, 892, <Palm c={c} />, 0.9)}
      {at(640, 962, <Turtle c={c} />)}
    </>
  );
}

export const { Scene: JatengScene, Outline: JatengOutline } = drawProvince({
  id: "jateng",
  // From Losari around the Muria mountain to the border with Tuban.
  northShore: [
    [48, 296], [80, 286], [120, 282], [170, 296], [230, 298], [290, 318], [338, 322], [390, 306], [445, 298], [500, 312],
    [550, 330], [600, 332], [650, 356], [690, 378], [724, 384], [748, 352], [762, 306], [766, 250], [774, 200], [800, 172],
    [840, 162], [890, 174], [940, 196], [990, 216], [1040, 222], [1100, 222], [1160, 212],
  ],
  northBeyond: [
    [[-1200, 230], [-400, 250], [-160, 262], [-60, 280]],
    [[1240, 200], [1400, 196], [2400, 180]],
  ],
  // From the lagoon behind Nusakambangan to the bay of Pacitan.
  southShore: [
    [54, 850], [96, 866], [140, 878], [190, 880], [240, 868], [300, 850], [365, 838], [430, 844], [500, 854], [560, 872],
    [620, 906], [670, 940], [710, 950], [760, 934], [820, 916], [880, 906], [950, 890], [1012, 880],
  ],
  southBeyond: [
    [[-1200, 800], [-400, 830], [-100, 838]],
    [[1080, 896], [1180, 906], [1400, 930], [2400, 950]],
  ],
  eastBorder: [
    [1168, 290], [1176, 350], [1162, 430], [1184, 500], [1180, 570], [1130, 610], [1120, 660], [1150, 710], [1110, 770],
    [1050, 806], [1030, 846],
  ],
  westBorder: [[62, 800], [40, 740], [20, 670], [34, 600], [30, 530], [60, 440], [40, 370]],
  // Karimunjawa, and Nusakambangan before Cilacap.
  isles: [
    [[584, 98], [602, 70], [640, 56], [682, 64], [702, 88], [690, 114], [656, 126], [616, 122]],
    [[70, 914], [120, 902], [190, 906], [240, 920], [196, 934], [120, 932]],
  ],
  highlands: [
    curve(
      [
        [140, 520], [200, 440], [300, 416], [400, 440], [520, 446], [640, 470], [730, 516], [752, 600], [772, 680], [712, 750],
        [600, 690], [520, 720], [430, 700], [330, 702], [230, 690], [130, 640],
      ],
      true,
    ).d,
    curve([[1006, 700], [1050, 654], [1110, 662], [1130, 710], [1090, 760], [1030, 764]], true).d,
    curve([[840, 262], [880, 226], [950, 238], [960, 280], [900, 306], [850, 300]], true).d,
  ].join(""),
  // Serayu, Bengawan Solo, Lusi, Progo and Pemali.
  rivers: [
    [[476, 560], [446, 606], [430, 676], [350, 700], [290, 712], [236, 742], [214, 800], [222, 872]],
    [
      [986, 836], [916, 822], [890, 752], [912, 700], [938, 652], [956, 596], [1010, 566], [1070, 582], [1130, 576], [1200, 556],
      [1300, 520], [1500, 480],
    ],
    [[1040, 452], [980, 506], [900, 508], [850, 484], [826, 440], [790, 400], [762, 330]],
    [[600, 566], [576, 640], [560, 700], [606, 770], [628, 830], [642, 922]],
    [[214, 560], [214, 470], [176, 390], [168, 340], [172, 296]],
  ],
  mainRivers: 2,
  // The road along the north coast, the toll road to Solo, and the road through the south.
  roads: [
    [
      [-400, 330], [40, 384], [170, 394], [300, 402], [400, 396], [500, 384], [600, 416], [690, 452], [790, 402], [860, 376],
      [950, 356], [1040, 334], [1130, 330], [1300, 320], [1700, 310],
    ],
    [[690, 452], [704, 510], [738, 590], [806, 622], [850, 700], [930, 672], [1030, 640], [1130, 640], [1300, 650], [1700, 640]],
    [[-400, 720], [40, 716], [160, 712], [270, 706], [330, 750], [420, 742], [540, 758], [640, 756], [750, 756], [830, 706]],
  ],
  // Rawa Pening, Kedung Ombo and Gajah Mungkur.
  lakes: [
    "M694 566Q704 552 720 558Q738 556 736 570Q728 582 712 578Q698 580 694 566Z",
    "M826 566Q838 550 856 556Q880 550 884 566Q874 580 858 576Q838 584 826 566Z",
    "M984 838Q990 820 1004 826Q1022 824 1018 842Q1008 856 998 850Q986 852 984 838Z",
  ],
  // Slamet, Sindoro, Sumbing, Merbabu, Merapi, Muria and Lawu.
  volcanoes: [
    [316, 610, 58, 44, true], [560, 598, 44, 34], [606, 604, 44, 36], [716, 648, 46, 30], [708, 730, 48, 40, true],
    [892, 294, 48, 32], [1104, 702, 54, 42],
  ],
  sights: [
    [166, 424, 30], [500, 412, 34], [574, 468, 46], [806, 414, 34], [822, 304, 26], [1042, 490, 42], [362, 460, 32],
    [636, 710, 26], [872, 764, 46], [742, 842, 22], [812, 642, 24], [982, 676, 24], [430, 828, 16], [532, 846, 28],
    [884, 884, 14], [715, 568, 28], [855, 566, 36], [1001, 838, 24], [662, 346, 24], [112, 850, 22],
  ],
  paddies: [
    [120, 392, 50, 30], [290, 370, 50, 26], [400, 420, 46, 30], [640, 420, 44, 28], [960, 420, 54, 34], [1030, 380, 50, 30],
    [820, 520, 50, 28], [1120, 480, 40, 28], [950, 550, 50, 28], [100, 780, 60, 40], [130, 720, 50, 30], [290, 800, 60, 34],
    [440, 800, 50, 28], [560, 820, 60, 34], [300, 740, 44, 24], [920, 740, 44, 26], [860, 700, 40, 24], [990, 750, 46, 28],
    [1080, 640, 44, 26], [940, 290, 40, 24], [1040, 320, 44, 24], [650, 850, 44, 30], [420, 570, 40, 24], [230, 420, 44, 26],
    [780, 480, 44, 24],
  ],
  fields: [
    [-60, 360, 80, 50], [-40, 470, 90, 60], [-70, 600, 90, 50], [-40, 720, 70, 60], [-170, 420, 80, 60], [-180, 560, 90, 60],
    [-180, 700, 80, 60], [1230, 280, 80, 50], [1240, 400, 70, 60], [1240, 620, 80, 50], [1200, 740, 80, 60], [1140, 840, 70, 44],
    [1290, 800, 90, 60], [1340, 340, 80, 60], [1350, 580, 80, 70], [1350, 700, 70, 50],
  ],
  trees: [
    [-20, 330], [4, 410], [-6, 560], [0, 660], [10, 780], [-100, 400], [-110, 530], [-120, 660], [1200, 250], [1200, 340],
    [1204, 450], [1210, 580], [1160, 660], [1190, 680], [1160, 790], [1080, 850], [1230, 850], [1290, 460], [1290, 700],
    [-220, 480], [1320, 260],
  ],
  waves: [
    [30, 60], [100, 220], [260, 80], [320, 230], [420, 60], [380, 170], [470, 130], [500, 250], [540, 40], [600, 200], [660, 290],
    [720, 230], [740, 40], [850, 60], [900, 120], [960, 60], [1050, 150], [1130, 60], [1180, 140], [1240, 90], [-60, 140],
    [-140, 60], [-50, 30], [1320, 30], [200, -50], [480, -60], [760, -50], [1040, -40], [30, 960], [160, 970], [290, 910],
    [370, 900], [360, 970], [500, 910], [550, 960], [760, 980], [850, 950], [960, 930], [1040, 960], [1140, 950], [1250, 980],
    [-60, 900], [100, 1040], [420, 1050], [760, 1050], [1100, 1050], [560, 1020],
  ],
  islands: [[540, 66, 0.6], [752, 72, 0.7], [-70, 200, 1], [1270, 140, 1], [1290, 990, 1]],
  boats: [[400, 226], [296, 128], [946, 112], [300, 956], [880, 976]],
  clouds: [[240, 560, 0.9, -52], [660, 560, 0.8, -124], [1000, 460, 0.9, -197], [900, 830, 0.9, -172], [420, 700, 0.8, -73]],
  towers: ["semarang", "solo", "yogyakarta"],
  works: ["kudus", "kendal", "cepu"],
  glow: [[715, 430, 160], [872, 650, 130], [705, 780, 140], [180, 340, 130], [265, 650, 110], [900, 320, 110]],
  seas: [["Laut Jawa", 1040, 96], ["Samudra Hindia", 460, 944]],
  neighbours: [["Jawa Barat", 18, 540, -90], ["Jawa Timur", 1179, 420, 90]],
  Sights,
});
