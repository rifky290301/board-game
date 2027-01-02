"use client";

import type { RoomView } from "@kj/game";
import type { GameView, RoundOutcome } from "@kj/game/jengges";
import { CheckIcon } from "lucide-react";
import { PlayerBadge } from "@/components/player-badge";
import { Button } from "@/components/ui/button";
import { gameClient } from "@/lib/game-client";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { plain, signed } from "./moves";
import { CardFace, MiniCards, MiniCombos } from "./playing-card";

/** Takes the place of the table after a round: everyone's cards, and what they bring. */
export function RoundSummary({ room, game, outcome }: { room: RoomView<"jengges">; game: GameView; outcome: RoundOutcome }) {
  const { t } = useI18n();
  const s = t.jengges.summary;
  const { closer, card, scores } = outcome;
  const nameOf = (player: number) => room.seats[player]!.name;
  const scoring = game.phase === "scoring";
  const points = scores.map((score) => score.points);
  const order = scores.map((_, player) => player).sort((a, b) => points[b]! - points[a]!);
  const waiting = game.ready.flatMap((ready, player) => (ready ? [] : [nameOf(player)]));
  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col gap-3 rounded-2xl bg-card p-3 text-card-foreground shadow-md sm:p-5">
      <header className="flex items-center gap-3">
        {card !== null && <CardFace card={card} className="shrink-0 animate-deal ring-4 ring-aura [--face:4.2rem] sm:[--face:4.8rem]" />}
        <div className="min-w-0">
          <h2 className="text-xl leading-tight font-extrabold">
            {closer === null ? s.empty : closer === game.you.index ? s.closedYou : s.closed(nameOf(closer))}
          </h2>
          {closer !== null && card !== null && (
            <p className="font-bold">
              {s.closingCard(t.jengges.cardName(card))}{" "}
              <span className="whitespace-nowrap">({signed(scores[closer]!.bonus)})</span>
            </p>
          )}
          {scoring && (
            <p className="text-sm text-muted-foreground">{s.shuffles(nameOf(points.indexOf(Math.min(...points))))}</p>
          )}
        </div>
      </header>

      <ul className="flex flex-col divide-y">
        {order.map((player) => {
          const { combos, left, plus, minus, bonus, points } = scores[player]!;
          const seat = room.seats[player]!;
          return (
            <li key={seat.id} className="flex flex-col gap-1.5 py-2.5">
              <div className="flex items-center gap-2">
                <PlayerBadge {...seat} className="size-6 text-xs" />
                <span className="min-w-0 flex-1 truncate font-bold">{seat.name}</span>
                {scoring && game.ready[player] && (
                  <CheckIcon role="img" aria-label={s.ready} className="size-4.5 text-done dark:text-[#7fd49a]" />
                )}
                <span className={cn("text-xl leading-none font-extrabold tabular-nums", points < 0 && "text-destructive")}>
                  {signed(points)}
                </span>
                <span className="w-14 text-right text-sm font-semibold text-muted-foreground tabular-nums">
                  = {plain(game.players[player]!.total)}
                </span>
              </div>
              <dl className="flex flex-wrap gap-x-5 gap-y-1.5 pl-8 text-[13px] [--mini:1.35rem] sm:[--mini:1.6rem]">
                <Part label={s.combos} points={plus}>
                  {combos.length > 0 ? <MiniCombos combos={combos} /> : s.none}
                </Part>
                {left.length > 0 && (
                  <Part label={s.left} points={-minus}>
                    <MiniCards cards={left} className="opacity-75" />
                  </Part>
                )}
                {bonus > 0 && card !== null && (
                  <Part label={s.bonus} points={bonus}>
                    <MiniCards cards={[card]} />
                  </Part>
                )}
              </dl>
            </li>
          );
        })}
      </ul>

      {scoring &&
        (game.ready[game.you.index] ? (
          <p className="min-h-12 content-center text-center text-muted-foreground">{s.waiting(waiting.join(", "))}</p>
        ) : (
          <Button className="h-12 text-base font-bold" onClick={() => gameClient.act({ type: "ready" })}>
            {s.next}
          </Button>
        ))}
    </section>
  );
}

function Part({ label, points, children }: { label: string; points: number; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="font-semibold text-muted-foreground">
        {label} <span className="font-bold tabular-nums">{points === 0 ? 0 : signed(points)}</span>
      </dt>
      <dd>{children}</dd>
    </div>
  );
}
