import type { Motif } from "@kj/game/batik";
import type { ReactNode, SVGProps } from "react";
import { DYES } from "../palette";

/** Each motif fills a box of 40 x 40. They are our own drawings of traditional patterns. */
const DRAWINGS: Record<Motif, () => ReactNode> = {
  kawung: Kawung,
  parang: Parang,
  megamendung: MegaMendung,
  garing: BatangGaring,
  cenderawasih: Cenderawasih,
};

/** One square patch of cloth. */
export function PatchArt({ motif, ...props }: { motif: Motif } & SVGProps<SVGSVGElement>) {
  const Drawing = DRAWINGS[motif];
  const { ground, deep } = DYES[motif];
  return (
    <svg viewBox="0 0 40 40" aria-hidden {...props}>
      <rect width={40} height={40} fill={ground} />
      <Drawing />
      <rect x={0.75} y={0.75} width={38.5} height={38.5} fill="none" stroke={deep} strokeWidth={1.5} />
    </svg>
  );
}

/** Four fruits of the sugar palm around a cross. */
function Kawung() {
  const { wax, mid, ground } = DYES.kawung;
  return (
    <>
      {[45, 135, 225, 315].map((angle) => (
        <g key={angle} transform={`rotate(${angle} 20 20)`}>
          <ellipse cx={32} cy={20} rx={9.5} ry={6.2} fill={wax} />
          <ellipse cx={32} cy={20} rx={6.2} ry={3.4} fill={mid} />
          <path d="M28 20h8" stroke={ground} strokeWidth={1.4} strokeLinecap="round" />
        </g>
      ))}
      <path d="M20 16.5v7M16.5 20h7" stroke={wax} strokeWidth={1.8} strokeLinecap="round" />
      {[[20, 5], [20, 35], [5, 20], [35, 20]].map(([x, y]) => (
        <circle key={`${x} ${y}`} cx={x} cy={y} r={1.7} fill={mid} />
      ))}
    </>
  );
}

/** Slanted rows of waves that roll into each other. */
function Parang() {
  const { wax, mid, deep } = DYES.parang;
  return (
    <g transform="rotate(-45 20 20)">
      {[-2, 20, 42].map((y) => (
        <g key={y}>
          {[-8, 4, 16, 28, 40].map((x) => (
            <g key={x} transform={`translate(${x} ${y})`}>
              <path d="M0 7C-1 0 3-7 10-7 7-4 7-1 9 2 6 1 4 3 4 7Z" fill={wax} />
              <path d="M2.6 3.4C2.8 0 4.4-3 6.8-4.6" fill="none" stroke={mid} strokeWidth={1.3} strokeLinecap="round" />
            </g>
          ))}
          <path d="M-20 11H60" stroke={deep} strokeWidth={3.6} />
          <path d="M-20 11H60" stroke={wax} strokeWidth={1.5} strokeDasharray="1.5 4.5" strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
}

/** A rain cloud in layers, from dark to light. */
function MegaMendung() {
  const { wax, mid, deep, ground } = DYES.megamendung;
  const cloud = "M-14 7c-5 0-6-7-1-8-1-6 6-8 9-4 2-6 11-6 12 0 5-3 10 1 8 6 4 1 3 6-1 6-4 4-9 1-9 1-4 4-10 3-11 0-2 2-6 2-7-1Z";
  return (
    <>
      <path d="M0 8q6-5 12 0M28 35q6-5 12 0" fill="none" stroke={mid} strokeWidth={1.6} strokeLinecap="round" />
      <g transform="translate(20 21)">
        {[[1.18, deep], [1, wax], [0.78, mid], [0.56, ground], [0.33, wax]].map(([scale, fill]) => (
          <path key={scale} d={cloud} transform={`scale(${scale})`} fill={String(fill)} />
        ))}
      </g>
      <path d="M4 33h9M27 6h9" stroke={wax} strokeWidth={1.8} strokeLinecap="round" />
    </>
  );
}

/** The tree of life of the Dayak: a spear with leaves, which grows out of a jar. */
function BatangGaring() {
  const { wax, mid } = DYES.garing;
  return (
    <>
      <path d="M20 31V9" stroke={wax} strokeWidth={2} />
      <path d="M20 2.5 23.4 10 20 12.5 16.6 10Z" fill={wax} />
      {[1, -1].map((side) => (
        <g key={side} transform={side === 1 ? undefined : "matrix(-1 0 0 1 40 0)"}>
          {[[14, 0.8], [20, 1], [26, 1.15]].map(([y, size]) => (
            <g key={y} transform={`translate(20 ${y}) scale(${size})`}>
              <path d="M0 2C4 2 7-1 8-6c4 3 4 9-1 10C4 5 1 4 0 2Z" fill={wax} />
              <path d="M2 2C5 2 7.6 0 8.6-3" fill="none" stroke={mid} strokeWidth={1.1} strokeLinecap="round" />
            </g>
          ))}
        </g>
      ))}
      <path d="M15 30h10l-1.4 2c2 2 1.4 5-.8 5.6h-5.6c-2.2-.6-2.8-3.6-.8-5.6Z" fill={mid} stroke={wax} strokeWidth={1.1} />
      <path d="M4.5 36.5h6M29.5 36.5h6" stroke={wax} strokeWidth={1.7} strokeLinecap="round" />
    </>
  );
}

/** A bird of paradise with its long tail. */
function Cenderawasih() {
  const { wax, mid, deep } = DYES.cenderawasih;
  return (
    <>
      <g fill="none" strokeLinecap="round">
        <path d="M19 19C12 22 7 28 7 36" stroke={wax} strokeWidth={4.4} />
        <path d="M20 20C16 25 14 30 15 37" stroke={wax} strokeWidth={4.4} />
        <path d="M21 20C21 27 23 32 27 36" stroke={wax} strokeWidth={4.4} />
        <path d="M19 19C12 22 7 28 7 36M20 20C16 25 14 30 15 37M21 20C21 27 23 32 27 36" stroke={deep} strokeWidth={1.1} />
      </g>
      <path d="M15 20C15 13 20 10 25 9c4-1 7 2 6 6-1 6-7 10-12 9-3 0-4-2-4-4Z" fill={mid} />
      <path d="M17 19C12 15 9 10 10 4c6 2 11 6 13 11Z" fill={mid} stroke={wax} strokeWidth={1.2} />
      <path d="M25 9c3-3 8-1 7 4-2 2-6 2-7-1Z" fill={wax} />
      <path d="M32 9.5 37.5 12 31.8 13Z" fill={deep} />
      <circle cx={29.3} cy={10.4} r={1.1} fill={deep} />
      <circle cx={34} cy={27} r={1.8} fill={deep} />
      <circle cx={34} cy={20.5} r={1.2} fill={wax} />
    </>
  );
}
