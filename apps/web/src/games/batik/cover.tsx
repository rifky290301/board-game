import { MOTIFS, motifAt } from "@kj/game/batik";
import { PatchArt } from "./art/motifs";
import { DYES } from "./palette";

const SIZE = 22;
const ROWS = [0, 1, 2];
/** Places where the cloth is not finished yet. */
const OPEN = new Set(["1 4", "2 2", "2 3", "2 4"]);

/** A cloth of patches on a wooden rack, with a canting that still drips wax. */
export function Cover({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <rect width={160} height={90} fill="#f3dfc0" />
      <path d="M0 74H160V90H0Z" fill="#c99662" />
      <path d="M0 74H160V76.5H0Z" fill="#b27d4a" />
      <path d="M12 8V84M136 8V84" stroke="#7a4a28" strokeWidth={4} strokeLinecap="round" />
      <path d="M6 9H142" stroke="#8f5a33" strokeWidth={4.5} strokeLinecap="round" />
      <rect x={18} y={9} width={112} height={68} rx={1.5} fill="#fbf3e2" stroke="#e0cba6" />
      {ROWS.flatMap((row) =>
        MOTIFS.map((_, column) => {
          const place = { x: 19 + column * SIZE, y: 10 + row * SIZE, width: SIZE, height: SIZE };
          const motif = motifAt(row, column);
          return OPEN.has(`${row} ${column}`) ? (
            <rect key={`${row} ${column}`} {...place} fill={DYES[motif].ground} opacity={0.16} />
          ) : (
            <PatchArt key={`${row} ${column}`} motif={motif} {...place} />
          );
        }),
      )}
      <g transform="translate(104 62) rotate(-38)">
        <path d="M14-2.6H50q3 0 3 2.6t-3 2.6H14Z" fill="#a5642f" />
        <path d="M-1-5H12q4 0 4 5t-4 5H-1q-5-1-5-5t5-5Z" fill="#d98b3f" stroke="#9a5520" strokeWidth={1} />
        <path d="M-5 2q-6 0-7 6" fill="none" stroke="#9a5520" strokeWidth={2} strokeLinecap="round" />
      </g>
    </svg>
  );
}
