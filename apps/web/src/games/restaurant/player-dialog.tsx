"use client";

import type { RoomView } from "@kj/game";
import { incomeOf, type GameView } from "@kj/game/restaurant";
import { HandshakeIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useI18n } from "@/lib/i18n";
import { tradersOf } from "./barter";
import { CookedDishes } from "./cooked-dishes";
import { ChefCard, RestaurantCard } from "./my-place";
import { PlayerFace } from "./player-face";
import { RecipeCard } from "./recipe-card";
import { grouped, ordersOf, usedFor } from "./table";
import { Tile } from "./tile";

/** Everything that is public about a player, to see what you could trade or spoil. */
export function PlayerDialog({
  room,
  view,
  player: index,
  onBarter,
  onClose,
}: {
  room: RoomView<"restaurant">;
  view: GameView;
  player: number;
  /** null when this is not the moment for it. */
  onBarter: ((player: number) => void) | null;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const r = t.restaurant;
  const seat = room.seats[index]!;
  const player = view.players[index]!;
  const orders = ordersOf(player);
  const canBarter = onBarter && tradersOf(view, room.seats).includes(index);
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent closeLabel={t.close} className="flex max-h-[calc(100dvh-1rem)] flex-col sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2.5 pr-8 text-lg font-extrabold">
            <PlayerFace seat={seat} chef={player.chef} className="size-9" />
            {seat.name}
          </DialogTitle>
          <DialogDescription>
            {r.points(player.points)}, {r.money(player.money)} ({r.screen.income(r.money(incomeOf(player)))}),{" "}
            {r.garbage(player.garbage)}
            {player.freshGarbage > 0 && ` (${r.screen.nextGarbage(player.freshGarbage)})`}
          </DialogDescription>
        </DialogHeader>
        <div className="-m-1 grid min-h-0 gap-4 overflow-y-auto p-1 sm:grid-cols-2">
          <section className="sm:col-span-2">
            <h3 className="mb-2 text-sm font-extrabold">{r.player.cooked}</h3>
            <CookedDishes dishes={player.cooked} />
          </section>
          <div className="flex flex-col gap-4">
            {player.chef ? (
              <ChefCard chef={player.chef} />
            ) : (
              <p className="text-[13px] text-muted-foreground">{r.intro.none}</p>
            )}
            <RestaurantCard player={player} />
          </div>
          <div className="flex flex-col gap-4">
            <section>
              <h3 className="mb-2 text-sm font-extrabold">{r.player.recipes}</h3>
              <div className="flex flex-col gap-2">
                {orders.map(({ recipe, ready }) => (
                  <RecipeCard key={recipe.id} recipe={recipe} ready={ready} home={player.cuisine} />
                ))}
              </div>
            </section>
            <section>
              <h3 className="mb-2 text-sm font-extrabold">{r.player.pantry}</h3>
              {player.pantry.length === 0 ? (
                <p className="text-muted-foreground">{r.player.none}</p>
              ) : (
                <ul className="grid grid-cols-[repeat(auto-fill,minmax(3.75rem,1fr))] gap-2">
                  {grouped(player.pantry).map(({ item, count }) => (
                    <li key={item} className="flex">
                      <Tile item={item} count={count} marks={usedFor(orders, item)} />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
        {canBarter && (
          <Button className="h-11 shrink-0 font-bold" onClick={() => onBarter(index)}>
            <HandshakeIcon />
            {r.player.barter}
          </Button>
        )}
      </DialogContent>
    </Dialog>
  );
}
