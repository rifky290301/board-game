"use client";

import type { PlayerView } from "@kj/game/restaurant";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useI18n } from "@/lib/i18n";
import { ChefCard, RestaurantCard } from "./my-place";

/** Introduces the restaurant and the chef that you were dealt. */
export function IntroDialog({ player, onClose }: { player: PlayerView; onClose: () => void }) {
  const { t } = useI18n();
  const { intro, bonus } = t.restaurant;
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent closeLabel={t.close} className="flex max-h-[calc(100dvh-1rem)] flex-col sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="pr-8 text-xl font-extrabold">{intro.title}</DialogTitle>
          <DialogDescription className="text-foreground">{intro.body}</DialogDescription>
        </DialogHeader>
        <div className="-m-1 flex min-h-0 flex-col gap-4 overflow-y-auto p-1">
          <RestaurantCard player={player} tall />
          <section className="border-t pt-4">
            <h3 className="sr-only">{intro.chef}</h3>
            <ChefCard chef={player.chef} />
          </section>
        </div>
        <Button className="h-12 shrink-0 text-base font-bold" onClick={onClose} title={bonus.title}>
          {intro.start}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
