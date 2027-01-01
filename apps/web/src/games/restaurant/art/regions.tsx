import type { Cuisine } from "@kj/game/restaurant";
import { useId, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { HOUSES } from "./houses";

interface Region {
  /** Dark enough for light text on it, by day and by night. */
  deep: string;
  accent: string;
  /** Behind the cards. */
  day: string;
  night: string;
  /** One repeat of the cloth, 20 high. */
  cloth: { width: number; art: ReactNode };
}

/** The colours and the cloth or carving that each region is known for. */
const REGIONS: Record<Cuisine, Region> = {
  // Songket: gold bamboo shoots on maroon.
  sumatera: {
    deep: "#86182a",
    accent: "#f2c14e",
    day: "#fbeee4",
    night: "#2b151b",
    cloth: {
      width: 20,
      art: (
        <g fill="#f2c14e">
          <path d="M0 20 10 5 20 20Z" />
          <path d="M4 20 10 11 16 20Z" fill="#86182a" />
          <path d="M7 20 10 15.5 13 20Z" />
          <path d="M0 2 3.5 6.5 0 11-3.5 6.5ZM20 2 23.5 6.5 20 11 16.5 6.5Z" />
          <path d="M0 0H20V1.3H0Z" />
        </g>
      ),
    },
  },
  // Gigi balang, the saw-toothed edge of the roofs.
  betawi: {
    deep: "#14603f",
    accent: "#f7c948",
    day: "#eef6e6",
    night: "#10271f",
    cloth: {
      width: 20,
      art: (
        <g>
          <path d="M0 0H20L10 14Z" fill="#f7c948" />
          <path d="M5 0H15L10 7Z" fill="#d5402b" />
          <circle cy={15} r={3} fill="#fff6e0" />
          <circle cx={20} cy={15} r={3} fill="#fff6e0" />
          <circle cx={10} cy={18} r={1.4} fill="#f7c948" />
        </g>
      ),
    },
  },
  // Mega mendung, the rain clouds of Cirebon.
  sunda: {
    deep: "#12595a",
    accent: "#a8dccb",
    day: "#e9f5ec",
    night: "#0f2629",
    cloth: {
      width: 44,
      art: (
        <g>
          {[
            ["M-2 20Q-3 11 5 11Q5 4 13 4Q19 1 24 6Q33 4 34 11Q43 11 42 20Z", "#2f8f86"],
            ["M2 20Q2 14 8.5 14Q9 7 15 7.5Q20 5 24 10Q31 8 31 14Q38 14 38 20Z", "#7cc4b4"],
            ["M7 20Q7 17 12 16.5Q12.5 11 17 11.5Q20.5 9.5 23 13.5Q28 12 28 16.5Q33 17 33 20Z", "#e3f5ea"],
          ].map(([d, fill]) => (
            <path key={d} d={d} fill={fill} />
          ))}
          <path d="M34 4H44M0 4H6M38 7.5H44" stroke="#7cc4b4" strokeWidth={1.4} strokeLinecap="round" />
        </g>
      ),
    },
  },
  // Kawung: cut palm fruits, in the brown of soga.
  jawa: {
    deep: "#54301a",
    accent: "#e9c27a",
    day: "#faf1df",
    night: "#271c14",
    cloth: {
      width: 20,
      art: (
        <g>
          {[
            [5, 5, 45],
            [15, 5, -45],
            [5, 15, -45],
            [15, 15, 45],
          ].map(([x, y, turn]) => (
            <g key={`${x} ${y}`} transform={`translate(${x} ${y}) rotate(${turn})`}>
              <ellipse rx={6.2} ry={3.7} fill="#efd49a" />
              <path d="M-3 0H3" stroke="#54301a" strokeWidth={1.3} strokeLinecap="round" />
            </g>
          ))}
          <g fill="#c98a45">
            <circle cx={10} cy={10} r={1.3} />
            <circle r={1.3} />
            <circle cx={20} r={1.3} />
            <circle cy={20} r={1.3} />
            <circle cx={20} cy={20} r={1.3} />
          </g>
        </g>
      ),
    },
  },
  // Poleng, the checks around every sacred tree.
  bali: {
    deep: "#35291f",
    accent: "#f29b38",
    day: "#fdf0e1",
    night: "#2a1e18",
    cloth: {
      width: 20,
      art: (
        <g>
          <rect width={20} height={20} fill="#8d867d" />
          <rect width={10} height={10} fill="#1d1815" />
          <rect x={10} y={10} width={10} height={10} fill="#fffaf0" />
          <path d="M0 0H20V1.6H0ZM0 18.4H20V20H0Z" fill="#f2b632" />
        </g>
      ),
    },
  },
  // Sasirangan: stitched, tied and dyed in waves.
  kalimantan: {
    deep: "#4b2a78",
    accent: "#f4c84a",
    day: "#f4eefa",
    night: "#201733",
    cloth: {
      width: 24,
      art: (
        <g fill="none" strokeLinecap="round">
          <path d="M-6 5Q0-1 6 5T18 5T30 5" stroke="#f4c84a" strokeWidth={2.8} />
          <path d="M-6 10.5Q0 4.5 6 10.5T18 10.5T30 10.5" stroke="#fff6e0" strokeWidth={1.8} strokeDasharray="0.1 3.1" />
          <path d="M-6 16Q0 10 6 16T18 16T30 16" stroke="#3fae8a" strokeWidth={2.8} />
          <path d="M-6 21Q0 15 6 21T18 21T30 21" stroke="#e2568b" strokeWidth={1.8} />
        </g>
      ),
    },
  },
  // Carvings of Toraja: the sun, in black, red, yellow and white.
  sulawesi: {
    deep: "#2c1710",
    accent: "#f0b53a",
    day: "#fbeee0",
    night: "#241613",
    cloth: {
      width: 26,
      art: (
        <g>
          <path d="M0 2 6 10 0 18ZM26 2 20 10 26 18Z" fill="#c8321f" />
          <path d="M0 6 3 10 0 14ZM26 6 23 10 26 14Z" fill="#fff6e0" />
          <circle cx={13} cy={10} r={7.2} fill="#f0b53a" />
          <circle cx={13} cy={10} r={5} fill="#c8321f" />
          <path d="M13 5.4V14.6M8.4 10H17.6M9.8 6.8 16.2 13.2M16.2 6.8 9.8 13.2" stroke="#fff6e0" strokeWidth={1.1} />
          <circle cx={13} cy={10} r={1.9} fill="#2c1710" />
          <path d="M0 0H26V1.2H0ZM0 18.8H26V20H0Z" fill="#f0b53a" />
        </g>
      ),
    },
  },
  // Asmat: curls in lime white on ochre.
  papua: {
    deep: "#7d3413",
    accent: "#f3c06b",
    day: "#fbeddc",
    night: "#2a1a11",
    cloth: {
      width: 32,
      art: (
        <g fill="none" stroke="#fff3dc" strokeWidth={2.1} strokeLinecap="round">
          <path d="M8 10.5Q10.5 8 8 6.5Q3.5 5 3 10T9 16Q16 16 16 10T23 4Q28.5 5 29 10T24 13.5Q21.5 12 24 9.5" />
          <path d="M16 1.5V3.5M16 16.5V18.5M0 2H4M28 18H32" stroke="#1f120b" strokeWidth={2.6} />
        </g>
      ),
    },
  },
};

/** The colours as variables, for everything inside. */
export function regionStyle(cuisine: Cuisine): CSSProperties {
  const { deep, accent, day, night } = REGIONS[cuisine];
  return { "--deep": deep, "--accent-line": accent, "--day": day, "--night": night } as CSSProperties;
}

/** A strip of cloth, with the pattern repeated from the middle. */
export function Cloth({ cuisine, className }: { cuisine: Cuisine; className?: string }) {
  const id = useId();
  const { deep, cloth } = REGIONS[cuisine];
  return (
    <svg className={cn("block h-5 w-full", className)} aria-hidden>
      <defs>
        <pattern id={id} width={cloth.width} height={20} patternUnits="userSpaceOnUse">
          <rect width={cloth.width} height={20} fill={deep} />
          {cloth.art}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/** Where the sky is not hidden by the chefs. */
const CLOUDS = ["top-[10%] left-[38%] w-16 sm:w-20", "top-[34%] left-[3%] w-11 sm:w-14", "top-[22%] right-[12%] w-12 sm:w-16"];

/** The land of a region as wide as you like, with the house in the place that `house` gives it. */
export function RegionScene({ cuisine, house, className }: { cuisine: Cuisine; house?: string; className?: string }) {
  const { sky, ground, land, art } = HOUSES[cuisine];
  return (
    <div className={cn("relative overflow-hidden", className)} style={{ background: sky }} aria-hidden>
      <svg viewBox="0 0 120 84" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <rect y={72} width={120} height={12} fill={ground} />
        {land}
      </svg>
      {CLOUDS.map((place) => (
        <svg key={place} viewBox="0 0 60 20" className={cn("absolute fill-white opacity-60", place)}>
          <path d="M4 20Q-3 12 8 11Q10 2 21 5Q29-3 38 5Q50 3 50 12Q61 13 56 20Z" />
        </svg>
      ))}
      <svg viewBox="0 0 120 84" className={cn("absolute bottom-0 h-full", house)}>
        {art}
      </svg>
      {/* Dusk, so that it does not shine in a dark room. */}
      <div className="absolute inset-0 hidden bg-[#1a2450] opacity-45 dark:block" />
    </div>
  );
}
