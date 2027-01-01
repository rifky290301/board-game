import type { MapId } from "@kj/game/island";
import { useId, type ReactNode } from "react";
import { SEA_OF } from "./seas";
import { Sway } from "./sway";

/** What the small boats near the island look like, in the order of `seas.ts`. */
const SAILS = [
  { sail: "#d9a520", seconds: 48, late: 17 },
  { sail: "#c0392f", seconds: 40, late: 9 },
  { sail: "#2f8f83", seconds: 36, late: 4 },
];

/** What floats around the island: waves, boats, small islands, animals and a compass. */
export function SeaArt({ map, night }: { map: MapId; night: boolean }) {
  const { waves, boats, whale, compass } = SEA_OF[map];
  return (
    <g>
      <g fill="none" stroke="#fff" strokeOpacity={night ? 0.16 : 0.6} strokeWidth={5} strokeLinecap="round">
        {[0, 1, 2].map((group) => (
          <Sway key={group} x={13} y={3} seconds={6 + group} late={group * 2}>
            {waves.map(
              ({ x, y }, i) =>
                i % 3 === group && (
                  <path
                    key={i}
                    d={`M${x - 26} ${y}q6.5-9 13 0t13 0 13 0${i % 2 === 0 ? "" : " 13 0"}`}
                    className="animate-twinkle"
                    style={{ animationDelay: `${-(i % 7)}s` }}
                  />
                ),
            )}
          </Sway>
        ))}
      </g>
      <g opacity={night ? 0.72 : 1}>
        <At x={1560} y={270}>
          <Islet night={night} />
        </At>
        <At x={-240} y={860} size={0.85}>
          <Islet night={night} />
        </At>
        {/* These are far enough away from every island. */}
        <Boat x={-190} y={370} size={1.15} reach={105} seconds={44} sail="#e2703a" night={night} />
        <Boat x={1550} y={600} size={1.15} reach={95} seconds={52} late={30} sail="#2f8f83" night={night} />
        <At x={-215} y={150}>
          <Fish color="#f08a4b" />
        </At>
        <At x={1420} y={985}>
          <Fish color="#e4edf2" late={6} />
        </At>
        {boats.map((boat, i) => (
          <Boat key={i} {...boat} {...SAILS[i]!} night={night} />
        ))}
        <At {...whale} size={0.9}>
          <Whale />
        </At>
        <At {...compass}>
          <Compass />
        </At>
        {!night && (
          <>
            <Gull x={1565} y={105} seconds={18} />
            <Gull x={1565} y={105} seconds={18} late={10} size={0.8} />
            <Gull x={-205} y={625} seconds={22} late={5} size={0.9} />
          </>
        )}
      </g>
    </g>
  );
}

/** With a negative size it looks the other way. */
function At({ x, y, size = 1, children }: { x: number; y: number; size?: number; children: ReactNode }) {
  return <g transform={`translate(${x} ${y}) scale(${size} ${Math.abs(size)})`}>{children}</g>;
}

/** A fishing boat with an outrigger, sailing up and down and rocking on the waves. */
function Boat({
  x,
  y,
  size,
  reach,
  seconds,
  late = 0,
  sail,
  night,
}: {
  x: number;
  y: number;
  size: number;
  /** How far it sails to both sides. */
  reach: number;
  seconds: number;
  late?: number;
  sail: string;
  night: boolean;
}) {
  return (
    <At x={x} y={y}>
      <Sway x={reach} seconds={seconds} late={late}>
        <g className="island-tack" style={{ animationDuration: `${seconds}s`, animationDelay: `${-late}s` }}>
          <At x={0} y={0} size={size}>
            <path
              d="M82 38q7-6 14 0t14 0M104 48q6-5 12 0t12 0"
              fill="none"
              stroke="#fff"
              strokeOpacity={0.55}
              strokeWidth={4.5}
              strokeLinecap="round"
              className="animate-twinkle"
            />
            <Sway y={3.5} turn={2.4} seconds={5 + (seconds % 3)} late={late % 5}>
              <Hull sail={sail} night={night} />
            </Sway>
          </At>
        </g>
      </Sway>
    </At>
  );
}

function Hull({ sail, night }: { sail: string; night: boolean }) {
  return (
    <g strokeLinecap="round">
      <path d="M-62 40q16 8 32 0t32 0 32 0 30 0" fill="none" stroke="#fff" strokeOpacity={0.55} strokeWidth={5} />
      <path d="M-46 44H40" stroke="#5e3a20" strokeWidth={5} />
      <path d="M-26 26-32 44M22 26 26 44" stroke="#5e3a20" strokeWidth={3.5} />
      <path d="M4 20V-62" stroke="#5e3a20" strokeWidth={4.5} />
      <path d="M9-60Q52-26 47 10 26 16 9 13Z" fill={sail} />
      <path d="M9-34Q32-28 42-20L47-4Q28-12 9-12Z" fill="#fff6e0" opacity={0.85} />
      <path d="M-1-50Q-30-18-33 8-14 13-1 12Z" fill="#fff6e0" />
      <path d="M-66 4Q-40 20 0 20T68 2Q62 34 36 36H-34Q-58 32-66 4Z" fill="#8a4f2b" />
      <path d="M-66 4Q-40 20 0 20T68 2" fill="none" stroke="#f0c27a" strokeWidth={4.5} />
      {night && (
        <>
          <circle cx={-44} cy={2} r={17} fill="#ffcf5a" fillOpacity={0.45} className="animate-twinkle" />
          <circle cx={-44} cy={2} r={6} fill="#ffe09a" />
        </>
      )}
    </g>
  );
}

