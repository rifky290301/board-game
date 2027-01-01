"use client";

import { cardOf, valueOf } from "@kj/game/jengges";
import { useI18n } from "@/lib/i18n";
import { Cover } from "./cover";
import { CardFace } from "./playing-card";

export { Options } from "./options";

const CARDS = [
  { name: "J", card: cardOf("spade", 11) },
  { name: "Q", card: cardOf("heart", 12) },
  { name: "K", card: cardOf("club", 13) },
  { name: "Joker", card: 52 },
];

/** The ronda post, and the most valuable cards apart from the ace. */
export function Showcase() {
  const { showcase } = useI18n().t.jengges;
  return (
    <div className="flex h-full overflow-y-auto bg-[#e6cf9f] p-4 lg:p-6 dark:bg-[#1d1a24]">
      <div className="m-auto flex w-full max-w-3xl flex-col gap-4 lg:gap-6">
        <Cover className="aspect-video w-full rounded-2xl" />
        <ul aria-label={showcase.title} className="grid grid-cols-4 gap-2.5 sm:gap-5">
          {CARDS.map(({ name, card }) => (
            <li key={name} className="flex flex-col items-center gap-1.5 text-center leading-tight">
              <CardFace card={card} className="w-full max-w-36" />
              <p className="text-sm font-extrabold">{name}</p>
              <p className="-mt-1 text-[13px]">{showcase.points(valueOf(card))}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
