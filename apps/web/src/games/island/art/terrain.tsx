import type { Terrain } from "@kj/game/island";
import type { ReactNode } from "react";

/** The ground of each tile. */
export const GROUND: Record<Terrain, string> = {
  teak: "#6fa765",
  brick: "#dca074",
  rice: "#c3d767",
  buffalo: "#a4d389",
  iron: "#b4bac6",
  volcano: "#9a8d86",
};

function Tree({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M-2.5 0h5L1.5-26h-3Z" fill="#7a5232" />
      <path d="M0-58q15 8 13 22 5 10-13 12-18-2-13-12-2-14 13-22Z" fill="#3c7a45" />
      <path d="M0-58q-15 8-13 22-5 10 13 12Z" fill="#4f9356" />
    </g>
  );
}

function Buffalo({ x, y, flip = false }: { x: number; y: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <path d="M-15 2v11M-9 3v10M7 3v10M12 2v11" stroke="#4d423d" strokeWidth={4} strokeLinecap="round" />
      <path d="M-19-3q1-10 12-9 9-4 19 0 7 2 5 10-3 8-17 7-20 2-19-8Z" fill="#6c5d56" />
      <path d="M14-9q10-4 12 4 1 7-6 7-7-2-6-11Z" fill="#7d6c64" />
      <path d="M16-8q-1-9 8-11-4 6-1 11" fill="none" stroke="#efe3cb" strokeWidth={2.6} strokeLinecap="round" />
    </g>
  );
}

/** Drawn around 0,0. The lower middle stays quiet, because the number goes there. */
const SCENES: Record<Terrain, ReactNode> = {
  teak: (
    <>
      <path d="M-100 10Q-40-16 0 2T100-4V90H-100Z" fill="#5d9756" />
      <Tree x={-52} y={-6} size={0.95} />
      <Tree x={50} y={-8} size={0.95} />
      <Tree x={-24} y={-14} size={0.9} />
      <Tree x={22} y={-16} size={0.9} />
      <Tree x={-1} y={0} size={1.05} />
      <Tree x={-66} y={34} size={0.85} />
      <Tree x={66} y={34} size={0.85} />
    </>
  ),
  brick: (
    <>
      <path d="M-100-8Q-50-34 0-20T100-24V90H-100Z" fill="#cf8a5b" />
      <path d="M-100 22Q-30 4 30 14T100 10V90H-100Z" fill="#c07749" />
      <path d="M-50-12v-26q0-16 17-16t17 16v26Z" fill="#8f4a2c" />
      <path d="M-41-12v-13q0-9 8-9t8 9v13Z" fill="#ffb04a" />
      <path d="M-33-56q-9-8 0-15t2-11" stroke="#fff3e2" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.75} />
      <g fill="#a9512c">
        <path d="M6-22h20v10H6ZM28-22h20v10H28ZM17-34h20v10H17Z" />
      </g>
      <path d="M6-22h20v3H6ZM28-22h20v3H28ZM17-34h20v3H17Z" fill="#e59a70" />
    </>
  ),
  rice: (
    <>
      <path d="M-100-30Q-30-62 30-46T100-52V90H-100Z" fill="#a9c94f" />
      <path d="M-100-4Q-30-36 30-20T100-26V90H-100Z" fill="#93ba45" />
      <path d="M-100 24Q-30-8 30 8T100 2V90H-100Z" fill="#b2d058" />
      <path d="M-100-30Q-30-62 30-46T100-52M-100-4Q-30-36 30-20T100-26M-100 24Q-30-8 30 8T100 2" fill="none" stroke="#7a9a35" strokeWidth={3} />
      <path d="M-58-34v-9M-46-38v-9M-34-41v-9M34-36v-9M46-36v-9M58-37v-9M-44-10v-9M-30-14v-9M-16-16v-9M24-10v-9M40-9v-9M54-11v-9" stroke="#e7c63f" strokeWidth={3.4} strokeLinecap="round" />
      <path d="m-4-45 11-9 11 9Z" fill="#8c4a2d" />
      <path d="M-1-45h16v10H-1Z" fill="#e7cd98" />
    </>
  ),
  buffalo: (
    <>
      <path d="M-100-14Q-40-40 10-24T100-34V90H-100Z" fill="#8cc473" />
      <path d="M-100 30Q-30 10 20 22T100 12V90H-100Z" fill="#7db765" />
      <ellipse cx={48} cy={-2} rx={22} ry={8} fill="#8fcbe0" />
      <Buffalo x={-32} y={-26} />
      <Buffalo x={22} y={-34} flip />
      <path d="M-70 10l3-9 3 9M60-44l3-9 3 9M-8 4l3-9 3 9" stroke="#5c9a4b" strokeWidth={2.6} fill="none" strokeLinecap="round" />
    </>
  ),
  iron: (
    <>
      <path d="M-82 8-46-50-18-18 12-64 52-22 64-34 88 8 70 30H-70Z" fill="#8490a3" />
      <path d="M-82 8-46-50-36-4-58 24ZM12-64l-24 46 20 34 18-20Z" fill="#a6b1c2" />
      <path d="M-100 20Q-20 0 100 16V90H-100Z" fill="#9aa4b3" />
      <path d="M26 12v-14q0-11 12-11t12 11v14Z" fill="#3b4353" />
      <path d="M24 12V-4M52 12V-4M22-4h32" stroke="#8a5a33" strokeWidth={4} strokeLinecap="round" />
      <path d="m-50-14 6-4 4 5-6 4ZM-4-30l6-4 4 5-6 4ZM-28 2l5-3 4 4-5 3Z" fill="#f2a65a" />
    </>
  ),
  volcano: (
    <>
      <path d="M-96 34-22-46h44L96 34 60 90H-60Z" fill="#6f625d" />
      <path d="M-22-46h44l12 13-14 12-9-7-12 15-10-14-7 4Z" fill="#f0743a" />
      <path d="M-5-24-1 26l6-36Z" fill="#f79a45" />
      <ellipse cx={0} cy={-46} rx={22} ry={5.5} fill="#ffc65c" />
      <path d="M-4-54q-13-7-2-16 12-8 22 0 13 1 7 11-12 9-27 5Z" fill="#ede7e2" opacity={0.85} />
    </>
  ),
};

export function TerrainArt({ terrain }: { terrain: Terrain }) {
  return SCENES[terrain];
}
