"use client";

import { motifAt, rackSize, SCRAP_COSTS, SIZE, type Motif, type PlayerState, type Rack } from "@kj/game/batik";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { CantingArt } from "./art/canting";
import type { Outcome, SewEvent } from "./moves";
import { Patch, Place } from "./patch";

const LINES = Array.from({ length: SIZE }, (_, i) => i);

/** What the player can do with the patches they picked. */
export interface Placing {
  motif: Motif;
  outcomeOf: (rack: number | null) => Outcome | null;
  onPlace: (rack: number | null) => void;
}

/** The cloth of one player, with the racks that feed it on the right. */
export function PlayerBoard({
  player,
  sewn,
  placing = null,
  className,
}: {
  player: PlayerState;
  /** What was sewn at the end of the last round, to point it out. */
  sewn?: SewEvent;
  placing?: Placing | null;
  /** Sets the size with `--patch`. */
  className?: string;
}) {
  return (
    <div className={cn("flex w-fit flex-col gap-[calc(var(--patch)*0.18)]", className)}>
      <div className="flex gap-[calc(var(--patch)*0.28)]">
        <Cloth cloth={player.cloth} sewn={sewn} />
        <ol className="flex flex-col gap-[3px] py-[calc(var(--patch)*0.1)]">
          {LINES.map((rack) => (
            <li key={rack}>
              <BambooRack number={rack} rack={player.racks[rack]!} placing={placing} />
            </li>
          ))}
        </ol>
      </div>
      <Scraps player={player} placing={placing} />
    </div>
  );
}

export function Cloth({ cloth, sewn }: { cloth: PlayerState["cloth"]; sewn?: SewEvent }) {
  const { t } = useI18n();
  return (
    <div
      role="img"
      aria-label={t.batik.screen.cloth(cloth.flat().filter(Boolean).length)}
      className="grid h-fit grid-cols-[repeat(5,var(--patch))] gap-[3px] rounded-[calc(var(--patch)*0.16)] bg-[#f4e6cb] p-[calc(var(--patch)*0.1)] shadow-sm ring-1 ring-[#c9a26e] dark:bg-[#3b2f2a] dark:ring-[#6f5136]"
    >
      {LINES.flatMap((row) =>
        LINES.map((column) => {
          const motif = cloth[row]![column];
          const fresh = sewn?.sewn.find((each) => each.row === row && each.column === column);
          if (!motif) return <Place key={`${row} ${column}`} motif={motifAt(row, column)} />;
          return (
            <span key={`${row} ${column}`} className="relative">
              <Patch motif={motif} className={cn(fresh && "motion-safe:animate-deal")} />
              {fresh && (
                <span className="absolute inset-0 grid place-items-center rounded-[14%] ring-2 ring-aura">
                  <span className="rounded-full bg-primary px-[0.35em] text-[max(0.625rem,calc(var(--patch)*0.36))] leading-[1.45] font-extrabold text-primary-foreground tabular-nums">
                    +{fresh.points}
                  </span>
                </span>
              )}
            </span>
          );
        }),
      )}
    </div>
  );
}

/** A bamboo pole. The patch next to the cloth is the one that will be sewn on. */
function BambooRack({ number, rack, placing }: { number: number; rack: Rack; placing: Placing | null }) {
  const { t } = useI18n();
  const size = rackSize(number);
  const outcome = placing?.outcomeOf(number) ?? null;
  const places = Array.from({ length: size }, (_, i) => {
    if (i < rack.count) return <Patch key={i} motif={rack.motif!} className="relative motion-safe:animate-deal" />;
    const coming = outcome !== null && i < rack.count + outcome.hung;
    return coming ? (
      <Patch key={i} motif={placing!.motif} className="relative opacity-60" />
    ) : (
      <Place key={i} className="relative" />
    );
  });
  const look = "relative flex w-fit gap-[3px] rounded-[calc(var(--patch)*0.16)]";
  const pole = (
    <span
      className="absolute top-[18%] -right-1 -left-1 h-[max(3px,calc(var(--patch)*0.12))] rounded-full bg-[#c2a04e] dark:bg-[#8d7436]"
      aria-hidden
    />
  );
  const label = t.batik.screen.rack(number + 1, rack.count, rack.motif && t.batik.motifs[rack.motif]);
  if (!placing || !outcome) {
    return (
      <div role="img" aria-label={label} className={cn(look, placing && "opacity-40")}>
        {pole}
        {places}
      </div>
    );
  }
  return (
    <button
      type="button"
      aria-label={`${label}. ${t.batik.screen.hang(outcome.hung, outcome.scrapped)}`}
      onClick={() => placing.onPlace(number)}
      className={cn(look, "ring-2 ring-aura outline-none hover:bg-aura/35 focus-visible:ring-4")}
    >
      {pole}
      {places}
      {outcome.scrapped > 0 && (
        <span className="absolute top-1/2 left-full ml-1.5 -translate-y-1/2 rounded-md bg-destructive px-1.5 text-xs leading-5 font-extrabold whitespace-nowrap text-white tabular-nums dark:bg-[#cf3640]">
          −{outcome.cost}
        </span>
      )}
    </button>
  );
}

/** The basket for patches without a place, with what each one costs. */
function Scraps({ player, placing }: { player: PlayerState; placing: Placing | null }) {
  const { t } = useI18n();
  const s = t.batik.screen;
  const outcome = placing?.outcomeOf(null) ?? null;
  const content = SCRAP_COSTS.map((cost, i) => {
    const scrap = player.scraps[i];
    return (
      <span key={i} className="flex flex-col items-center [--patch:var(--scrap)]">
        {scrap === "canting" ? (
          <CantingArt className="size-(--patch) motion-safe:animate-deal" />
        ) : scrap ? (
          <Patch motif={scrap} className="motion-safe:animate-deal" />
        ) : (
          <Place />
        )}
        <span
          className={cn(
            "text-[max(0.625rem,calc(var(--patch)*0.42))] leading-[1.35] font-bold tabular-nums",
            scrap ? "text-destructive" : "text-muted-foreground",
          )}
        >
          −{cost}
        </span>
      </span>
    );
  });
  const look = "flex w-fit items-center gap-[3px] rounded-lg [--scrap:calc(var(--patch)*0.72)]";
  const label = s.scraps(player.scraps.length);
  if (!placing || !outcome) {
    return (
      <div role="img" aria-label={label} className={look}>
        {content}
      </div>
    );
  }
  return (
    <button
      type="button"
      aria-label={`${label}. ${s.scrapAll(outcome.scrapped)}`}
      onClick={() => placing.onPlace(null)}
      className={cn(look, "ring-2 ring-destructive/60 outline-none hover:bg-destructive/15 focus-visible:ring-4")}
    >
      {content}
      <span className="px-1.5 text-left text-xs leading-tight font-bold text-destructive">{s.toScraps}</span>
    </button>
  );
}
