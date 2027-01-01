import type { ReactNode } from "react";

/** Places on the map that stay clear of the island and its harbours. */
const WAVES: [x: number, y: number][] = [
  [-420, 120], [-300, 210], [-120, 90], [-60, 260], [-400, 480], [-170, 520], [-330, 640], [-130, 760], [-420, 800], [-40, 900],
  [-210, 1020], [60, 1040], [170, 60], [330, 30], [640, 10], [1010, -10], [1230, 30], [1420, 110], [1690, 130], [1330, 400],
  [1450, 470], [1720, 470], [1410, 640], [1640, 740], [1760, 760], [1420, 900], [1290, 890], [1500, 1040], [960, 960], [840, 1080],
  [560, 1060], [420, 1150], [1250, 1120], [300, -130], [760, -150], [1150, -160], [180, 1260], [700, 1250], [1080, 1270],
];

/** What floats around the island: waves, boats, small islands and a compass. */
export function SeaArt({ night }: { night: boolean }) {
  return (
    <g>
      <g fill="none" stroke="#fff" strokeOpacity={night ? 0.16 : 0.6} strokeWidth={5} strokeLinecap="round">
        {WAVES.map(([x, y], i) => (
          <path
            key={i}
            d={`M${x - 26} ${y}q6.5-9 13 0t13 0 13 0${i % 3 === 0 ? "" : " 13 0"}`}
            className="animate-twinkle"
            style={{ animationDelay: `${-(i % 7)}s` }}
          />
        ))}
      </g>
      <g opacity={night ? 0.72 : 1}>
        <At x={1560} y={270}>
          <Islet night={night} />
        </At>
        <At x={-240} y={860} size={0.85}>
          <Islet night={night} />
        </At>
        <At x={-215} y={370} size={1.15}>
          <Boat sail="#e2703a" night={night} />
        </At>
        <At x={1575} y={600} size={-1.15}>
          <Boat sail="#2f8f83" night={night} />
        </At>
        <At x={75} y={165} size={-0.8}>
          <Boat sail="#d9a520" night={night} />
        </At>
        <At x={665} y={985} size={0.8}>
          <Boat sail="#c0392f" night={night} />
        </At>
        <At x={1300} y={175} size={0.9}>
          <Whale />
        </At>
        <At x={1120} y={1000}>
          <Compass />
        </At>
      </g>
    </g>
  );
}

/** With a negative size it looks the other way. */
function At({ x, y, size = 1, children }: { x: number; y: number; size?: number; children: ReactNode }) {
  return <g transform={`translate(${x} ${y}) scale(${size} ${Math.abs(size)})`}>{children}</g>;
}

/** A fishing boat with an outrigger. */
function Boat({ sail, night }: { sail: string; night: boolean }) {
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
          <circle cx={-44} cy={2} r={17} fill="#ffcf5a" opacity={0.35} />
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
      <Palm x={-26} y={6} />
      <Palm x={30} y={10} flip />
      <Palm x={4} y={-4} size={1.15} />
    </g>
  );
}

function Palm({ x, y, size = 1, flip = false }: { x: number; y: number; size?: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -size : size} ${size})`} fill="none" strokeLinecap="round">
      <path d="M0 0Q10-26 2-52" stroke="#80562f" strokeWidth={6} />
      <path d="M2-52q-16-14-31 3M2-52q16-14 30 4M2-52q-18-1-21 18M2-52q17 0 20 19M2-52q-2-13-13-18" stroke="#3f7d45" strokeWidth={7} />
      <circle cx={3} cy={-48} r={4.5} fill="#a8703f" />
    </g>
  );
}

function Whale() {
  return (
    <g>
      <path d="M-56 22Q-46-22 4-20 44-18 54 22Z" fill="#4f7fa6" />
      <path d="M-50 22Q-34 6 4 8 38 8 50 22Z" fill="#cfe3ee" opacity={0.8} />
      <path d="M52 22q6-26 22-32-16-2-18-14 14 2 20 12 6-10 20-12-2 14-18 16 2 18-6 30Z" fill="#4f7fa6" />
      <path d="M-22-4h.1" stroke="#17324a" strokeWidth={7} strokeLinecap="round" />
      <path d="M-4-24q-2-18-16-20M-4-24q2-18 16-20" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.85} />
      <path d="M-76 24q14-8 28 0t28 0 28 0 28 0 28 0 24 0" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
    </g>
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
      <path d="M0-76 12 0H-12Z" fill="#c0392f" />
      <path d="M0 58 12 0H-12Z" fill="#7a4526" />
      <circle r={6.5} fill="#fff6e0" />
    </g>
  );
}
