/** East Java as a picture, by day and by night: volcanoes, Madura, Bawean, and the strait to Bali. */

import { drawProvince } from "./province";
import { at, Crane, curve, outline, Palm, Parasol, Tree, Turtle, Waterfall, type Colors } from "./shared";

/** Runs or stands to the right; the feet are at 0, 0. */
function Bull({ fill, horn, run }: { fill: string; horn: string; run?: boolean }) {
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

function Sights({ c, night }: { c: Colors; night: boolean }) {
  const line = outline(c, night);
  const lit = { fill: c.window, opacity: night ? 1 : 0.8 };
  const brick = night ? "#7a4a4c" : "#d08a72";
  const brickDark = night ? "#5c383f" : "#b96f5a";
  const stone = night ? "#4b5878" : "#b9bfc4";
  const stoneDark = night ? "#3b4764" : "#a0a8b0";
  const hide = night ? "#6d5252" : "#b98f72";
  const hideDark = night ? "#564247" : "#9d765d";
  return (
    <>
      {/* The bridge to Madura; the route runs over its deck and between its towers */}
      <g transform="translate(706.5 383.5)">
        <path d="M-27 55 27 -55" stroke={c.metal} strokeWidth={43} strokeLinecap="butt" />
        <path d="M-27 55 27 -55" stroke={c.white} strokeWidth={38} strokeLinecap="butt" />
        {[24, -20].map((y) => (
          <g key={y} transform={`translate(${y * -0.49} ${y})`}>
            {[-24, 24].map((x) => (
              <g key={x}>
                <path
                  d={`M${x} -30 ${x - 9} 18M${x} -30 ${x - 5} 10M${x} -30 ${x + 9} -18M${x} -30 ${x + 5} -10`}
                  stroke={night ? "#ff9f7a" : c.metal}
                  strokeWidth={1}
                  strokeOpacity={0.8}
                />
                <path d={`M${x} 3V-32`} stroke={night ? "#a8605f" : "#d9776a"} strokeWidth={4.4} />
              </g>
            ))}
          </g>
        ))}
      </g>
      {/* Bawean, with its own kind of deer */}
      {at(606, 94, (
        <>
          <path d="M-7 -7V0M-4 -7V0M4 -7V0M7 -7V0" stroke={hideDark} strokeWidth={1.8} />
          <path d="M-9 -10Q-9 -14 -4 -13H4L8 -20 13 -18.5 11 -15.5 9 -8Q6 -5 0 -6H-6Q-9 -7 -9 -10Z" fill={hide} />
          <path d="M9 -20Q6 -24 7 -28M8 -24.5 11 -27.5M10.5 -20Q12 -24 16 -26M12.5 -23 11.5 -28" fill="none" stroke={hideDark} strokeWidth={1.3} />
        </>
      ))}
      {at(676, 104, <Palm c={c} />, 0.8)}
      {at(790, 150, (
        <>
          <path d="M-30 -5H31L24 4H-26Z" fill={c.metal} />
          <path d="M-24 -5V-13H20L23 -5ZM-16 -13V-19H12L15 -13Z" fill={c.white} {...line} />
          <path d="M-8 -19V-26H0V-19Z" fill={c.boxes[1]} />
          <path d="M-20 -11h5v3h-5zM-12 -11h5v3h-5zM-4 -11h5v3h-5zM4 -11h5v3h-5zM12 -11h5v3h-5zM5 -18h6v3h-6z" fill={night ? c.window : c.metal} />
        </>
      ))}
      {/* A compass on the open sea */}
      {at(176, 128, (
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
      {/* The bull race of Madura */}
      {at(884, 284, (
        <>
          <path d="M-42 0Q-46 -4 -42 -6Q-38 -10 -34 -5M-34 2q-4 1 -8 0" fill="none" stroke={c.shade} strokeOpacity={0.4} strokeWidth={2} />
          {at(8, -4, <Bull fill={hideDark} horn={c.white} run />)}
          <path d="M14 -16-28 0" stroke={c.boxes[2]} strokeWidth={2.4} />
          <path d="M-26 -1-18 -9-20 -19" fill="none" stroke={c.boxes[1]} strokeWidth={4} />
          <path d="M-20 -17-8 -16" stroke={c.boxes[0]} strokeWidth={2.6} />
          <circle cx={-19.5} cy={-24} r={3.4} fill={c.boxes[0]} />
          {at(4, 1, <Bull fill={hide} horn={c.white} run />)}
          <path d="M9 -17.5 12 -8" stroke={c.gold} strokeWidth={2.4} />
        </>
      ))}
      {/* The eternal fire near Bojonegoro */}
      {at(262, 346, (
        <>
          {night && <circle cy={-14} r={24} fill={c.gold} opacity={0.18} />}
          <path d="M0 -34Q13 -20 10 -10Q8 -2 0 -2Q-8 -2 -10 -10Q-11 -17 -5 -22Q-4 -17 -2 -17Q2 -24 0 -34Z" fill={night ? "#ff9b4a" : "#f0a24f"} />
          <path d="M1 -19Q7 -12 5 -7Q3 -3 0 -3Q-5 -3 -5 -8Q-4 -13 1 -19Z" fill={c.gold} />
          <path d="M-17 1a4 4 0 0 1 6 -4a5 5 0 0 1 8 0a5 5 0 0 1 8 0a4 4 0 0 1 9 4Z" fill={stone} {...line} />
        </>
      ))}
      {/* The old gate of Majapahit */}
      {at(402, 452, (
        <>
          {[-1, 1].map((side) => (
            <g key={side} transform={`scale(${side} 1)`}>
              <path d="M5 0V-42L9 -39V-34L12 -32V-26L15 -24V-17L18 -15V-5H21V0Z" fill={side < 0 ? brick : brickDark} {...line} />
              <path d="M5 -34H9M5 -25.5H12M5 -16.5H15M5 -5.5H18" stroke={side < 0 ? brickDark : brick} strokeWidth={1.7} />
            </g>
          ))}
          <path d="M-5 0H5V2H-5Z" fill={c.path} />
          <Tree c={c} x={-31} y={0} size={7} />
          <Tree c={c} x={31} y={0} size={6} />
        </>
      ))}
      {/* A stegodon, whose bones lie at Trinil */}
      {at(250, 480, (
        <>
          <path
            d="M-20 0V-13Q-20 -26 -6 -26Q0 -26 3 -25Q8 -31 15 -28Q22 -25 21 -14Q21 -4 26 -2L25 2Q16 2 15 -8Q12 -7 9 -9V0H3V-8H-10V0Z"
            fill={stone}
            {...line}
          />
          <path d="M3 -25Q11 -26 10 -17Q8 -11 4 -13Q0 -18 3 -25Z" fill={stoneDark} />
          <path d="M16 -10Q20 4 33 -3" fill="none" stroke={c.white} strokeWidth={3} />
          <circle cx={15} cy={-21} r={1.4} fill={c.shade} />
        </>
      ))}
      {/* Swans on the lake of Sarangan */}
      {at(28, 634, (
        <>
          <path d="M-8 0Q-9 -6 -3 -5H4Q2 -8 5 -11Q9 -11 9 -8L6 -7.5Q8 -4 6 0Z" fill={c.white} {...line} />
          <path d="M9 -9.5 12 -8.5 9 -7.7Z" fill={c.gold} />
        </>
      ))}
      {/* The peacock mask of Ponorogo */}
      {at(268, 760, (
        <>
          <path d="M0 -4-32 -14A34 34 0 0 1 32 -14Z" fill={night ? "#1f5a5c" : "#7fc0ae"} {...line} />
          {[-72, -48, -24, 0, 24, 48, 72].map((turn) => (
            <g key={turn} transform={`translate(0 -8) rotate(${turn})`}>
              <path d="M0 0V-24" stroke={night ? "#2f7d74" : "#5ba38f"} strokeWidth={1.6} />
              <circle cy={-25} r={4.4} fill={c.gold} />
              <circle cy={-25} r={2.4} fill={night ? "#143864" : "#4f86b8"} />
            </g>
          ))}
          <path d="M-11 -10-9 -18-4 -14H4L9 -18 11 -10Q12 1 0 3Q-12 1 -11 -10Z" fill={night ? "#a8653a" : "#e9a05c"} {...line} />
          <path d="M0 -14V-9M-10 -7 -6 -6M10 -7 6 -6M-10 -3 -6 -3.5M10 -3 6 -3.5" stroke={c.shade} strokeWidth={1.6} />
          <path d="M-5.5 -9.5h3.6v3h-3.6zM1.9 -9.5h3.6v3h-3.6z" fill={night ? c.window : c.white} />
          <path d="M-5 -3H5Q4 1.4 0 1.4Q-4 1.4 -5 -3Z" fill={night ? "#8a3a44" : "#c0564b"} />
        </>
      ))}
      {/* The arch of Gumul in Kediri */}
      {at(434, 636, (
        <>
          <path d="M-21 0V-24H21V0H8V-9a8 8 0 0 0-16 0V0Z" fill={c.walls[0]} {...line} />
          <path d="M-23 -24V-28H23V-24ZM-18 -28V-33H18V-28Z" fill={c.walls[1]} {...line} />
          <path d="M-17.5 -18h6v5h-6zM11.5 -18h6v5h-6zM-17.5 -9h6v5h-6zM11.5 -9h6v5h-6z" {...lit} />
        </>
      ), 0.9)}
      {/* The shark and the crocodile of Surabaya */}
      {at(710, 522, (
        <>
          <path d="M-14 0V-4H14V0ZM-10 -4V-8H10V-4Z" fill={c.walls[1]} {...line} />
          <path
            d="M5 -8Q17 -14 14 -26Q13 -32 15 -38L18 -45 13 -46 7 -38Q2 -30 3 -23Q3 -14 -4 -8Z"
            fill={night ? "#3f7a5c" : "#8cbf8a"}
            {...line}
          />
          <path d="M15 -20l5 -1.5-3.4 -3.6 4 -2.6-4.6 -2.8" fill={night ? "#3f7a5c" : "#8cbf8a"} />
          <path
            d="M-5 -8Q-17 -15 -13 -28Q-11 -38 -2 -43Q1 -37 -1 -32Q-4 -25 0 -18Q3 -12 4 -8Z"
            fill={night ? "#6f86ad" : "#a9bccb"}
            {...line}
          />
          <path d="M-13.5 -28-22 -30-14 -20ZM-6 -9-14 -3-3 -6Z" fill={night ? "#5b7097" : "#8fa6b8"} />
          <path d="M-7 -14Q-9 -24 -3 -34" fill="none" stroke={c.white} strokeWidth={2.6} />
          <path d="M-5.5 -37h.1M11.5 -39.5h.1" stroke={c.shade} strokeWidth={2.2} />
        </>
      ))}
      {/* The harbour of Gresik */}
      {at(648, 356, <Crane c={c} night={night} box={c.boxes[1]} />, 0.72)}
      {/* A whale shark off Probolinggo */}
      {at(984, 478, (
        <>
          <path d="M-22 0Q-6 -10 16 -8Q28 -6 29 0Q27 6 16 7Q-6 8 -22 0L-34 -9-29 0-34 8Z" fill={night ? "#2f4f80" : "#7fa9c4"} />
          <path d="M2 6 -5 14 10 7ZM-2 -8-7 -13 6 -8.6Z" fill={night ? "#28446f" : "#6d98b4"} />
          <path d="M-12 -1h.1M-5 -4h.1M-4 2h.1M3 -1h.1M9 -4.5h.1M10 2h.1M16 -1.5h.1" stroke={c.white} strokeWidth={2.4} />
        </>
      ))}
      {/* An apple tree in Batu */}
      {at(542, 612, (
        <>
          <path d="M0 0V-11" stroke={hideDark} strokeWidth={4} />
          <path d="M-15 -14a8 8 0 0 1 4 -11a11 11 0 0 1 20 -2a8.5 8.5 0 0 1 5 14q-6 5 -14 3q-9 3 -15 -4z" fill={c.treeDark} />
          <path d="M-10 -20a7 7 0 0 1 11 -7a7 7 0 0 1 2 9q-7 5 -13 -2z" fill={c.tree} />
          <path d="M-9 -14h.1M-2 -13h.1M6 -14h.1M-5 -21h.1M3 -21h.1M9 -20h.1" stroke={night ? "#d0606a" : "#dd5f58"} strokeWidth={4.6} />
        </>
      ))}
      {/* A temple between Blitar and Malang */}
      {at(552, 822, (
        <>
          <path d="M-19 0V-5H19V0ZM-12 -5V-19H12V-5ZM-10 -19V-25H10V-19ZM-7.5 -25V-31H7.5V-25ZM-4.5 -31V-37H4.5V-31Z" fill={stone} {...line} />
          <path d="M2 -5V-37H4.5V-31H7.5V-25H10V-19H12V-5Z" fill={stoneDark} opacity={0.6} />
          <path d="M-14 -19H14M-11.5 -25H11.5M-9 -31H9" stroke={stoneDark} strokeWidth={1.8} />
          <path d="M-3.5 -5v-9h7v9z" {...lit} />
          <Tree c={c} x={-25} y={0} size={5} />
        </>
      ), 0.86)}
      {/* The waterfalls below Semeru */}
      {at(636, 838, <Waterfall c={c} night={night} />, 0.72)}
      {/* Tobacco in Jember */}
      {at(870, 774, (
        <>
          {[-17, 0, 17].map((x, i) => (
            <g key={x} transform={`translate(${x} ${i === 1 ? 3 : 0})`}>
              <path d="M0 0V-25" stroke={c.treeDark} strokeWidth={2} />
              <path d="M0 -3Q-10 -3 -12 -11Q-3 -12 0 -3ZM0 -3Q10 -3 12 -11Q3 -12 0 -3ZM0 -12Q-8 -12 -9 -20Q-2 -20 0 -12ZM0 -12Q8 -12 9 -20Q2 -20 0 -12Z" fill={c.tree} stroke={c.treeDark} strokeWidth={0.9} />
              <path d="M-3 -26h.1M0 -29h.1M3 -26h.1" stroke={night ? "#b0708f" : "#e2a3bb"} strokeWidth={4} />
            </g>
          ))}
        </>
      ), 0.9)}
      {/* The crater lake of Ijen, where the sulphur burns blue */}
      {at(1046, 640, (
        <>
          {night && <circle cy={-22} r={24} fill="#4f9dff" opacity={0.25} />}
          <path d="M-27 0Q-16 -8 -12 -24Q0 -29 12 -24Q16 -8 27 0Z" fill={c.tree} />
          <path d="M4 -20 12 -24Q16 -8 27 0H8Z" fill={c.treeDark} />
          <ellipse cy={-23} rx={12} ry={4.6} fill={night ? "#2f8f9d" : "#7fd3cd"} stroke={c.sand} strokeWidth={1.6} />
          <path
            d={night ? "M-6 -23q-4 -6 1 -12q0 4 3 5q1 -4 0 -8q6 6 3 15z" : "M-5 -26q-5 -4 0 -8q5 -3 1 -8"}
            fill={night ? "#66b4ff" : "none"}
            stroke={night ? "none" : "#fff"}
            strokeWidth={4}
            opacity={0.9}
          />
        </>
      ))}
      {/* Banteng on the plain of Alas Purwo */}
      {at(1006, 846, <Bull fill={night ? "#4d3b42" : "#8a6350"} horn={c.white} />, 0.9)}
      {at(1048, 842, (
        <>
          <path d="M0 0Q1 -8 -6 -15M0 -7 7 -15" fill="none" stroke={hideDark} strokeWidth={2.2} />
          <path d="M-16 -15Q-10 -23 1 -22Q12 -23 17 -15Q0 -12 -16 -15Z" fill={c.treeDark} />
        </>
      ))}
      {/* The ferry to Bali */}
      {at(1224, 800, (
        <>
          <path d="M-30 -5H31L24 4H-26Z" fill={c.boxes[1]} />
          <path d="M-22 -5V-14H18L22 -5ZM-6 -14V-21H12L15 -14Z" fill={c.white} {...line} />
          <path d="M-17 -11h5v3h-5zM-9 -11h5v3h-5zM-1 -11h5v3h-5zM7 -11h5v3h-5zM1 -19h8v3h-8z" fill={night ? c.window : c.metal} />
        </>
      ), 0.62)}
      {/* The small temple in the sea at Balekambang */}
      {at(654, 968, (
        <>
          <path d="M-46 -20-16 -4" stroke={c.metal} strokeWidth={3} strokeDasharray="3 1.4" strokeLinecap="butt" />
          <ellipse rx={24} ry={8} fill={c.shallow} />
          <path d="M-18 1Q-16 -8 -4 -8H8Q18 -7 19 1Q0 7 -18 1Z" fill={stone} {...line} />
          <path d="M-6 -8V-13H8V-8Z" fill={c.walls[0]} {...line} />
          <path d="M-10 -13 1 -20 12 -13ZM-6 -19 1 -25 8 -19ZM-3 -24 1 -29 5 -24Z" fill={brickDark} />
          <Tree c={c} x={-11} y={-6} size={5} />
        </>
      ))}
      {/* The red island, and the beaches in the south */}
      {at(1052, 980, (
        <>
          <ellipse cy={1} rx={29} ry={7} fill={c.shallow} />
          <path d="M-22 0Q-14 -21 -2 -24Q12 -24 22 0Q0 6 -22 0Z" fill={brick} />
          <path d="M-13 -13Q-9 -23 -2 -24Q9 -24 15 -14Q4 -9 -13 -13Z" fill={c.tree} />
        </>
      ))}
      {at(46, 868, <Palm c={c} />)}
      {at(128, 874, <Palm c={c} />, 0.9)}
      {at(338, 884, <Palm c={c} />, 0.9)}
      {at(516, 916, <Parasol c={c} />)}
      {at(884, 896, <Palm c={c} />)}
      {at(858, 902, <Parasol c={c} />, 0.9)}
      {at(1112, 946, <Palm c={c} />)}
      {at(960, 966, <Turtle c={c} />)}
      {at(1136, 424, <Turtle c={c} />, 0.9)}
    </>
  );
}

export const { Scene: JatimScene, Outline: JatimOutline } = drawProvince({
  id: "jatim",
  // From the border with Rembang, around Gresik and Surabaya, to the cape of Baluran.
  northShore: [
    [204, 238], [260, 228], [330, 230], [400, 234], [460, 254], [510, 282], [560, 292], [606, 298], [648, 314], [678, 344],
    [690, 386], [700, 424], [734, 440], [766, 466], [772, 510], [758, 552], [756, 580], [794, 596], [862, 600], [912, 604],
    [956, 586], [990, 552], [1030, 528], [1080, 522], [1124, 530], [1166, 554], [1190, 606],
  ],
  northBeyond: [[[-1200, 200], [-400, 220], [-160, 226], [-20, 242], [80, 252], [150, 248]], []],
  // From the bay of Pacitan to the peninsula of Blambangan.
  southShore: [
    [26, 874], [80, 880], [140, 888], [200, 878], [262, 888], [330, 896], [400, 908], [470, 916], [540, 936], [600, 942],
    [670, 934], [740, 922], [810, 914], [880, 908], [950, 916], [1016, 932], [1070, 950], [1130, 966], [1180, 970],
  ],
  southBeyond: [[[-1200, 820], [-400, 850], [-100, 862]], []],
  eastBorder: [[1192, 680], [1196, 760], [1186, 820], [1190, 870], [1186, 916], [1214, 950]],
  eastIsCoast: true,
  westBorder: [
    [14, 800], [26, 720], [16, 650], [10, 580], [44, 510], [84, 450], [140, 384], [204, 326], [214, 286],
  ],
  // Madura and Bawean.
  isles: [
    [
      [690, 300], [712, 268], [750, 250], [806, 246], [870, 242], [940, 240], [1000, 228], [1050, 206], [1100, 202], [1140, 218],
      [1146, 246], [1112, 276], [1062, 316], [1030, 370], [1004, 408], [958, 416], [908, 392], [856, 374], [790, 356], [724, 344],
    ],
    [[584, 98], [594, 64], [630, 44], [676, 52], [698, 86], [684, 114], [644, 126], [604, 120]],
  ],
  farIsles: [
    [
      [1268, 744], [1310, 722], [1400, 730], [1500, 742], [1620, 722], [1760, 762], [1840, 830], [1780, 900], [1660, 950],
      [1590, 1010], [1530, 990], [1480, 930], [1380, 880], [1300, 840], [1262, 790],
    ],
  ],
  highlands: [
    curve([[230, 640], [280, 600], [336, 620], [340, 690], [326, 740], [256, 760], [216, 700]], true).d,
    curve(
      [
        [420, 690], [470, 640], [560, 590], [640, 620], [700, 670], [780, 680], [790, 760], [750, 830], [670, 860], [620, 820],
        [560, 780], [480, 750], [430, 740],
      ],
      true,
    ).d,
    curve([[884, 690], [920, 646], [990, 620], [1070, 612], [1130, 650], [1120, 710], [1040, 736], [970, 740], [900, 736]], true).d,
    curve([[-60, 560], [10, 500], [60, 530], [120, 600], [90, 660], [20, 690], [-50, 650]], true).d,
  ].join(""),
  // Bengawan Solo and Brantas, and smaller rivers in the east.
  rivers: [
    [
      [-500, 560], [-200, 520], [0, 500], [110, 492], [200, 430], [260, 416], [340, 412], [410, 392], [440, 330], [500, 326],
      [544, 318], [562, 292],
    ],
    [
      [540, 690], [548, 752], [522, 812], [440, 826], [352, 776], [334, 700], [352, 630], [380, 586], [460, 566], [560, 552],
      [600, 590], [680, 600], [724, 584], [758, 566],
    ],
    [[902, 740], [890, 800], [906, 850], [892, 906]],
    [[914, 706], [908, 650], [950, 612], [980, 552]],
    [[1060, 724], [1090, 790], [1084, 870], [1070, 950]],
  ],
  mainRivers: 2,
  // The road along the north coast, the toll road past Surabaya, and the road through the south.
  roads: [
    [
      [-400, 290], [60, 306], [220, 290], [340, 296], [440, 306], [540, 344], [620, 420], [640, 500], [690, 570], [790, 622],
      [900, 618], [960, 606], [1040, 552], [1110, 556], [1162, 590], [1172, 680], [1170, 770],
    ],
    [
      [-400, 460], [40, 470], [150, 500], [230, 566], [320, 536], [420, 506], [520, 486], [620, 480], [626, 560], [660, 640],
      [620, 710], [560, 760], [450, 806], [350, 812], [250, 822], [150, 800], [60, 850], [-100, 820], [-400, 790],
    ],
    [[620, 710], [660, 760], [760, 846], [870, 820], [950, 824], [1040, 800], [1120, 780], [1170, 770]],
  ],
  // The lake of Sarangan, and Karangkates.
  lakes: [
    "M8 634Q12 620 28 622Q48 620 48 636Q42 648 26 645Q12 647 8 634Z",
    "M478 836Q486 824 500 830Q518 826 520 838Q514 850 498 845Q484 850 478 836Z",
  ],
  // Lawu, Wilis, Kelud, Arjuno, Bromo, Semeru, Argopuro and Raung.
  volcanoes: [
    [30, 566, 54, 42], [298, 648, 50, 36], [450, 730, 42, 34, true], [588, 662, 46, 38], [694, 706, 32, 22, true],
    [708, 820, 72, 60, true], [914, 698, 36, 26], [1110, 684, 34, 28, true],
  ],
  sights: [
    [262, 330, 26], [402, 432, 40], [252, 466, 34], [28, 632, 24], [268, 740, 36], [434, 621, 26], [710, 500, 28], [648, 340, 22],
    [542, 598, 21], [550, 806, 24], [636, 825, 24], [870, 760, 28], [1046, 626, 28], [1026, 832, 38], [499, 837, 25], [46, 860, 14],
    [128, 866, 12], [338, 876, 12], [516, 908, 14], [872, 890, 26], [1112, 938, 14],
  ],
  paddies: [
    [176, 380, 46, 28], [330, 336, 42, 26], [536, 416, 40, 28], [332, 448, 44, 26], [146, 548, 40, 26], [204, 520, 38, 24],
    [130, 420, 40, 24], [336, 502, 40, 24], [486, 446, 40, 24], [616, 520, 34, 24], [150, 640, 40, 26], [106, 742, 36, 26],
    [186, 762, 40, 24], [212, 846, 48, 28], [300, 846, 44, 26], [430, 868, 48, 28], [480, 880, 44, 26], [730, 880, 48, 28],
    [788, 880, 44, 26], [800, 764, 34, 24], [936, 860, 44, 28], [1030, 890, 48, 28], [1130, 910, 44, 28], [1120, 820, 46, 28], [1040, 770, 40, 24],
    [806, 288, 38, 20], [1030, 296, 38, 22], [990, 268, 36, 18],
  ],
  fields: [
    [-60, 330, 80, 50], [-40, 420, 90, 60], [60, 380, 70, 44], [-70, 600, 90, 50], [-60, 720, 80, 60], [-170, 420, 80, 60],
    [-180, 560, 90, 60], [-180, 700, 80, 60], [-300, 340, 80, 60], [-310, 640, 90, 60], [1400, 790, 80, 44], [1540, 800, 90, 60],
    [1640, 860, 80, 60], [1500, 900, 70, 50],
  ],
  trees: [
    [-20, 290], [130, 300], [164, 290], [4, 400], [-6, 520], [-20, 680], [-30, 790], [-100, 380], [-110, 530], [-120, 660],
    [-220, 480], [1286, 760], [1330, 750], [1300, 800], [1350, 830], [1440, 770], [1450, 850], [1600, 780], [1580, 920], [1700, 820],
  ],
  waves: [
    [30, 60], [100, 200], [280, 70], [330, 180], [420, 60], [470, 190], [540, 40], [540, 180], [760, 60], [760, 210], [840, 90],
    [900, 180], [960, 60], [1010, 150], [1100, 60], [1180, 140], [1240, 90], [1200, 420], [1150, 330], [1186, 480], [800, 420],
    [900, 450], [830, 530], [960, 530], [1240, 560], [1290, 460], [1330, 640], [1212, 700], [1226, 880], [-60, 140], [-140, 60],
    [-50, 30], [1320, 30], [1340, 260], [200, -50], [480, -60], [760, -50], [1040, -40], [30, 930], [160, 960], [290, 930],
    [370, 970], [500, 970], [570, 980], [760, 970], [850, 950], [1160, 1000], [1280, 960], [-60, 900], [100, 1040], [420, 1050],
    [760, 1050], [1100, 1050],
  ],
  islands: [[1186, 268, 0.7], [1282, 330, 1], [-70, 170, 1], [846, 968, 0.8], [1400, 420, 1], [1300, 1010, 1]],
  boats: [[400, 160], [1010, 130], [828, 440], [1100, 500], [300, 960], [760, 960]],
  clouds: [[240, 560, 0.8, -52], [560, 480, 0.8, -124], [1000, 460, 0.9, -197], [900, 860, 0.9, -172], [420, 700, 0.8, -73]],
  towers: ["surabaya", "malang", "sidoarjo"],
  works: ["gresik", "pasuruan", "kediri"],
  glow: [[668, 470, 170], [592, 735, 130], [375, 690, 110], [200, 580, 110], [935, 800, 120], [1144, 716, 100]],
  seas: [["Laut Jawa", 1060, 96], ["Selat Madura", 838, 500], ["Samudra Hindia", 420, 958]],
  neighbours: [["Jawa Tengah", 84, 342], ["Bali", 1330, 790]],
  Sights,
});
