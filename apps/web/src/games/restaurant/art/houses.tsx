import type { Cuisine } from "@kj/game/restaurant";
import type { ReactNode } from "react";

/** The traditional house of each region, on a field of 120 x 84 with the ground at 72. */
export const HOUSES: Record<
  Cuisine,
  {
    sky: string;
    ground: string;
    /** What lies behind the house. It may be stretched to fill a wide picture. */
    land: ReactNode;
    art: ReactNode;
  }
> = {
  // Rumah gadang: a roof with horns like a buffalo.
  sumatera: {
    sky: "#f9d9b0",
    ground: "#8fae5a",
    land: <path d="M0 72Q22 44 48 58T120 50V72Z" fill="#c3cf8c" />,
    art: (
      <g>
        <g fill="#5b331b">
          {[27, 42, 57, 72, 87].map((x) => (
            <rect key={x} x={x} y={60} width={3.5} height={13} />
          ))}
        </g>
        <path d="M22 42H98L94 62H26Z" fill="#a8291f" />
        <path d="M22.4 44H97.6L97 47H23ZM25.5 58.5H94.5L94 61.5H26Z" fill="#f2b632" />
        <g fill="#5d140e">
          {[30, 43, 70, 83].map((x) => (
            <rect key={x} x={x} y={49} width={8} height={7.5} />
          ))}
          <rect x={55} y={48.5} width={10.5} height={13.5} />
        </g>
        <path d="M52 73 55 61.5H65.5L68.5 73Z" fill="#8a5a33" />
        <path d="M53.5 70H67M54.5 66.5H66" stroke="#5b331b" strokeWidth={1.2} />
        <path d="M4 8Q12 30 34 31Q50 31 60 16Q70 31 86 31Q108 30 116 8Q116 34 100 44H20Q4 34 4 8Z" fill="#4a2b17" />
        <path d="M18 14Q26 31 42 31.5Q54 30 60 16Q66 30 78 31.5Q94 31 102 14Q103 32 92 40H28Q17 32 18 14Z" fill="#6b4426" />
        <path d="M36 44 60 24 84 44Z" fill="#a8291f" />
        <path d="M42 42.5 60 28 78 42.5Z" fill="#f2b632" />
        <path d="M48 42.5 60 33 72 42.5Z" fill="#a8291f" />
        <g stroke="#f2b632" strokeWidth={1.4} strokeLinecap="round">
          <path d="M4 8V4M116 8V4M60 16V11M18 14V10M102 14V10" />
        </g>
      </g>
    ),
  },
  // Rumah kebaya: a deep porch under a saw-toothed edge.
  betawi: {
    sky: "#bfe3ef",
    ground: "#a7b35c",
    land: (
      <g fill="#8fc0d2">
        <rect x={4} y={34} width={12} height={38} />
        <rect x={18} y={26} width={9} height={46} />
        <rect x={97} y={30} width={10} height={42} />
        <rect x={109} y={40} width={11} height={32} />
      </g>
    ),
    art: (
      <g>
        <rect x={22} y={38} width={76} height={30} fill="#f6e08a" />
        <g fill="#1f7a4d">
          <rect x={53} y={43} width={14} height={25} />
          <rect x={31} y={44} width={13} height={14} />
          <rect x={76} y={44} width={13} height={14} />
        </g>
        <path d="M60 43V68M37.5 44V58M82.5 44V58M31 51H44M76 51H89" stroke="#f6e08a" strokeWidth={1.1} />
        <path d="M14 40 32 15H88L106 40Z" fill="#b5502c" />
        <path d="M32 15H88L90 18H30ZM20.6 31H99.4L101.5 34H18.5Z" fill="#8f3a1c" />
        <path
          d={`M14 40${Array.from({ length: 23 }, (_, i) => `L${16 + i * 4} 45L${18 + i * 4} 40`).join("")}V38.5H14Z`}
          fill="#fff"
        />
        <g fill="#1f7a4d">
          {[17, 38, 79, 100].map((x) => (
            <rect key={x} x={x} y={40} width={3} height={31} />
          ))}
        </g>
        <rect x={14} y={68} width={92} height={5} fill="#d9a36b" />
        <g stroke="#1f7a4d" strokeWidth={1.4}>
          <path d="M20 60H38M82 60H100M24.5 60V68M29 60V68M33.5 60V68M86.5 60V68M91 60V68M95.5 60V68" />
        </g>
      </g>
    ),
  },
  // Julang ngapak: wings of thatch, tied with a V at the top.
  sunda: {
    sky: "#cdebd0",
    ground: "#6fa54a",
    land: <path d="M0 60Q18 34 36 50Q58 22 84 48Q102 34 120 56V72H0Z" fill="#9ccb97" />,
    art: (
      <g>
        <g fill="#5b3b1e">
          {[29, 50, 68, 88].map((x) => (
            <rect key={x} x={x} y={60} width={3} height={13} />
          ))}
        </g>
        <rect x={26} y={38} width={68} height={22} fill="#e5c57c" />
        <path
          d="M26 43.5H94M26 49H94M26 54.5H94M33 38V60M40 38V60M47 38V60M73 38V60M80 38V60M87 38V60"
          stroke="#bd9646"
          strokeWidth={0.9}
        />
        <rect x={53} y={43} width={14} height={17} fill="#6b4426" />
        <rect x={33} y={44} width={12} height={9} fill="#6b4426" />
        <rect x={75} y={44} width={12} height={9} fill="#6b4426" />
        <rect x={22} y={59} width={76} height={3.5} fill="#8a5a33" />
        <path d="M5 38Q18 36 30 31L46 13H74L90 31Q102 36 115 38L112 44Q98 43 86 38H34Q22 43 8 44Z" fill="#7a5a2b" />
        <path d="M5 38Q18 36 30 31L31.5 34.5Q20 40 7 41.5ZM115 38Q102 36 90 31L88.5 34.5Q100 40 113 41.5Z" fill="#9c7740" />
        <g stroke="#5a401b" strokeWidth={1.1} strokeLinecap="round">
          <path d="M48 17 36 34M54 17 47 35M60 17V35M66 17 73 35M72 17 84 34" />
        </g>
        <path d="M44 13H76" stroke="#3f2c12" strokeWidth={3} strokeLinecap="round" />
        <path d="M45 15 40 5M47 15 51 5M75 15 80 5M73 15 69 5" stroke="#3f2c12" strokeWidth={2} strokeLinecap="round" />
      </g>
    ),
  },
  // Joglo: a steep crown on four pillars.
  jawa: {
    sky: "#f6e3b4",
    ground: "#a9a256",
    land: <path d="M0 72 30 34 40 42 52 24 78 58 92 46 120 72Z" fill="#dcc98a" />,
    art: (
      <g>
        <rect x={26} y={46} width={68} height={24} fill="#7a4b25" />
        <g fill="#4b2b13">
          <rect x={51} y={48} width={18} height={22} />
          <rect x={31} y={49} width={13} height={17} />
          <rect x={76} y={49} width={13} height={17} />
        </g>
        <g fill="#f2b632">
          <path d="M37.5 51 41 57.5 37.5 64 34 57.5ZM82.5 51 86 57.5 82.5 64 79 57.5Z" />
          <path d="M60 50 64.5 58.5 60 67 55.5 58.5Z" />
        </g>
        <path d="M6 47 36 33H84L114 47Z" fill="#96452a" />
        <path d="M30 35.5 42 30H78L90 35.5Z" fill="#7a3420" />
        <path d="M40 31 49 11H71L80 31Z" fill="#b2573a" />
        <path d="M49 11H71L72.4 14H47.6ZM43.5 24H76.5L77.9 27H42.1Z" fill="#8a3c24" />
        <path d="M18 43.5H102M26 39.5H94" stroke="#7a3420" strokeWidth={1.2} />
        <path d="M49 11 46.5 7.5M71 11 73.5 7.5M60 11V6" stroke="#4b2b13" strokeWidth={1.8} strokeLinecap="round" />
        <g fill="#c98a45">
          {[14, 26, 47, 70, 91, 103].map((x) => (
            <rect key={x} x={x} y={46} width={3} height={25} />
          ))}
        </g>
        <path d="M8 70H112V74H8Z" fill="#cfc3a4" />
      </g>
    ),
  },
  // A split gate, a thatched pavilion and a penjor.
  bali: {
    sky: "#ffd5a8",
    ground: "#7fa84e",
    land: <path d="M0 72 34 40 58 62 80 50 120 72Z" fill="#c9b27a" />,
    art: (
      <g>
        <circle cx={88} cy={30} r={15} fill="#fff0c9" />
        <path d="M36 50H84V70H36Z" fill="#c75a35" />
        <path d="M36 55H84M36 60H84M36 65H84" stroke="#9c3f20" strokeWidth={1} />
        <path d="M52 70V53Q60 46 68 53V70Z" fill="#3a2414" />
        <path d="M49 70V52Q60 41 71 52V70H68V53Q60 46 52 53V70Z" fill="#e7dcc3" />
        <path d="M26 50 42 33H78L94 50Q60 46 26 50Z" fill="#3b3330" />
        <path d="M38 33 50 19H70L82 33Q60 30 38 33Z" fill="#4c423d" />
        <path d="M48 19 56 9H64L72 19Q60 17 48 19Z" fill="#3b3330" />
        <path d="M60 9V3" stroke="#f2b632" strokeWidth={2.2} strokeLinecap="round" />
        <path d="M26 50Q60 46 94 50L93 52.5Q60 48.5 27 52.5ZM38 33Q60 30 82 33L81 35Q60 32 39 35Z" fill="#f2b632" />
        <g fill="#9a9085">
          <path d="M4 73V54H7V46H10V38H13V31L21 26V73Z" />
          <path d="M116 73V54H113V46H110V38H107V31L99 26V73Z" />
        </g>
        <path d="M4 60H21M7 52H21M10 44H21M116 60H99M113 52H99M110 44H99" stroke="#6d6459" strokeWidth={1.1} />
        <path d="M30 73Q24 30 34 10Q40 2 48 8" fill="none" stroke="#e0b83c" strokeWidth={1.6} strokeLinecap="round" />
        <path d="M48 8 46.5 17 50.5 17ZM40 5.5 38 12 42 12ZM34 11 31 17 35.5 17.5Z" fill="#fff3c2" />
      </g>
    ),
  },
  // Bubungan tinggi, on stilts by the river.
  kalimantan: {
    sky: "#c5e5f2",
    ground: "#4f9cc0",
    land: (
      <g>
        <path d="M0 66Q14 44 28 54Q40 40 54 56H74Q88 42 100 54Q112 46 120 62V72H0Z" fill="#6fae74" />
        <path d="M0 75Q15 72 30 75T60 75T90 75T120 75V84H0Z" fill="#3d86aa" />
      </g>
    ),
    art: (
      <g>
        <g fill="#5b3b1e">
          {[16, 32, 48, 69, 85, 101].map((x) => (
            <rect key={x} x={x} y={58} width={3} height={18} />
          ))}
        </g>
        <path d="M14 44H106V59H14Z" fill="#e9b949" />
        <path d="M14 56H106V60H14Z" fill="#8a5a33" />
        <g fill="#1f6b55">
          <rect x={54} y={45} width={12} height={12} />
          <rect x={38} y={47} width={8} height={7} />
          <rect x={74} y={47} width={8} height={7} />
          <rect x={20} y={48} width={7} height={6} />
          <rect x={93} y={48} width={7} height={6} />
        </g>
        <path d="M8 46 20 35H42L40 46ZM112 46 100 35H78L80 46Z" fill="#7a4b25" />
        <path d="M20 35H42L41.5 38H17ZM100 35H78L78.5 38H103Z" fill="#96602f" />
        <path d="M30 46 55 6H65L90 46Z" fill="#8a5429" />
        <path d="M55 6H65L90 46H78Z" fill="#6d3f1b" />
        <path d="M47 21H73M42 29H78M37 37H83" stroke="#57310f" strokeWidth={1.1} />
        <path d="M56 8 51 2M64 8 69 2" stroke="#e9b949" strokeWidth={2} strokeLinecap="round" />
        <path d="M74 76Q88 82 108 75Q104 82 92 82T74 76Z" fill="#5b331b" />
        <g>
          <circle cx={85} cy={76.5} r={2} fill="#e0392b" />
          <circle cx={89} cy={77} r={2} fill="#8fbf3f" />
          <circle cx={93} cy={77} r={2} fill="#f2b632" />
        </g>
      </g>
    ),
  },
  // Tongkonan: the roof is a boat.
  sulawesi: {
    sky: "#f8dcc0",
    ground: "#8aa552",
    land: <path d="M0 64Q20 40 42 54T84 48T120 58V72H0Z" fill="#b9c17f" />,
    art: (
      <g>
        <g fill="#4b2b13">
          {[33, 45, 57.5, 70, 82].map((x) => (
            <rect key={x} x={x} y={58} width={4.5} height={15} />
          ))}
        </g>
        <path d="M30 34H90V60H30Z" fill="#2b1a12" />
        <g fill="#c8321f">
          <path d="M33 37H45V46H33ZM75 37H87V46H75ZM33 49H45V57H33ZM75 49H87V57H75ZM48 37H72V43H48Z" />
        </g>
        <g fill="none" stroke="#f2b632" strokeWidth={1.3}>
          <circle cx={39} cy={41.5} r={2.7} />
          <circle cx={81} cy={41.5} r={2.7} />
          <path d="M35 53 39 50.5 43 53 39 55.5ZM77 53 81 50.5 85 53 81 55.5ZM50 40H70" />
        </g>
        <rect x={53} y={46} width={14} height={14} fill="#8a5a33" />
        <path d="M60 46V60" stroke="#4b2b13" strokeWidth={1.2} />
        <path d="M2 6Q24 22 60 22T118 6Q112 30 92 37H28Q8 30 2 6Z" fill="#7d3a1e" />
        <path d="M2 6Q24 22 60 22T118 6Q116 14 112 20Q90 30 60 30T8 20Q4 14 2 6Z" fill="#a4512c" />
        <path d="M24 29 30 37M38 32.5 42 37M60 33V37M82 32.5 78 37M96 29 90 37" stroke="#57260f" strokeWidth={1.2} />
        <path d="M13 24V72M107 24V72" stroke="#5b331b" strokeWidth={2.6} />
        <g fill="none" stroke="#f1e6d2" strokeWidth={1.8} strokeLinecap="round">
          <path d="M7 40Q8 45 13 45T19 40M7 48Q8 53 13 53T19 48M101 40Q102 45 107 45T113 40M101 48Q102 53 107 53T113 48" />
        </g>
      </g>
    ),
  },
  // Honai: round, warm and without windows.
  papua: {
    sky: "#cfe0f3",
    ground: "#6f9f4c",
    land: (
      <g>
        <path d="M0 62 22 26 36 44 54 14 82 50 96 34 120 60V72H0Z" fill="#8fa9c9" />
        <path d="M54 14 46 27.5 52 25 56 30 61 23.5ZM22 26 17 34 22 32 27 33Z" fill="#fff" />
        <path d="M0 62Q30 52 60 62T120 58V72H0Z" fill="#8fba68" />
      </g>
    ),
    art: (
      <g>
        <g>
          <path d="M10 54H34V72H10Z" fill="#8a5a33" />
          <path d="M14 54V72M18 54V72M26 54V72M30 54V72" stroke="#5b3b1e" strokeWidth={1.2} />
          <path d="M4 57Q7 36 22 35T40 57Q22 52 4 57Z" fill="#b08a45" />
        </g>
        <path d="M36 48H92V73H36Z" fill="#9a683b" />
        <path
          d="M40 48V73M44.5 48V73M49 48V73M53.5 48V73M74.5 48V73M79 48V73M83.5 48V73M88 48V73"
          stroke="#6b4426"
          strokeWidth={1.5}
        />
        <path d="M36 60H92" stroke="#d9b26a" strokeWidth={2} />
        <path d="M56 73V56Q64 49 72 56V73Z" fill="#33200f" />
        <path d="M24 54Q28 17 64 15T104 54Q64 42 24 54Z" fill="#c69b4e" />
        <path d="M64 15Q100 17 104 54Q92 49.5 80 48Q84 26 64 15Z" fill="#a97e35" />
        <g fill="none" stroke="#8a6425" strokeWidth={1.2} strokeLinecap="round">
          <path d="M60 19Q42 26 36 47M64 19Q57 30 55 44M68 19Q78 30 79 44M70 20Q90 28 95 47" />
        </g>
        <path d="M59 17Q64 9 69 17Z" fill="#8a6425" />
        <path d="M98 73Q98 66 102 64Q106 66 106 73Z" fill="#e0452b" />
        <path d="M100 73Q100 69 102 67.5Q104 69 104 73Z" fill="#ffd05a" />
      </g>
    ),
  },
};

export function House({ cuisine, className }: { cuisine: Cuisine; className?: string }) {
  const { sky, ground, land, art } = HOUSES[cuisine];
  return (
    <svg viewBox="0 0 120 84" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden>
      <rect width={120} height={84} fill={sky} />
      <rect y={72} width={120} height={12} fill={ground} />
      {land}
      {art}
    </svg>
  );
}
