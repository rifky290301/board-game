import type { Piece } from "@kj/game/island";

const EDGE = "#fffaf0";

/** A house on stilts, standing on 0,0. */
export function VillageArt({ color }: { color: string }) {
  return (
    <g strokeLinejoin="round">
      <path d="M-17 17V3L-24 1Q-17-7-15-22-6-15 0-15T15-22Q17-7 24 1L17 3V17Z" fill={EDGE} stroke={EDGE} strokeWidth={8} />
      <path d="M-13 6V17M0 6V17M13 6V17" stroke="#5e3a20" strokeWidth={4} />
      <path d="M-15-3H15V9H-15Z" fill="#e9c08c" />
      <path d="M-4-1H4V9H-4Z" fill="#5e3a20" />
      <path d="M-24 1Q-17-7-15-22-6-15 0-15T15-22Q17-7 24 1Z" fill={color} />
    </g>
  );
}

/** A harbour town: a hall with two roofs, and a flag on top. */
export function TownArt({ color }: { color: string }) {
  const shape = "M-27 20V2L-35 0Q-24-7-20-16L-15-17Q-10-24-9-35 0-29 9-35 10-24 15-17L20-16Q24-7 35 0L27 2V20Z";
  return (
    <g strokeLinejoin="round">
      <path d={shape} fill={EDGE} stroke={EDGE} strokeWidth={8} />
      <path d="M0-32V-50" stroke="#5e3a20" strokeWidth={3} />
      <path d="M1-50H16L12-45 16-40H1Z" fill="#e0322f" stroke={EDGE} strokeWidth={1.5} />
      <path d="M-27 0H27V20H-27Z" fill="#e9c08c" />
      <path d="M-20 5h8v15h-8ZM12 5h8v15h-8Z" fill="#a8703f" />
      <path d="M-6 20V9q0-6 6-6t6 6V20Z" fill="#5e3a20" />
      <path d="M-35 0Q-24-7-20-16H20Q24-7 35 0Z" fill={color} />
      <path d="M-15-17Q-10-24-9-35 0-29 9-35 10-24 15-17Z" fill={color} />
      <path d="M-20-16H20" stroke={EDGE} strokeWidth={2.5} />
    </g>
  );
}

/** A road of planks along this line. */
export function RoadArt({ line, color }: { line: string; color: string }) {
  return (
    <g fill="none" strokeLinecap="round">
      <path d={line} stroke={EDGE} strokeWidth={21} />
      <path d={line} stroke={color} strokeWidth={14} />
      <path d={line} stroke="#fff" strokeOpacity={0.55} strokeWidth={14} strokeLinecap="butt" strokeDasharray="2.5 10" />
    </g>
  );
}

/** A piece on its own, for buttons and the rules. */
export function PieceArt({ piece, color, className }: { piece: Piece; color: string; className?: string }) {
  return (
    <svg viewBox="-42 -56 84 84" className={className} aria-hidden>
      {piece === "road" && <RoadArt line="M-27 10L27-26" color={color} />}
      {piece === "village" && (
        <g transform="translate(0 -6) scale(1.25)">
          <VillageArt color={color} />
        </g>
      )}
      {piece === "town" && <TownArt color={color} />}
    </svg>
  );
}

function Boar({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M-15 6v9M-8 7v8M6 7v8M12 6v9" stroke="#2d211d" strokeWidth={4} strokeLinecap="round" />
      <path d="M-22-2Q-18-15-3-14 9-18 20-8l10 7q2 4-3 5l-9 2Q8 12-8 10-23 10-22-2Z" fill="#4a3831" />
      <path d="M-19-8l-2-6 6 2-1-7 7 4 1-7 6 6 4-6 4 6 5-3 1 6" fill="#2d211d" />
      <path d="m10-11 2-7 6 6Z" fill="#6a5148" />
      <path d="M24 2q5 0 5-7" fill="none" stroke="#fff6e0" strokeWidth={3} strokeLinecap="round" />
      <path d="M17-5h.1" stroke="#ffcf5a" strokeWidth={4} strokeLinecap="round" />
    </g>
  );
}

/** The herd that stops a harvest. */
export function BoarsArt() {
  return (
    <g>
      <ellipse cx={0} cy={18} rx={52} ry={13} fill="#1d1512" opacity={0.28} />
      <Boar x={-21} y={-9} size={0.85} />
      <Boar x={22} y={-5} size={0.85} />
      <Boar x={-2} y={10} size={1.1} />
    </g>
  );
}
