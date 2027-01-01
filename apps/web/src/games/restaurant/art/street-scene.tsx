import type { Chef } from "@kj/game/restaurant";
import { ChefPortrait } from "./chefs";

/** The edge of the awning, in stripes of 8 from x 148. */
const STRIPES = Array.from({ length: 12 }, (_, i) => 148 + i * 8);
/** Lamps on a wire between the pole and the food stall. */
const LAMPS = [
  [60, 63],
  [80, 69],
  [101, 72],
  [122, 70],
] as const;

/**
 * A food stall beside the road, in the morning or by night with the lamps lit. Your chef is
 * behind the counter. It fills whatever room it gets; the top left is free for the name of the game.
 */
export function StreetScene({ chef, night, className }: { chef: Chef | null; night: boolean; className?: string }) {
  const c = night
    ? { sky: "#15264b", glow: "#2b4274", far: "#223a63", near: "#1b3050", roof: "#33293f", wall: "#3f3f5c", window: "#ffcf5a", road: "#3a3d55", edge: "#4b4f6b", leaf: "#2f6b46", inside: "#a8672f", lamp: "#ffd95e", steam: "#c9d4ea" }
    : { sky: "#ffd79a", glow: "#ffeec9", far: "#a9c7a0", near: "#6fa873", roof: "#b5502c", wall: "#f3dfb4", window: "#7a4526", road: "#d9bd8c", edge: "#c4a36d", leaf: "#3f7d45", inside: "#8a5229", lamp: "#fff3c9", steam: "#ffffff" };
  return (
    <svg viewBox="0 4 256 118" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <rect width={256} height={120} fill={c.sky} />
      <ellipse cx={170} cy={70} rx={130} ry={46} fill={c.glow} />
      {night ? (
        <>
          <path d="M178 24a13 13 0 1 0 11 20 11 11 0 0 1-11-20Z" fill="#fff1c4" />
          <g fill="#fff">
            {[[10, 54], [28, 12], [66, 56], [104, 8], [142, 54], [156, 30], [214, 34], [232, 24], [246, 46]].map(([x, y]) => (
              <circle key={x} cx={x} cy={y} r={1.2} />
            ))}
          </g>
        </>
      ) : (
        <>
          <circle cx={176} cy={42} r={15} fill="#ff9f4a" />
          <path d="M214 34q5-6 10 0 5-6 10 0M232 48q4-5 8 0 4-5 8 0" fill="none" stroke="#8a5a33" strokeWidth={1.8} strokeLinecap="round" />
        </>
      )}
      <path d="M0 92 58 56q5-4 10 0L128 92Z" fill={c.far} />
      <path d="M0 88Q36 74 76 84t96-2 84 4V104H0Z" fill={c.near} />

      {/* Houses across the road. */}
      {[2, 104].map((x) => (
        <g key={x} transform={`translate(${x} 78)`}>
          <path d="M5 8H37V22H5Z" fill={c.wall} />
          <path d="M11 12h6v6h-6ZM25 12h6v10h-6Z" fill={c.window} />
          <path d="M0 9 9 2H15L19-4H23L27 2H33L42 9Z" fill={c.roof} />
        </g>
      ))}
      <path d="M0 99H256V120H0Z" fill={c.road} />
      <path d="M0 99H256V102H0Z" fill={c.edge} />

      {/* The pole with the wire. */}
      <path d="M46 102V57" stroke="#5e3a20" strokeWidth={2.6} strokeLinecap="round" />
      <path d="M46 58Q96 86 150 62" fill="none" stroke={night ? "#8c93ad" : "#6b4324"} strokeWidth={1.1} />
      {LAMPS.map(([x, y]) => (
        <g key={x}>
          {night && <circle cx={x} cy={y + 4} r={7} fill={c.lamp} opacity={0.25} />}
          <circle cx={x} cy={y + 4} r={2.9} fill={c.lamp} stroke={night ? "none" : "#c98a2b"} strokeWidth={0.8} />
        </g>
      ))}

      {/* A cart with meatballs. */}
      <g>
        <path d="M68 78q-3-4 0-8t0-7" fill="none" stroke={c.steam} strokeWidth={2} strokeLinecap="round" opacity={0.75} />
        <path d="M58 82V92M92 82V92" stroke="#5e3a20" strokeWidth={2} />
        <path d="M54 83 58 77H92L96 83Z" fill="#2b7bb5" />
        <path d="M56 91H94V105H56Z" fill="#3c9bd0" />
        <path d="M56 91H94V94H56Z" fill="#fff6e0" />
        <path d="M62 97.5H88V102H62Z" fill="#fff6e0" opacity={0.85} />
        <path d="M94 95h9" stroke="#5e3a20" strokeWidth={2.4} strokeLinecap="round" />
        <ellipse cx={70} cy={90} rx={6.5} ry={3} fill="#a9b4c0" />
        <path d="M78 84h9v7h-9Z" fill="#dff1f8" opacity={0.8} />
        {[65, 86].map((x) => (
          <g key={x}>
            <circle cx={x} cy={107} r={5.6} fill="#3a2a20" />
            <circle cx={x} cy={107} r={2.6} fill="#d9a36b" />
          </g>
        ))}
      </g>

      {/* The stall. */}
      <g>
        <path d="M152 66H240V104H152Z" fill={c.inside} />
        {night && <ellipse cx={196} cy={78} rx={42} ry={16} fill="#ffd95e" opacity={0.35} />}
        <path d="M157 75H176M217 75H236" stroke="#5e3a20" strokeWidth={1.8} />
        <path d="M159 69h4v6h-4ZM165 70.5h3.5v4.5H165ZM170.5 69h3.5v6h-3.5Z" fill="#8fc96a" />
        <path d="M219 70h4v5h-4ZM225 68.5h3v6.5h-3ZM230 70h4v5h-4Z" fill="#f2b632" />
        {chef && <ChefPortrait chef={chef} wall={false} x={178} y={62} width={36} height={36} />}
        <path d="M150 60V110M242 60V110" stroke="#5e3a20" strokeWidth={3.4} />
        <path d="M146 92H246V97H146Z" fill="#c58550" />
        <path d="M149 97H243V112H149Z" fill="#9c5f34" />
        <path d="M149 104.5H243M180 97V112M212 97V112" stroke="#84502a" strokeWidth={1} />
        {/* A pan with something good in it, and bananas. */}
        <path d="M164 79q-3-3.5 0-7M170 79q-3-3.5 0-7" fill="none" stroke={c.steam} strokeWidth={1.9} strokeLinecap="round" opacity={0.8} />
        <path d="M157 84H177V90q0 2-2 2H159q-2 0-2-2Z" fill="#5a6a82" />
        <path d="M155.5 83H178.5V86H155.5Z" fill="#8896aa" />
        <path d="M219 91q-1-7 3-9 2 5 8 5t7-3q1 8-6 8-8 1-12-1Z" fill="#f4c430" />
        {STRIPES.map((x, i) => (
          <path key={x} d={`M${x} 56h8v9a4 4 0 0 1-8 0Z`} fill={i % 2 ? "#fff6e0" : "#c8392f"} />
        ))}
        <path d="M152 50H240L246 57H146Z" fill="#a52c24" />
      </g>

      {/* A banana tree in a pot. */}
      <g fill="none" strokeLinecap="round">
        <path d="M24 104V84" stroke="#80562f" strokeWidth={3.6} />
        <path d="M24 85q-13-7-18 5M24 85q13-7 18 5M24 85Q14 72 8 76M24 85q9-14 16-9M24 85q-1-9 0-14" stroke={c.leaf} strokeWidth={4.2} />
      </g>
      <path d="M17 101H31L29 111H19Z" fill="#b5502c" />
    </svg>
  );
}
