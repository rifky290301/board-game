"use client";

import type { RoomView } from "@kj/game";
import { incomeOf, type GameView } from "@kj/game/restaurant";
import { HandshakeIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { playerColor } from "@/lib/palette";
import { ChefFigure } from "./art/chef-figures";
import { tradersOf } from "./barter";
import { CookedDishes } from "./cooked-dishes";
import { ChefCard, RestaurantCard } from "./my-place";
import { RecipeCard } from "./recipe-card";
import { CUT_OUT, RegionDialog, Sheet } from "./region-dialog";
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
    <RegionDialog
      cuisine={player.cuisine}
      open
      onOpenChange={(open) => !open && onClose()}
      closeLabel={t.close}
      house="right-2 sm:right-20"
      className="sm:flex-row sm:flex-wrap sm:items-baseline sm:justify-between sm:gap-x-6"
      figures={
        player.chef && (
          <ChefFigure chef={player.chef} className="ml-1 h-full w-auto sm:ml-8" style={CUT_OUT} />
        )
      }
      title={
        <span className="flex items-center gap-2.5">
          <span
            className="size-4 shrink-0 rounded-full border-2 border-[#fff6e0]"
            style={{ background: playerColor(seat.color) }}
            aria-hidden
          />
          {seat.name}
        </span>
      }
      description={
        <>
          {r.points(player.points)}, {r.money(player.money)} ({r.screen.income(r.money(incomeOf(player)))}),{" "}
          {r.garbage(player.garbage)}
          {player.freshGarbage > 0 && ` (${r.screen.nextGarbage(player.freshGarbage)})`}
        </>
      }
      footer={
        canBarter && (
          <Button className="h-11 font-bold" onClick={() => onBarter(index)}>
            <HandshakeIcon />
            {r.player.barter}
          </Button>
        )
      }
    >
      <Sheet title={r.player.cooked}>
        <CookedDishes dishes={player.cooked} />
      </Sheet>
      <div className="grid items-start gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-3">
          <Sheet>
            {player.chef ? (
              <ChefCard chef={player.chef} portrait={false} />
            ) : (
              <p className="text-[13px] text-muted-foreground">{r.intro.none}</p>
            )}
          </Sheet>
          <Sheet>
            <RestaurantCard player={player} house={false} />
          </Sheet>
        </div>
        <div className="flex flex-col gap-3">
          <Sheet title={r.player.recipes}>
            <div className="flex flex-col gap-2">
              {orders.map(({ recipe, ready }) => (
                <RecipeCard key={recipe.id} recipe={recipe} ready={ready} home={player.cuisine} />
              ))}
            </div>
          </Sheet>
          <Sheet title={r.player.pantry}>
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
          </Sheet>
        </div>
      </div>
    </RegionDialog>
  );
}
