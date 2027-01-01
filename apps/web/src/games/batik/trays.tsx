"use client";

import { MOTIFS, type GameView, type Motif, type Source } from "@kj/game/batik";
import { useState, type CSSProperties } from "react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { CantingArt } from "./art/canting";
import type { Pick } from "./moves";
import { Patch } from "./patch";

interface Props {
  game: GameView;
  pick: Pick | null;
  /** null when it is not your turn. */
  onPick: ((from: Source, motif: Motif) => void) | null;
}

const sorted = (patches: readonly Motif[]) => MOTIFS.flatMap((motif) => patches.filter((patch) => patch === motif));

const PICKABLE =
  "rounded-[14%] outline-none transition-transform enabled:hover:-translate-y-0.5 focus-visible:ring-3 focus-visible:ring-ring motion-reduce:transition-none";
const PICKED = "-translate-y-0.5 ring-3 ring-aura";

/**
 * The wooden trays from which everyone takes their patches, in two even rows when they do not
 * fit in one. A tray is two patches and 14px wide on phones, with 6px between trays, and the
 * patches are as large as that leaves room for. On wider screens it is 24px and 12px.
 */
export function Trays({ game, pick, onPick }: Props) {
  const count = game.trays.length;
  const half = Math.ceil(count / 2);
  return (
    <ul
      style={{ "--columns": half, "--wide": count === 5 ? count : half } as CSSProperties}
      className={cn(
        "mx-auto flex max-w-[calc(var(--columns)*(var(--patch)*2+20px)-5px)] flex-wrap justify-center gap-1.5 [--patch:min(2.3rem,calc((100vw-16px)/var(--columns)/2-10.5px))]",
        "sm:max-w-[calc(var(--wide)*(var(--patch)*2+36px)-11px)] sm:gap-3 sm:[--patch:2.25rem] lg:[--patch:2.4rem] tall:lg:[--patch:2.75rem]",
        count === 7 && "xl:max-w-none",
      )}
    >
      {game.trays.map((patches, tray) => (
        // A new round brings new trays, which are then dealt again.
        <li key={`${game.round} ${tray}`}>
          <Tray tray={tray} patches={patches} pick={pick} onPick={onPick} />
        </li>
      ))}
    </ul>
  );
}

function Tray({ tray, patches, pick, onPick }: { tray: number; patches: Motif[] } & Omit<Props, "game">) {
  const { t } = useI18n();
  const [pointed, setPointed] = useState<Motif | null>(null);
  const all = sorted(patches);
  const picked = pick?.from === tray ? pick.motif : null;
  return (
    <div
      className={cn(
        "relative grid grid-cols-[repeat(2,var(--patch))] grid-rows-[repeat(2,var(--patch))] gap-0.5 rounded-xl border-2 border-[#9a6234] bg-[#d9a468] p-1 shadow-[inset_0_2px_5px_#6b3d1a66] transition-opacity sm:gap-1 sm:p-2 dark:border-[#3a2415] dark:bg-[#6d4526]",
        all.length === 0 && "opacity-40 shadow-none",
      )}
      onPointerLeave={() => setPointed(null)}
    >
      {all.map((motif, i) => {
        const first = all.indexOf(motif) === i;
        const count = all.filter((each) => each === motif).length;
        const lit = (pointed === motif && onPick !== null) || picked === motif;
        return (
          <button
            key={i}
            type="button"
            disabled={!onPick}
            // All patches of a motif go together, so one of them is enough for a keyboard.
            tabIndex={first ? undefined : -1}
            aria-hidden={!first || undefined}
            aria-pressed={picked === motif}
            aria-label={t.batik.screen.fromTray(count, t.batik.motifs[motif], tray + 1)}
            onPointerEnter={() => setPointed(motif)}
            onClick={() => onPick?.(tray, motif)}
            className={cn(
              PICKABLE,
              "motion-safe:animate-deal",
              lit && PICKED,
              picked !== null && picked !== motif && "opacity-55",
            )}
            style={{ animationDelay: `${tray * 45}ms` }}
          >
            <Patch motif={motif} />
          </button>
        );
      })}
    </div>
  );
}

/** What nobody wanted from the trays, sorted by motif, with the canting next to it. */
export function Table({ game, pick, onPick }: Props) {
  const { t } = useI18n();
  const picked = pick?.from === "table" ? pick.motif : null;
  const motifs = MOTIFS.filter((motif) => game.table.includes(motif));
  return (
    <section
      aria-label={t.batik.screen.table}
      className="mx-auto flex min-h-[calc(var(--patch)+1.25rem)] w-full max-w-xl items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-[#9a6234]/45 bg-card/55 px-3 py-2 [--patch:2.1rem] sm:gap-5 lg:[--patch:2.4rem] tall:lg:[--patch:2.75rem] dark:border-white/20"
    >
      {game.canting && (
        <span title={t.batik.screen.cantingHint} className="flex shrink-0 items-center">
          <CantingArt className="size-(--patch)" />
          <span className="sr-only">{t.batik.screen.cantingHint}</span>
        </span>
      )}
      {motifs.length === 0 && (
        <span className="text-[13px] leading-tight text-muted-foreground">{t.batik.screen.tableEmpty}</span>
      )}
      {motifs.map((motif) => {
        const count = game.table.filter((patch) => patch === motif).length;
        return (
          <button
            key={motif}
            type="button"
            disabled={!onPick}
            aria-pressed={picked === motif}
            aria-label={t.batik.screen.fromTable(count, t.batik.motifs[motif])}
            onClick={() => onPick?.("table", motif)}
            className={cn(
              PICKABLE,
              "relative motion-safe:animate-deal",
              picked === motif && PICKED,
              picked !== null && picked !== motif && "opacity-55",
            )}
          >
            {/* The patches below the top one. */}
            {count > 2 && <Patch motif={motif} className="absolute translate-x-1.5 translate-y-1.5" />}
            {count > 1 && <Patch motif={motif} className="absolute translate-x-0.75 translate-y-0.75" />}
            <Patch motif={motif} className="relative" />
            <span className="absolute -top-2 -right-2.5 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-xs font-extrabold text-primary-foreground tabular-nums ring-2 ring-background">
              {count}
            </span>
          </button>
        );
      })}
    </section>
  );
}
