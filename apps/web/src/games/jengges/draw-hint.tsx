"use client";

import { useEffect, useRef } from "react";
import { INK } from "./art/suits";
import { CardBack } from "./playing-card";

/** How long someone can think before the hand shows where to draw. */
const IDLE_MS = 5000;
const LOOP_MS = 2600;
/** It should not be in the way, only remind. */
const FAINT = 0.5;

const SKIN = "#c98d5e";
const SLEEVE = "#26335f";
/** Fingers and thumb, as [x1, y1, x2, y2, width]. */
const FINGERS = [
  [21, 34, 19.5, 57, 8.6],
  [29.5, 34, 29, 62, 8.8],
  [38, 34, 38.5, 59, 8.6],
  [45.5, 33, 47, 52, 7.6],
  [18, 26, 8, 43, 9],
] as const;

/** A faint hand that takes the top card of the closed pile, for who forgets to draw. */
export function DrawHint() {
  const hand = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const at = (offset: number, y: number, opacity: number): Keyframe => ({ offset, opacity, transform: `translateY(${y}%)`, easing: "ease-in-out" });
    const timing = { delay: IDLE_MS, duration: LOOP_MS, iterations: Infinity };
    const still = { delay: IDLE_MS, duration: 1, fill: "forwards" } as const;
    const running = calm
      ? [hand.current!.animate([at(0, 0, 0), at(1, 0, FAINT)], still)]
      : [
          // Down to the pile, a moment to take hold, and up again with the card.
          hand.current!.animate([at(0, -45, 0), at(0.3, 0, FAINT), at(0.42, 0, FAINT), at(0.8, -45, FAINT), at(1, -55, 0)], timing),
          card.current!.animate([at(0, 0, 0), at(0.41, 0, 0), at(0.42, 0, FAINT), at(0.8, -45, FAINT), at(1, -55, 0)], timing),
        ];
    return () => running.forEach((animation) => animation.cancel());
  }, []);
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0 z-10">
      <span ref={card} className="absolute inset-0 opacity-0">
        <CardBack />
      </span>
      {/* As high as the card, so that both go up together. */}
      <span ref={hand} className="absolute inset-0 opacity-0">
        <svg viewBox="0 0 56 70" className="absolute bottom-[38%] left-1/2 w-[92%] -translate-x-1/2 overflow-visible">
          <Limbs color={INK} extra={3} />
          <Limbs color={SKIN} extra={0} />
          <path d="M25.2 40V54M33.8 40V55M42 40V50" stroke={INK} strokeWidth={1.2} strokeLinecap="round" />
          <rect x={18} y={-9} width={28} height={13} rx={3} fill={SLEEVE} stroke={INK} strokeWidth={1.5} />
        </svg>
      </span>
    </span>
  );
}

/** Drawn twice, a little wider below, which gives one outline around the whole hand. */
function Limbs({ color, extra }: { color: string; extra: number }) {
  const grow = extra / 2;
  return (
    <g stroke={color} strokeLinecap="round" fill={color}>
      {FINGERS.map(([x1, y1, x2, y2, width]) => (
        <line key={x1} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={width + extra} />
      ))}
      <rect x={17 - grow} y={12 - grow} width={32.5 + extra} height={27 + extra} rx={9} stroke="none" />
      <rect x={21 - grow} y={-4} width={22 + extra} height={24} stroke="none" />
    </g>
  );
}
