import type { Bonus, Card } from "@kj/game/island";
import { AnchorIcon, HandshakeIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { BoarsArt } from "./pieces";

/** The colour of the name below each picture. Light enough for dark letters. */
export const CARD_COLORS: Record<Card, string> = {
  eastWind: "#9fd6e6",
  teamwork: "#ffcf8a",
  boarTamer: "#b5d99a",
  rains: "#a9c4ea",
  nightWatch: "#c3b8ea",
  barn: "#f0d071",
};

/** A villager, standing on 0,0. */
function Villager({ x, y, shirt, size = 1, hat = false }: { x: number; y: number; shirt: string; size?: number; hat?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M-3-9V0M3-9V0" stroke="#5e3a20" strokeWidth={3} strokeLinecap="round" />
      <path d="M-6-22h12l1 14H-7Z" fill={shirt} />
      <circle cy={-27} r={5} fill="#b97a4b" />
      {hat ? <path d="M-10-28 0-37 10-28Z" fill="#e3bb6a" /> : <path d="M-5.2-28q5-7 10.4 0Z" fill="#3a2b25" />}
    </g>
  );
}

/** Drawn on 100 by 100. The sides may be cut off, and the background goes on beyond them. */
const SCENES: Record<Card, ReactNode> = {
  eastWind: (
    <>
      <path d="M-60 0H160V100H-60Z" fill="#bfe6ee" />
      <circle cx={80} cy={20} r={10} fill="#ffd978" />
      <path d="M0 68q12-5 25 0t25 0 25 0 25 0H160V100H-60V68Z" fill="#3f9fb5" />
      <path d="M0 82q12-5 25 0t25 0 25 0 25 0H160V100H-60V82Z" fill="#358ca3" />
      <g fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round">
        <path d="M96 34H58q-11 0-11-8t8-8 7 7" />
        <path d="M100 47H40q-12 0-12 9" />
        <path d="M92 58H68" />
      </g>
      <path d="M18 72h42l-7 11H26Z" fill="#8a4f2b" />
      <path d="M40 71V30" stroke="#5e3a20" strokeWidth={3} />
      <path d="M38 32Q8 44 12 66 26 70 38 66Z" fill="#e2703a" />
      <path d="M38 48Q20 50 12 58L12 66Q24 60 38 60Z" fill="#fff6e0" />
    </>
  ),
  teamwork: (
    <>
      <path d="M-60 0H160V100H-60Z" fill="#ffe3b0" />
      <path d="M0 62 22 40 40 58 66 34 100 62H160V100H-60V62Z" fill="#a9cf8c" />
      <path d="M0 78Q50 68 100 78H160V100H-60V78Z" fill="#7fb765" />
      {/* They carry a whole house to its new place. */}
      <path d="M6 61H94" stroke="#7a4526" strokeWidth={4.5} strokeLinecap="round" />
      <path d="M30 40H70V60H30Z" fill="#e9c08c" />
      <path d="M44 46H56V60H44Z" fill="#5e3a20" />
      <path d="M20 43Q28 34 30 18 42 27 50 27T70 18Q72 34 80 43Z" fill="#c0482f" />
      <Villager x={14} y={92} shirt="#d4166c" />
      <Villager x={36} y={95} shirt="#3a3fb8" />
      <Villager x={62} y={95} shirt="#e8a317" />
      <Villager x={86} y={92} shirt="#008577" />
    </>
  ),
  boarTamer: (
    <>
      <path d="M-60 0H160V100H-60Z" fill="#f7dca6" />
      <path d="M8 62 40 20h18L92 62Z" fill="#7b6c66" />
      <path d="M40 20h18l6 8-8 7-6-5-8 8-5-9Z" fill="#f0743a" />
      <path d="M48 16q-9-5-1-11 10-5 15 1 7 4 0 9-7 4-14 1Z" fill="#fff" opacity={0.85} />
      <path d="M0 60Q50 50 100 60H160V100H-60V60Z" fill="#6fa765" />
      <path d="M0 80Q50 70 100 82H160V100H-60V80Z" fill="#5d9756" />
      <g transform="translate(64 72) scale(-.62 .62)">
        <BoarsArt />
      </g>
      <Villager x={20} y={92} shirt="#8c3f2b" size={1.35} hat />
      <path d="M33 92V48" stroke="#5e3a20" strokeWidth={3.5} strokeLinecap="round" />
    </>
  ),
  rains: (
    <>
      <path d="M-60 0H160V100H-60Z" fill="#9db8d6" />
      <path d="M0 58Q40 40 100 54H160V100H-60V58Z" fill="#a9c94f" />
      <path d="M0 72Q46 54 100 68H160V100H-60V72Z" fill="#93ba45" />
      <path d="M0 87Q50 70 100 84H160V100H-60V87Z" fill="#b2d058" />
      <path d="M-60 58H0Q40 40 100 54H160M-60 72H0Q46 54 100 68H160M-60 87H0Q50 70 100 84H160" fill="none" stroke="#7a9a35" strokeWidth={2} />
      <path d="M18 38q-13 0-12-11t13-10Q24 4 39 7T58 14q9-7 18 0t5 13q11 1 9 7t-12 4Z" fill="#5f7593" />
      <path d="M18 38q-10 0-11-8 30 5 82-1 2 9-11 9Z" fill="#4c607c" />
      <path d="M22 46l-5 12M38 45l-5 12M54 45l-5 12M70 45l-5 12M86 45l-5 12M31 62l-5 12M48 62l-5 12M64 62l-5 12M80 62l-5 12" stroke="#f4faff" strokeWidth={3} strokeLinecap="round" />
    </>
  ),
  nightWatch: (
    <>
      <path d="M-60 0H160V100H-60Z" fill="#1d2c55" />
      <path d="M78 10a12 12 0 1 0 11 18 10 10 0 0 1-11-18Z" fill="#fff1c4" />
      <path d="M14 14h.1M34 8h.1M52 20h.1M24 30h.1M92 44h.1" stroke="#fff" strokeWidth={3} strokeLinecap="round" />
      <path d="M0 78Q50 70 100 78H160V100H-60V78Z" fill="#2c4a48" />
      <circle cx={42} cy={56} r={33} fill="#ffcf5a" opacity={0.22} />
      {/* The hut of the watch, with a wooden drum to wake everyone. */}
      <path d="M20 44V86M64 44V86" stroke="#7a4526" strokeWidth={4.5} />
      <path d="M18 70H66V80H18Z" fill="#a8703f" />
      <path d="M10 46 42 24 74 46Z" fill="#b0452f" />
      <circle cx={42} cy={51} r={5} fill="#ffe09a" />
      <Villager x={35} y={71} shirt="#3f7fb8" size={0.72} />
      <path d="M57 50V54" stroke="#e9d0a8" strokeWidth={1.5} />
      <rect x={53.5} y={54} width={7} height={13} rx={3} fill="#c98a4b" />
      <path d="M57 57V64" stroke="#5e3a20" strokeWidth={1.8} strokeLinecap="round" />
      <Villager x={86} y={92} shirt="#e2703a" size={1.1} />
      <path d="M78 92V58" stroke="#c98a4b" strokeWidth={3} strokeLinecap="round" />
    </>
  ),
  barn: (
    <>
      <path d="M-60 0H160V100H-60Z" fill="#ffeec2" />
      <path d="M0 72Q50 60 100 72H160V100H-60V72Z" fill="#c3d767" />
      <path d="M28 66V88M50 66V88M72 66V88" stroke="#7a4526" strokeWidth={5} />
      <path d="M22 88h12M44 88h12M66 88h12" stroke="#8a8f99" strokeWidth={5} strokeLinecap="round" />
      <path d="M20 60H80V69H20Z" fill="#8a5a33" />
      <path d="M26 46H74V61H26Z" fill="#dca86a" />
      <path d="M42 48H58V61H42Z" fill="#5e3a20" />
      <path d="M14 48Q30 40 32 20 36 8 50 8T68 20Q70 40 86 48 50 56 14 48Z" fill="#9c6b34" />
      <path d="M24 42Q50 50 76 42M30 32Q50 39 70 32M33 21Q50 27 67 21" fill="none" stroke="#c99a55" strokeWidth={2.5} />
      <g fill="#edbd3c">
        <path d="M4 94Q2 78 10 70 18 78 16 94ZM84 94Q82 78 90 70 98 78 96 94Z" />
      </g>
      <path d="M4 84H16M84 84H96" stroke="#c0392f" strokeWidth={3} />
    </>
  ),
};

/** The picture of a card. Use `wide` where it is wider than high, inside something that hides the rest. */
export function CardArt({ card, wide = false, className }: { card: Card; wide?: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio={wide ? "xMidYMid meet" : "xMidYMid slice"}
      className={cn(wide && "overflow-visible", className)}
      aria-hidden
    >
      {SCENES[card]}
    </svg>
  );
}

const MEDALS = { harbour: { Icon: AnchorIcon, color: "#1f6f9c" }, market: { Icon: HandshakeIcon, color: "#b04a12" } };

/** A golden medal for a bonus point. */
export function Medal({ bonus, className }: { bonus: Bonus; className?: string }) {
  const { Icon, color } = MEDALS[bonus];
  return (
    <span
      className={cn("grid size-5 shrink-0 place-items-center rounded-full border-2 border-[#ffcf5a] text-white", className)}
      style={{ background: color }}
      aria-hidden
    >
      <Icon className="size-[68%]" strokeWidth={2.6} />
    </span>
  );
}

/** The open hall where the village meets, for its button. */
export function HallArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 40" className={className} aria-hidden>
      <path d="M9 20V35M19 20V35M29 20V35M39 20V35" stroke="#e9c08c" strokeWidth={3.5} />
      <path d="M4 35H44V39H4Z" fill="#c9b08a" />
      <path d="M1 22Q11 17 15 9H33Q37 17 47 22Z" fill="#c0482f" />
      <path d="M15 9 20 1H28L33 9Z" fill="#8c2f1f" />
    </svg>
  );
}
