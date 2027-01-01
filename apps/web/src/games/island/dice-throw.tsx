"use client";

import { total } from "@kj/game/island";
import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { Die } from "./dice";
import { GoodsList } from "./goods-row";
import { ROLL_MS, type RollEvent } from "./use-roll";

const FACE_MS = 85;
/** How long the result stays in the middle after the dice have landed. */
const RESULT_MS = 1900;
/** Where each die comes from, and how it lies in the end. */
const THROWS = [
  { x: -210, y: 130, turns: -2.4, tilt: -9 },
  { x: -260, y: 60, turns: -3.1, tilt: 7 },
];

/** Two dice that roll over the island, and then show what they bring. Use the roll as the key. */
export function DiceThrow({ roll, you, rolling }: { roll: RollEvent; you: number; rolling: boolean }) {
  const { t } = useI18n();
  const boxRef = useRef<HTMLDivElement>(null);
  const diceRef = useRef<HTMLDivElement>(null);
  const [faces, setFaces] = useState<[number, number]>([1, 6]);
  const sum = roll.dice[0] + roll.dice[1];
  const own = roll.harvest[you]!;

  useEffect(() => {
    const box = boxRef.current!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fade = box.animate([{ opacity: 1 }, { opacity: 1, offset: 0.9 }, { opacity: 0 }], {
      duration: (calm ? 0 : ROLL_MS) + RESULT_MS,
      fill: "forwards",
    });
    if (calm) return () => fade.cancel();
    const falls = [...diceRef.current!.children].map((die, i) => {
      const { x, y, turns, tilt } = THROWS[i]!;
      const at = (part: number, lift: number) =>
        `translate(${x * part}px, ${y * part - lift}px) rotate(${turns * 360 * part + tilt}deg)`;
      return die.animate(
        [
          { transform: at(1, 0), easing: "ease-out" },
          { transform: at(0.68, 90), offset: 0.24, easing: "ease-in" },
          { transform: at(0.42, 0), offset: 0.46, easing: "ease-out" },
          { transform: at(0.22, 42), offset: 0.64, easing: "ease-in" },
          { transform: at(0.08, 0), offset: 0.82, easing: "ease-out" },
          { transform: at(0, 0) },
        ],
        { duration: ROLL_MS - 60 + i * 60, fill: "both" },
      );
    });
    return () => [fade, ...falls].forEach((animation) => animation.cancel());
  }, []);

  useEffect(() => {
    if (!rolling) return;
    // Never the same face twice in a row, so that it keeps moving.
    const next = (face: number) => 1 + ((face + Math.floor(Math.random() * 5)) % 6);
    const timer = setInterval(() => setFaces(([a, b]) => [next(a), next(b)]), FACE_MS);
    return () => clearInterval(timer);
  }, [rolling]);

  return (
    <div
      ref={boxRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 z-5 grid place-content-center justify-items-center gap-3 overflow-hidden"
    >
      <div ref={diceRef} className="flex gap-4">
        {(rolling ? faces : roll.dice).map((value, i) => (
          <span key={i} className="block drop-shadow-[0_7px_6px_rgb(20_12_5/0.45)]">
            <Die value={value} className="size-20 lg:size-24" />
          </span>
        ))}
      </div>
      <p
        className={`flex min-h-12 items-center gap-3 rounded-full border-2 border-primary bg-card px-5 text-lg font-extrabold shadow-lg ${rolling ? "invisible" : "animate-deal"}`}
      >
        <span className="text-3xl tabular-nums">{sum}</span>
        {sum === 7 ? t.island.boarsCome : total(own) > 0 ? <GoodsList goods={own} className="gap-x-2.5" /> : t.island.noHarvest}
      </p>
    </div>
  );
}
