/** Bali as a picture, by day and by night: temples, rice terraces, and the straits to Java and Lombok. */

import { drawProvince } from "./province";
import { at, Bull, curve, outline, Palm, Parasol, Plane, Tree, Turtle, type Colors, type Point } from "./shared";

/** Stacked thatched roofs, smaller towards the top; the foot is at 0, 0. */
function Meru({ tiers, roof, wall, line }: { tiers: number; roof: string; wall: string; line: object }) {
  const step = 5.4;
  return (
    <>
      <path d={`M-5 0V-6H5V0ZM-1.4 -6V${-6 - tiers * step}H1.4V-6Z`} fill={wall} {...line} />
      {Array.from({ length: tiers }, (_, i) => {
        const half = 11 - (i * 7.5) / tiers;
        const y = -6 - i * step;
        return <path key={i} d={`M${-half} ${y}L${-half * 0.36} ${y - 5}H${half * 0.36}L${half} ${y}Z`} fill={roof} />;
      })}
      <path d={`M0 ${-6 - tiers * step}v-5`} stroke={roof} strokeWidth={1.6} />
    </>
  );
}

/** The two halves of a Balinese gate; the foot is at 0, 0. */
function SplitGate({ light, dark, line }: { light: string; dark: string; line: object }) {
  return [-1, 1].map((side) => (
    <g key={side} transform={`scale(${side} 1)`}>
      <path d="M4 0V-33L7 -31 8 -26 11 -25 11.5 -19 15 -18 15.5 -11 19 -10V0Z" fill={side < 0 ? light : dark} {...line} />
      <path d="M4 -25.5H8M4 -18.5H11.5M4 -10.5H15.5M4 -3.5H19" stroke={side < 0 ? dark : light} strokeWidth={1.5} />
    </g>
  ));
}

/** A narrow boat with two outriggers and a slanted sail. */
function Jukung({ sail, hull, c }: { sail: string; hull: string; c: Colors }) {
  return (
    <>
      <path d="M-20 -3Q-16 -1 -12 -1H12Q17 -1 21 -5Q19 3 13 4H-12Q-18 3 -20 -3Z" fill={hull} />
      <path d="M-15 8H17M-8 0Q-10 4 -8 8M9 0Q11 4 9 8" fill="none" stroke={c.metal} strokeWidth={1.6} />
      <path d="M0 -1-10 -33 18 -14Z" fill={sail} />
      <path d="M-3.4 -12-6.8 -22.6 12 -10.4 6 -7Z" fill={c.white} opacity={0.75} />
    </>
  );
}

/** A tall bamboo pole that bends under its decoration; the foot is at 0, 0. */
function Penjor({ c }: { c: Colors }) {
  return (
    <>
      <path d="M0 0Q-2 -26 5 -35Q11 -41 15 -33" fill="none" stroke={c.gold} strokeWidth={1.9} />
      <path d="M-1 -10l5 -2M-.6 -17l5.4 -2M.6 -24l5.4 -2M3.4 -31l5 0" stroke={c.tree} strokeWidth={2.4} />
      <path d="M15 -33V-25" stroke={c.metal} strokeWidth={0.9} />
      <path d="M15 -27l3 3.4-3 3.4-3 -3.4z" fill={c.boxes[0]} />
    </>
  );
}

