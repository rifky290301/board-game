"use client";

import { useI18n } from "@/lib/i18n";
import { Figure, type Person } from "./art/figures";
import { Cover } from "./cover";

export { Options } from "./options";

const PEOPLE: { person: Person; accent: string }[] = [
  { person: "watchman", accent: "#2f4b8f" },
  { person: "stallKeeper", accent: "#c3272f" },
  { person: "villageHead", accent: "#2f7d6b" },
  { person: "thief", accent: "#a8323a" },
];

/** The ronda post, and who you meet there on the cards. */
export function Showcase() {
  const { people } = useI18n().t.jengges;
  return (
    <div className="flex h-full overflow-y-auto bg-[#e6cf9f] p-4 lg:p-6 dark:bg-[#1d1a24]">
      <div className="m-auto flex w-full max-w-3xl flex-col gap-4 lg:gap-6">
        <Cover className="aspect-video w-full rounded-2xl" />
        <ul aria-label={people.title} className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:gap-3">
          {PEOPLE.map(({ person, accent }) => (
            <li key={person} className="flex items-center gap-2.5 rounded-xl bg-card p-2 leading-tight sm:flex-col sm:items-stretch">
              <svg viewBox="0 0 44 50" aria-hidden className="w-14 shrink-0 rounded-lg bg-[#fffdf6] sm:w-full">
                <Figure person={person} accent={accent} />
              </svg>
              <div className="min-w-0 sm:px-0.5 sm:pb-1">
                <p className="text-sm font-extrabold">{people[person].name}</p>
                <p className="text-[13px] text-muted-foreground">{people[person].card}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
