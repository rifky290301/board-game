"use client";

import { MOTIFS } from "@kj/game/batik";
import { useI18n } from "@/lib/i18n";
import { PatchArt } from "./art/motifs";
import { Cover } from "./cover";

/** The motifs of the cloth, and where in Indonesia they come from. */
export function Showcase() {
  const { t } = useI18n();
  const b = t.batik;
  return (
    <div className="flex h-full overflow-y-auto bg-[#eeddc2] p-4 lg:p-6 dark:bg-[#241a19]">
      <div className="m-auto flex w-full max-w-3xl flex-col gap-4 lg:gap-6">
        <Cover className="aspect-video w-full rounded-2xl" />
        <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-5 lg:gap-3">
          {MOTIFS.map((motif) => (
            <li
              key={motif}
              className="flex items-center gap-2.5 overflow-hidden rounded-xl bg-card p-2 leading-tight sm:flex-col sm:items-stretch"
            >
              <PatchArt motif={motif} className="w-14 shrink-0 rounded-lg sm:w-full" />
              <div className="min-w-0 sm:px-0.5 sm:pb-1">
                <p className="text-sm font-extrabold">{b.motifNames[motif]}</p>
                <p className="text-[13px] text-muted-foreground">{b.origins[motif]}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