function Sights({ c, night }: { c: Colors; night: boolean }) {
  const line = outline(c, night);
  const lit = { fill: c.window, opacity: night ? 1 : 0.8 };
  const brick = night ? "#7a4a4c" : "#d08a72";
  const brickDark = night ? "#5c383f" : "#b96f5a";
  const thatch = night ? "#4a4256" : "#8f7f73";
  const stone = night ? "#4b5878" : "#b9bfc4";
  const stoneDark = night ? "#3b4764" : "#a0a8b0";
  const hide = night ? "#59525f" : "#9b9190";
  const copper = night ? "#3f7a70" : "#86bfa8";
  const copperDark = night ? "#30625c" : "#6aa58f";
  const meru = { roof: thatch, wall: c.walls[0], line };
  return (
    <>
      {/* A compass on the open sea */}
      {at(222, 78, (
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
      {/* The dolphins of Lovina */}
      {at(436, 122, (
        <>
          {[[-22, 0, 1], [18, 6, 0.8]].map(([x, y, size]) => (
            <g key={x} transform={`translate(${x} ${y}) scale(${size})`}>
              <path
                d="M-19 2Q-14 -15 4 -16Q9 -23 13 -22Q11 -17 13 -13Q19 -9 20 -3L27 -1 20 2Q14 -3 8 -4Q-4 -6 -12 5L-14 12-19 8-26 8Z"
                fill={night ? "#4a6c9c" : "#7fa3bd"}
              />
              <path d="M19 1Q12 -4 4 -4L2 3-3 -4Q8 -9 19 -1Z" fill={night ? "#8fa9cf" : "#e3eef3"} />
              <path d="M15.5 -5.5h.1" stroke={c.shade} strokeWidth={2} />
            </g>
          ))}
          <path d="M-52 12q7 -6 14 0t14 0t14 0t14 0t14 0t14 0t14 0" fill="none" stroke={c.wave} strokeWidth={2} />
        </>
      ))}
      {/* The Bali starling in the park in the west */}
      {at(254, 322, (
        <>
          <path d="M-22 1Q-4 -3 22 3M10 1 18 -6" fill="none" stroke={night ? "#4c3f45" : "#a98b70"} strokeWidth={2.6} />
          <path d="M-20 5-13 -7Q-10 -19 0 -21Q-7 -26 -12 -25Q-4 -31 4 -28Q11 -27 12 -21Q12 -8 2 -3Q-6 -1 -20 5Z" fill={c.white} {...line} />
          <path d="M-20 5-14 -4-9 -1.5Z" fill={c.shade} />
          <path d="M4.5 -23.5 13 -22.5 6 -20.5Z" fill={night ? "#4f8fe0" : "#5c9bd6"} />
          <path d="M12 -23.5 18 -21 12 -20Z" fill={c.gold} />
          <path d="M8 -22.5h.1" stroke={c.shade} strokeWidth={1.8} />
          <path d="M-1 -2V2M3 -3V2" stroke={c.metal} strokeWidth={1.4} />
        </>
      ), 0.9)}
      {/* The buffalo race of Negara */}
      {at(346, 452, (
        <>
          <path d="M-24 -14-8 -12" stroke={c.metal} strokeWidth={2.2} />
          <path d="M-33 -13H-17L-19 -20H-31Z" fill={c.boxes[0]} {...line} />
          <circle cx={-25} cy={-7} r={7} fill="none" stroke={brickDark} strokeWidth={2.2} />
          <path d="M-25 -14V0M-32 -7H-18" stroke={brickDark} strokeWidth={1.3} />
          <path d="M-26 -20-24 -29-16 -26" fill="none" stroke={c.boxes[1]} strokeWidth={3.4} />
          <circle cx={-24} cy={-32} r={3} fill={c.boxes[2]} />
          {at(6, 0, <Bull fill={hide} horn={c.white} run />)}
          <path d="M18 -20Q20 -30 24 -34" fill="none" stroke={c.boxes[0]} strokeWidth={2.4} />
        </>
      ), 0.78)}
      {/* The temple in the lake of Beratan */}
      {at(616, 416, (
        <>
          <ellipse cy={2} rx={33} ry={11} fill={c.river} stroke={c.shallow} strokeWidth={2} />
          <path d="M-20 1Q-14 -4 0 -4H16Q23 -2 20 3Q0 7 -20 1Z" fill={stone} {...line} />
          {at(-7, -3, <Meru tiers={7} {...meru} />)}
          {at(11, -2, <Meru tiers={3} {...meru} />, 0.85)}
          <path d="M-9 -3v-4h4v4z" {...lit} />
          <path d="M-22 8q5 -3 10 0t10 0M6 9q5 -3 10 0" fill="none" stroke={c.wave} strokeWidth={1.3} />
        </>
      ))}
      {/* The rice terraces of Jatiluwih */}
      {at(542, 438, (
        <>
          <path d="M-22 4Q-20 -20 0 -24Q20 -22 23 4Q0 12 -22 4Z" fill={c.treeDark} />
          <path d="M-22 4Q-17 -11 2 -14Q18 -12 23 4Q0 12 -22 4Z" fill={c.tree} />
          <path d="M-22 4Q-12 -4 4 -5Q17 -4 23 4Q0 12 -22 4Z" fill={c.field} />
          <path
            d="M-20 -6Q-10 -18 2 -18Q14 -17 20 -8M-21.5 -1Q-10 -12 3 -13Q16 -12 22 -2M-19 2.5Q-9 -5 4 -5Q15 -4 21 2M-13 4.5Q-4 0 5 0Q13 1 17 4"
            fill="none"
            stroke={c.path}
            strokeWidth={1.8}
          />
          <Palm c={c} />
        </>
      ), 0.95)}
      {/* The wreck off Tulamben */}
      {at(890, 248, (
        <>
          <ellipse cy={3} rx={34} ry={9} fill={c.shallow} />
          <path d="M-29 1-24 -8 24 -17 21 -2 6 4H-20Z" fill={night ? "#5a4a55" : "#b38f7c"} />
          <path d="M-8 -11.5V-20L6 -23V-14ZM11 -15V-30M4 -27 18 -24" fill={night ? "#6b5863" : "#c7a592"} stroke={night ? "#6b5863" : "#a07d6b"} strokeWidth={1.5} />
          <path d="M-18 -4h.1M-9 -5.5h.1M0 -7h.1M9 -8.5h.1" stroke={c.shade} strokeWidth={3.2} />
          <path d="M-31 4q4 -11 0 -14M-27 5q5 -6 5 -11M27 3q-3 -8 2 -12" fill="none" stroke={c.boxes[0]} strokeWidth={2.4} />
        </>
      ))}
      {/* Boats with painted sails off Amed */}
      {at(980, 262, <Jukung sail={c.boxes[1]} hull={c.boxes[0]} c={c} />, 0.9)}
      {at(1010, 500, <Jukung sail={c.boxes[0]} hull={c.boxes[1]} c={c} />, 0.8)}
      {/* The mother temple on the slope of Agung */}
      {at(819, 492, (
        <>
          <path d="M-22 0V-5H22V0ZM-17 -5V-9H17V-5Z" fill={stone} {...line} />
          <path d="M-4 0V-9H4V0Z" fill={c.path} />
          {at(-12, -9, <Meru tiers={4} {...meru} />, 0.72)}
          {at(12, -9, <Meru tiers={4} {...meru} />, 0.72)}
          {at(0, -9, <Meru tiers={7} {...meru} />, 0.72)}
        </>
      ), 0.82)}
      {/* A split gate, and bamboo poles for Galungan */}
      {at(745, 516, <SplitGate light={brick} dark={brickDark} line={line} />, 0.72)}
      {at(520, 526, <Penjor c={c} />, 0.86)}
      {at(538, 660, <Penjor c={c} />, 0.8)}
      {/* A monkey from the forest of Ubud */}
      {at(648, 560, (
        <>
          <path d="M-8 -2Q-17 -4 -15 -14Q-14 -19 -10 -18" fill="none" stroke={thatch} strokeWidth={2.4} />
          <path d="M-9 0Q-10 -14 0 -15Q9 -14 9 0Z" fill={thatch} />
          <circle cx={1} cy={-19} r={7.4} fill={thatch} />
          <path d="M-7 -20h.1M9 -20h.1" stroke={thatch} strokeWidth={5} />
          <path d="M-3 -21Q-1 -23.5 1 -21.5Q3 -23.5 5 -21Q6.5 -15 1 -14Q-4 -15 -3 -21Z" fill={c.walls[1]} />
          <path d="M-.8 -19.5h.1M2.9 -19.5h.1" stroke={c.shade} strokeWidth={1.9} />
          <path d="M-2 -8Q3 -4 8 -8" fill="none" stroke={c.gold} strokeWidth={3.4} />
        </>
      ), 0.78)}
      {/* The monument in Denpasar */}
      {at(663, 691, (
        <>
          <path d="M-20 0V-5H20V0ZM-15 -5V-10H15V-5Z" fill={stone} {...line} />
          <path d="M-11 -10V-18H11V-10ZM-13 -18 -8 -23H8L13 -18ZM-6 -23V-28H6V-23ZM-8 -28-4 -33H4L8 -28Z" fill={stoneDark} {...line} />
          <path d="M-3 -33Q-4 -39 0 -45Q4 -39 3 -33Z" fill={c.gold} />
          <path d="M-7.5 -10v-5h4v5zM3.5 -10v-5h4v5z" {...lit} />
        </>
      ), 0.72)}
      {/* The temple on its rock at Tanah Lot */}
      {at(352, 716, (
        <>
          <ellipse cy={3} rx={40} ry={11} fill={c.shallow} />
          <path d="M-29 3Q-31 -8 -24 -14Q-10 -18 6 -17Q22 -17 27 -8Q32 -2 29 3Q0 10 -29 3Z" fill={stoneDark} {...line} />
          <path d="M-26 -10Q-10 -20 8 -19Q22 -18 26 -9Q12 -13 -4 -13Q-16 -13 -26 -10Z" fill={c.tree} />
          <path d="M-9 4Q-9 -5 -2 -5Q5 -5 5 4Z" fill={c.shade} opacity={0.5} />
          {at(-6, -16, <Meru tiers={5} {...meru} />, 0.82)}
          {at(11, -16, <Meru tiers={3} {...meru} />, 0.76)}
          <Tree c={c} x={-19} y={-12} size={6} />
          <path d="M-46 7q6 -5 12 0t12 0M16 9q6 -5 12 0t12 0" fill="none" stroke={c.wave} strokeWidth={2} />
        </>
      ))}
      {/* The airport, with its runway in the sea */}
      {at(486, 818, (
        <>
          <path d="M-42 26 60 4" stroke={c.sand} strokeWidth={17} />
          <Plane c={c} night={night} />
        </>
      ), 0.72)}
      {/* The statue of Wisnu on Garuda */}
      {at(610, 872, (
        <>
          <path d="M-13 0V-7H13V0ZM-9 -7V-13H9V-7Z" fill={stone} {...line} />
          <path d="M-5 -19Q-23 -21 -27 -36Q-22 -33 -19 -34Q-19 -31 -14 -31Q-13 -28 -6 -27ZM5 -19Q23 -21 27 -36Q22 -33 19 -34Q19 -31 14 -31Q13 -28 6 -27Z" fill={copperDark} />
          <path d="M-7 -13Q-8 -26 -4 -31H4Q8 -26 7 -13Z" fill={copper} {...line} />
          <circle cy={-35} r={4} fill={copper} />
          <path d="M-4.5 -37 -3 -42 0 -46 3 -42 4.5 -37Z" fill={c.gold} />
          <path d="M-5 -21H5M-6 -17H6" stroke={c.gold} strokeWidth={1.6} />
        </>
      ), 0.8)}
      {/* A surfer below Uluwatu */}
      {at(334, 868, (
        <>
          <path d="M-46 12Q-30 -20 0 -22Q-14 -15 -8 -7Q14 -17 44 12Z" fill={c.shallow} />
          <path d="M-32 4Q-20 -17 0 -22Q-14 -15 -8 -7Q2 -12 16 -8" fill="none" stroke={c.wave} strokeWidth={3} />
          <path d="M-4 5 24 -3" stroke={c.boxes[2]} strokeWidth={3.6} />
          <path d="M5 1 8 -6 14 -2M8 -6 10 -14M2 -14 10 -12.5 17 -16" fill="none" stroke={brickDark} strokeWidth={2.6} />
          <circle cx={11} cy={-18.5} r={3} fill={brickDark} />
        </>
      ))}
      {/* A kite above the beach of Sanur */}
      {at(792, 690, (
        <>
          <path d="M-4 6Q-22 18 -44 40" fill="none" stroke={c.metal} strokeWidth={0.9} />
          <path d="M-14 0Q-6 -13 12 -10L22 -17 21 -2 26 9 13 5Q-3 11 -14 0Z" fill={c.boxes[0]} {...line} />
          <path d="M-2 -8.5Q3 0 0 7M8 -10.5Q12 -2 9 6" fill="none" stroke={c.white} strokeWidth={3} />
          <path d="M-8 -1.5h.1" stroke={c.shade} strokeWidth={2.6} />
        </>
      ), 0.8)}
      {/* The arch in the cliffs of Penida, and a manta ray in front of it */}
      {at(1006, 916, (
        <>
          <ellipse cy={3} rx={42} ry={10} fill={c.shallow} />
          <path d="M-34 2Q-35 -16 -28 -23H28Q36 -16 35 2H14Q15 -13 1 -14Q-13 -13 -12 2Z" fill={stone} {...line} />
          <path d="M-12 2Q-13 -13 1 -14Q6 -14 9 -11Q-3 -10 -4 2Z" fill={stoneDark} />
          <path d="M-31 -17Q-33 -30 -14 -30Q0 -34 16 -30Q33 -30 33 -17Q22 -21 12 -18Q0 -22 -12 -18Q-22 -21 -31 -17Z" fill={c.tree} />
          <path d="M-42 5q6 -5 12 0t12 0M10 6q6 -5 12 0t12 0" fill="none" stroke={c.wave} strokeWidth={2} />
        </>
      ), 0.86)}
      {at(872, 922, (
        <>
          <path d="M0 -13Q14 -10 32 3Q15 3 7 12H-7Q-15 3 -32 3Q-14 -10 0 -13Z" fill={night ? "#2f4f80" : "#7fa9c4"} />
          <path d="M-5 -12Q-7 -18 -3 -19M5 -12Q7 -18 3 -19M0 12Q-3 24 4 33" fill="none" stroke={night ? "#2f4f80" : "#7fa9c4"} strokeWidth={2.6} />
          <path d="M-13 0Q-7 -3 -6 4M13 0Q7 -3 6 4" fill="none" stroke={c.white} strokeWidth={2} opacity={0.8} />
        </>
      ))}
      {/* The ferry to Lombok */}
      {at(1036, 744, (
        <>
          <path d="M-36 -6H37L29 5H-31Z" fill={c.boxes[1]} />
          <path d="M-29 -6V-15H24L28 -6ZM-19 -15V-22H15L18 -15Z" fill={c.white} {...line} />
          <path d="M-10 -22V-30H-1V-22Z" fill={c.boxes[0]} />
          <path d="M-24 -12h5v3h-5zM-15 -12h5v3h-5zM-6 -12h5v3h-5zM3 -12h5v3h-5zM12 -12h5v3h-5zM5 -20h7v3h-7z" fill={night ? c.window : c.metal} />
        </>
      ))}
      {/* The ferry to Java */}
      {at(140, 330, (
        <>
          <path d="M-30 -5H31L24 4H-26Z" fill={c.boxes[0]} />
          <path d="M-22 -5V-14H18L22 -5ZM-6 -14V-21H12L15 -14Z" fill={c.white} {...line} />
          <path d="M-17 -11h5v3h-5zM-9 -11h5v3h-5zM-1 -11h5v3h-5zM7 -11h5v3h-5z" fill={night ? c.window : c.metal} />
        </>
      ), 0.5)}
      {/* Banteng in Alas Purwo */}
      {at(44, 606, <Bull fill={night ? "#4d3b42" : "#8a6350"} horn={c.white} />, 0.9)}
      {at(88, 600, (
        <>
          <path d="M0 0Q1 -8 -6 -15M0 -7 7 -15" fill="none" stroke={thatch} strokeWidth={2.2} />
          <path d="M-16 -15Q-10 -23 1 -22Q12 -23 17 -15Q0 -12 -16 -15Z" fill={c.treeDark} />
        </>
      ))}
      {/* The rice barns and the mosque of Lombok */}
      {[[1168, 612], [1196, 618]].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(.86)`}>
          <path d="M-8 0V-11M8 0V-11M-11 -11H11" stroke={brickDark} strokeWidth={2.4} />
          <path d="M-13 -11Q-15 -24 0 -33Q15 -24 13 -11Z" fill={night ? "#6b5c50" : "#d8bd8c"} {...line} />
          <path d="M-3.5 -13v-7h7v7z" fill={brickDark} />
        </g>
      ))}
      {at(1168, 556, (
        <>
          <path d="M-16 0V-12H16V0Z" fill={c.walls[0]} {...line} />
          <path d="M-9 -12Q-11 -22 0 -27Q11 -22 9 -12Z" fill={copper} {...line} />
          <path d="M19 0V-33L21.5 -38 24 -33V0Z" fill={c.white} {...line} />
          <path d="M-11 0v-6a2.5 2.5 0 0 1 5 0v6zM-2.5 0v-6a2.5 2.5 0 0 1 5 0v6zM6 0v-6a2.5 2.5 0 0 1 5 0v6z" {...lit} />
        </>
      ), 0.8)}
      {at(1040, 232, <Turtle c={c} />)}
      {at(1120, 306, <Palm c={c} />, 0.7)}
      {at(1062, 320, <Palm c={c} />, 0.6)}
      {at(712, 806, <Turtle c={c} />, 0.7)}
      {at(462, 772, <Parasol c={c} />, 0.86)}
      {at(556, 812, <Parasol c={c} />, 0.8)}
      {at(706, 902, <Parasol c={c} />, 0.86)}
      {at(478, 940, <Palm c={c} />, 0.9)}
      {at(392, 632, <Palm c={c} />, 0.8)}
      {at(294, 482, <Palm c={c} />, 0.9)}
      {at(764, 666, <Palm c={c} />, 0.8)}
      {at(856, 650, <Palm c={c} />, 0.8)}
      {at(944, 874, <Palm c={c} />, 0.8)}
      {at(646, 170, <Palm c={c} />, 0.8)}
      {at(904, 330, <Palm c={c} />, 0.8)}
    </>
  );
}

const JAVA: Point[] = [
  [-1200, 90], [-700, 70], [-300, 86], [-80, 98], [20, 112], [80, 142], [114, 178], [116, 226], [100, 276], [98, 330], [106, 384],
  [96, 440], [72, 492], [84, 540], [124, 580], [146, 622], [118, 654], [50, 646], [-60, 636], [-300, 650], [-700, 640], [-1200, 660],
];
const LOMBOK: Point[] = [
  [1022, 382], [1062, 350], [1120, 338], [1190, 312], [1290, 296], [1400, 312], [1500, 366], [1560, 440], [1540, 540], [1570, 640],
  [1500, 716], [1400, 736], [1320, 728], [1240, 748], [1170, 740], [1110, 722], [1040, 712], [1010, 690], [1046, 670], [1070, 652],
  [1066, 610], [1082, 560], [1080, 508], [1040, 462], [1010, 420],
];

/** Penida, Lembongan and Ceningan, and the three Gili. */
const ISLES: Point[][] = [
  [[914, 824], [940, 802], [986, 804], [1030, 834], [1044, 872], [1014, 902], [960, 894], [922, 864]],
  [[814, 716], [836, 698], [868, 702], [884, 724], [866, 746], [832, 742]],
  [[886, 754], [902, 748], [914, 762], [900, 778], [886, 770]],
  [[1052, 300], [1068, 278], [1100, 278], [1116, 300], [1100, 320], [1066, 320]],
  [[1136, 296], [1150, 288], [1160, 298], [1148, 308]],
  [[1176, 284], [1192, 276], [1202, 286], [1188, 296]],
];

export const { Scene: BaliScene, Outline: BaliOutline } = drawProvince({
  id: "bali",
  // From the cape of Gilimanuk to Tulamben.
  northShore: [
    [162, 268], [200, 250], [244, 230], [286, 190], [336, 160], [392, 168], [444, 184], [500, 166], [560, 148], [622, 158],
    [690, 190], [760, 224], [826, 262], [880, 286],
  ],
  northBeyond: [[], []],
  // Around the peninsula in the south, up to Padang Bai.
  southShore: [
    [192, 424], [232, 470], [290, 502], [338, 536], [376, 590], [398, 646], [408, 694], [446, 742], [488, 770], [544, 788],
    [566, 822], [548, 852], [500, 866], [440, 866], [404, 882], [396, 918], [440, 944], [540, 942], [620, 934], [690, 926],
    [718, 888], [708, 846], [680, 822], [700, 796], [734, 770], [738, 720], [748, 680], [796, 646], [856, 648], [900, 664],
  ],
  southBeyond: [[], []],
  eastBorder: [[926, 338], [960, 392], [950, 446], [926, 492], [926, 544], [918, 592], [930, 638]],
  eastIsCoast: true,
  westBorder: [[172, 380], [158, 330], [150, 296]],
  westIsCoast: true,
  isles: ISLES,
  farIsles: [JAVA, LOMBOK],
  townsBeyond: [...ISLES, JAVA, LOMBOK],
  highlands: [
    curve([[216, 340], [292, 266], [390, 254], [470, 268], [500, 310], [476, 400], [430, 460], [350, 440], [270, 396]], true).d,
    curve(
      [
        [480, 280], [560, 236], [680, 236], [790, 274], [862, 330], [904, 396], [884, 470], [806, 490], [734, 450], [690, 400],
        [600, 396], [520, 390],
      ],
      true,
    ).d,
    curve([[430, 902], [520, 884], [640, 880], [694, 898], [620, 922], [480, 930]], true).d,
    curve([[1096, 410], [1150, 356], [1260, 334], [1390, 380], [1400, 470], [1270, 506], [1160, 490]], true).d,
    curve([[-260, 220], [-80, 200], [30, 270], [30, 380], [-60, 450], [-260, 420]], true).d,
    curve([[40, 566], [100, 582], [130, 622], [80, 642], [0, 630], [-40, 596]], true).d,
  ].join(""),
  rivers: [
    [[676, 382], [650, 440], [640, 510], [664, 580], [650, 640], [680, 700], [738, 706]],
    [[560, 450], [566, 520], [548, 600], [500, 670], [474, 720], [452, 746]],
    [[846, 486], [840, 540], [824, 600], [820, 646]],
    [[330, 390], [314, 430], [318, 480], [312, 516]],
    [[470, 300], [500, 270], [506, 210], [502, 168]],
  ],
  mainRivers: 2,
  // The road around the island, the road over the mountains, and the roads of the neighbours.
  roads: [
    [
      [186, 306], [246, 258], [334, 212], [440, 236], [560, 202], [640, 206], [740, 258], [830, 312], [888, 336], [908, 392],
      [874, 450], [908, 540], [872, 612], [800, 608], [740, 652], [718, 720], [690, 786], [660, 830], [664, 884],
    ],
    [
      [186, 306], [208, 380], [262, 452], [356, 526], [430, 580], [500, 600], [560, 650], [598, 694], [640, 770], [644, 830],
      [600, 896], [500, 912], [434, 890],
    ],
    [[598, 694], [576, 610], [626, 510], [580, 400], [572, 330], [596, 260], [560, 202]],
    [[-400, 290], [-60, 232], [64, 230], [82, 300], [80, 390], [44, 470], [-60, 520], [-400, 540]],
    [[1056, 372], [1054, 420], [1096, 496], [1140, 530], [1116, 600], [1094, 660]],
    [[1140, 530], [1250, 522], [1400, 520], [1520, 480]],
  ],
  // Batur, Buyan with Tamblingan, and the crater lake of Rinjani.
  lakes: [
    "M752 306Q748 288 764 282Q780 280 778 296Q776 312 764 318Q754 318 752 306Z",
    "M486 262Q490 250 506 254Q524 250 528 262Q520 272 506 268Q490 274 486 262Z",
  ],
  // Raung, Ijen, Batukaru, Batur, Agung and Rinjani.
  volcanoes: [
    [-60, 372, 84, 62, true], [6, 338, 52, 40, true], [428, 444, 50, 38], [716, 308, 54, 38, true], [860, 462, 78, 62, true],
    [1166, 482, 104, 82, true],
  ],
  sights: [
    // The names of the neighbours.
    [30, 155, 26], [66, 155, 26], [1160, 352, 34],
    [254, 310, 26], [336, 440, 30], [616, 398, 36], [542, 432, 26], [820, 476, 24], [745, 504, 18], [526, 512, 14], [544, 646, 12],
    [648, 550, 15], [663, 677, 19], [610, 856, 23], [765, 300, 20], [507, 262, 24], [470, 818, 40], [556, 806, 12], [462, 764, 12],
    [706, 894, 12], [478, 932, 12], [392, 624, 11], [294, 474, 12], [764, 658, 11], [856, 642, 11], [646, 162, 11], [904, 322, 11],
    [64, 594, 40], [1168, 594, 20], [1196, 600, 20], [1172, 544, 22], [1120, 300, 10], [1062, 314, 9], [1006, 898, 34], [944, 866, 11],
  ],
  paddies: [
    [306, 464, 34, 20], [396, 548, 40, 24], [440, 610, 40, 24], [516, 494, 38, 22], [466, 500, 38, 24], [560, 612, 36, 22],
    [636, 610, 40, 24], [652, 480, 38, 24], [734, 560, 38, 22], [746, 628, 36, 22], [830, 552, 38, 22], [846, 618, 40, 22],
    [574, 740, 34, 22], [390, 222, 38, 22], [626, 222, 38, 22], [500, 700, 36, 22], [674, 656, 34, 20], [300, 230, 34, 20],
    [664, 280, 36, 22], [212, 350, 32, 20],
  ],
  fields: [
    [-40, 160, 80, 44], [-120, 210, 80, 50], [30, 430, 60, 34], [-50, 480, 80, 44], [-60, 570, 80, 44],
    [-180, 300, 90, 60], [-190, 440, 90, 60], [-200, 560, 80, 50], [-320, 200, 90, 60], [-330, 380, 90, 60], [1150, 676, 56, 30],
    [1220, 690, 70, 36], [1236, 570, 60, 36], [1310, 600, 80, 44], [1330, 690, 70, 40], [1400, 570, 80, 50], [1440, 660, 80, 50],
    [1460, 440, 70, 44], [1100, 580, 26, 16], [1290, 326, 70, 28],
  ],
  trees: [
    [-10, 200], [30, 250], [-100, 150], [-130, 270], [20, 392], [-10, 440], [-100, 520], [-20, 540], [10, 620], [-140, 600],
    [-240, 260], [-260, 500], [1080, 370], [1060, 690], [1110, 700], [1140, 640], [1210, 640], [1260, 630], [1270, 720], [1360, 640],
    [1350, 540], [1390, 340], [1430, 380], [1480, 520], [1500, 600], [1240, 370], [1186, 700],
  ],
  waves: [
    [40, 50], [110, 90], [320, 60], [360, 110], [330, 128], [520, 60], [540, 116], [600, 90], [640, 130], [700, 60], [720, 140], [800, 90],
    [820, 190], [900, 60], [930, 170], [980, 110], [1010, 280], [1060, 60], [1090, 170], [1170, 110], [1180, 220], [1250, 60],
    [1260, 200], [950, 290], [976, 460], [968, 556], [1036, 530], [968, 690], [920, 730], [800, 770], [760, 830], [830, 820],
    [790, 900], [800, 960], [940, 950], [1080, 800], [1120, 860], [1080, 930], [1180, 830], [1170, 940], [1260, 880], [1300, 800],
    [130, 270], [130, 420], [150, 500], [190, 560], [270, 570], [240, 640], [300, 660], [180, 700], [280, 740], [90, 720], [40, 780],
    [160, 860], [230, 930], [80, 920], [330, 940], [420, 820], [390, 780], [560, 980], [680, 970], [-60, 720], [-80, 860], [-100, 30],
    [380, 1040], [620, 1050], [900, 1040], [1150, 1040], [300, -50], [620, -60], [940, -50],
  ],
  islands: [[196, 168, 0.55], [-80, 780, 1], [1296, 940, 1], [1380, 180, 1]],
  boats: [[760, 170], [230, 600], [1100, 250], [900, 800], [540, 975], [100, 800]],
  clouds: [[330, 300, 0.8, -52], [700, 440, 0.8, -124], [1130, 400, 0.9, -197], [240, 700, 0.9, -172], [900, 620, 0.8, -73]],
  // Nothing on Bali may be taller than a palm tree.
  towers: [],
  works: [],
  glow: [[598, 690, 150], [560, 175, 110], [688, 600, 110], [660, 860, 110], [1118, 520, 120], [62, 330, 120]],
  seas: [["Laut Bali", 740, 108], ["Selat Bali", 196, 512], ["Selat Lombok", 1008, 596], ["Samudra Hindia", 230, 812]],
  neighbours: [["Jawa Timur", 48, 160], ["Lombok", 1160, 358]],
  Sights,
});