/** A small island that nobody settles. */
function Islet({ night }: { night: boolean }) {
  return (
    <g>
      <ellipse cx={0} cy={26} rx={104} ry={40} fill="#fff" opacity={night ? 0.1 : 0.4} />
      <ellipse cx={0} cy={24} rx={82} ry={27} fill="#ecd9a0" />
      <path d="M-62 20Q-44-14-8-12 30-26 60 18 0 38-62 20Z" fill="#6fa765" />
      <path d="M-62 20Q-44-14-8-12 6-16 20-12-20 0-28 27-48 26-62 20Z" fill="#86bb76" />
      <Palm x={-26} y={6} seconds={5} />
      <Palm x={30} y={10} seconds={6} flip />
      <Palm x={4} y={-4} seconds={7} size={1.15} />
    </g>
  );
}

/** A palm in the wind. */
function Palm({ x, y, seconds, size = 1, flip = false }: { x: number; y: number; seconds: number; size?: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -size : size} ${size})`} fill="none" strokeLinecap="round">
      <Sway turn={3} seconds={seconds} late={seconds / 2}>
        <path d="M0 0Q10-26 2-52" stroke="#80562f" strokeWidth={6} />
        <path d="M2-52q-16-14-31 3M2-52q16-14 30 4M2-52q-18-1-21 18M2-52q17 0 20 19M2-52q-2-13-13-18" stroke="#3f7d45" strokeWidth={7} />
        <circle cx={3} cy={-48} r={4.5} fill="#a8703f" />
      </Sway>
    </g>
  );
}

/** Below the water line it is out of sight. */
function Whale() {
  const water = useId();
  return (
    <g>
      <clipPath id={water}>
        <path d="M-95-80H110V23H-95Z" />
      </clipPath>
      <g clipPath={`url(#${water})`}>
        <g className="island-dive">
          <Sway y={2.5} turn={1.5} seconds={6}>
            <path d="M-56 22Q-46-22 4-20 44-18 54 22V34H-56Z" fill="#4f7fa6" />
            <path d="M-50 22Q-34 6 4 8 38 8 50 22V34H-50Z" fill="#cfe3ee" opacity={0.8} />
            <path d="M52 34V22q6-26 22-32-16-2-18-14 14 2 20 12 6-10 20-12-2 14-18 16 2 18-6 30V34Z" fill="#4f7fa6" />
            <path d="M-22-4h.1" stroke="#17324a" strokeWidth={7} strokeLinecap="round" />
            <g className="island-spout">
              <path d="M-4-24q-2-18-16-20M-4-24q2-18 16-20" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.85} />
            </g>
          </Sway>
        </g>
      </g>
      <Sway x={6} seconds={5}>
        <path d="M-76 24q14-8 28 0t28 0 28 0 28 0 28 0 24 0" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
      </Sway>
    </g>
  );
}

/** Jumps from left to right over the point 0,0. */
function Fish({ color, late = 0 }: { color: string; late?: number }) {
  const water = useId();
  const style = { animationDelay: `${-late}s` };
  return (
    <g>
      <clipPath id={water}>
        <path d="M-75-75H75V0H-75Z" />
      </clipPath>
      <g clipPath={`url(#${water})`}>
        <g className="island-leap" style={style}>
          <path d="M-15-46q14-13 32 0-18 13-32 0l-12-9 3 9-3 9Z" fill={color} stroke="#2b5a78" strokeWidth={2} strokeLinejoin="round" />
          <path d="M9-48h.1" stroke="#17324a" strokeWidth={4} strokeLinecap="round" />
        </g>
      </g>
      <g className="island-splash" style={style} fill="none" stroke="#fff" strokeWidth={4.5} strokeLinecap="round">
        <path d="M30 2q16 8 32 0M36-8l-7-11M46-10v-13M56-8l7-11" />
      </g>
    </g>
  );
}

/** Circles over the sea. Its shadow shows how high it flies. */
function Gull({ x, y, seconds, late = 0, size = 1 }: { x: number; y: number; seconds: number; late?: number; size?: number }) {
  return (
    <At x={x} y={y}>
      <Sway x={85} seconds={seconds} late={late}>
        {/* A quarter ahead, which makes a round out of both. */}
        <Sway y={30} seconds={seconds} late={late + seconds / 4}>
          <At x={0} y={0} size={size}>
            <ellipse cx={10} cy={66} rx={17} ry={5} fill="#12405c" opacity={0.16} />
            <g className="island-flap" style={{ animationDelay: `${-(late % 4)}s` }}>
              <path d="M-30-7Q-16-17 0 0 16-17 30-7 16-9 0 6-16-9-30-7Z" fill="#fff" stroke="#5f7c90" strokeWidth={2.5} strokeLinejoin="round" />
            </g>
            <ellipse rx={5.5} ry={8} fill="#fff" stroke="#5f7c90" strokeWidth={2} />
          </At>
        </Sway>
      </Sway>
    </At>
  );
}

/** Points north with its long red half. */
function Compass() {
  return (
    <g strokeLinejoin="round">
      <circle r={62} fill="#fff6e0" opacity={0.35} />
      <circle r={62} fill="none" stroke="#fff6e0" strokeWidth={5} />
      <circle r={50} fill="none" stroke="#fff6e0" strokeWidth={2} strokeDasharray="3 10" />
      <path d="M0 0 32-32 8 0 32 32 0 8-32 32-8 0-32-32 0-8Z" fill="#b98a55" />
      <path d="M-52 0 0-11 52 0 0 11Z" fill="#fff6e0" />
      <Sway turn={7} seconds={9}>
        <path d="M0-76 12 0H-12Z" fill="#c0392f" />
        <path d="M0 58 12 0H-12Z" fill="#7a4526" />
      </Sway>
      <circle r={6.5} fill="#fff6e0" />
    </g>
  );
}
