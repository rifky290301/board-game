"use client";

import type { SeatView } from "@kj/game";
import {
  bestUse,
  boosterOf,
  covers,
  DISH_CARDS,
  dishesPerDay,
  dishPoints,
  hasPerk,
  MARKET_INFO,
  marketOf,
  REOPEN_PRICE,
  type DishCard,
  type GameView,
  type Ingredient,
} from "@kj/game/restaurant";
import { SquareCheckIcon, SquareIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { gameClient } from "@/lib/game-client";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { IngredientPicker, pickable, TargetPicker } from "./choices";
import { KIND_COLORS } from "./palette";
import { DishPicture, Needs } from "./recipe-card";
import type { Order } from "./table";
import { Tag } from "./tag";
import { KindMark, Tile } from "./tile";

/** Your dishes, each with a button to cook it. */
export function CookPanel({
  view,
  orders,
  onCook,
}: {
  view: GameView;
  orders: Order[];
  onCook: (order: Order) => void;
}) {
  const { t } = useI18n();
  const r = t.restaurant;
  const me = view.players[view.you.index]!;
  const { cooked, closedBy, cardPlayed } = me.today;
  const full = cooked.length >= dishesPerDay(me);
  const vegan = view.you.cards.includes("vegan") && !cardPlayed;
  return (
    <section className="grid grid-cols-2 gap-2" aria-label={r.phases.cook}>
      {orders.map((order) => {
        const { kind, recipe, ready, missing } = order;
        const possible = bestUse(me, recipe, vegan).missing.length === 0;
        const done = cooked.includes(kind);
        return (
          <article key={recipe.id} className="flex min-w-0 flex-col gap-1.5 rounded-xl bg-card p-2">
            <DishPicture recipe={recipe} faded={!possible && !done} className="h-18 p-1 tall:h-22">
              <KindMark kind={kind} className="absolute top-1 left-1" />
              <Tag color={KIND_COLORS[kind]} className="absolute top-1 right-1">
                {r.points(recipe.points)}
              </Tag>
            </DishPicture>
            <h3 className="text-sm leading-tight font-extrabold">{recipe.name}</h3>
            <Needs recipe={recipe} ready={ready} />
            <div className="mt-auto flex flex-col gap-1.5">
              <p className="text-[13px] text-muted-foreground">
                {done
                  ? r.cook.done
                  : full
                    ? r.cook.limit
                    : missing.length === 0
                      ? r.cook.ready
                      : r.cook.missing(r.list(missing.map((item) => r.ingredients[item])))}
              </p>
              {!done && !full && (
                <Button
                  className="h-11 font-bold"
                  disabled={!possible || closedBy !== null}
                  onClick={() => onCook(order)}
                >
                  {r.cook.cook}
                </Button>
              )}
            </div>
          </article>
        );
      })}
    </section>
  );
}

/** Shown to a chef whose restaurant somebody closed for the day. */
export function ClosedNotice({ view, seats }: { view: GameView; seats: SeatView[] }) {
  const { t } = useI18n();
  const r = t.restaurant;
  const { today, money } = view.players[view.you.index]!;
  if (today.closedBy === null) return null;
  return (
    <section className="flex flex-wrap items-center gap-3 rounded-xl border-2 border-destructive bg-card p-3">
      <p className="min-w-48 flex-1 font-semibold">{r.shop.closed(seats[today.closedBy]!.name)}</p>
      {(view.phase === "shop" || view.phase === "cook") && (
        <Button
          className="h-10 px-4 font-bold"
          disabled={money < REOPEN_PRICE}
          onClick={() => gameClient.act({ type: "reopen" })}
        >
          {r.shop.reopen}, {r.money(REOPEN_PRICE)}
        </Button>
      )}
    </section>
  );
}

/** What is left of a list after taking these out. */
function without(list: readonly Ingredient[], used: readonly Ingredient[]): Ingredient[] {
  const rest = [...list];
  for (const item of used) {
    const position = rest.indexOf(item);
    if (position >= 0) rest.splice(position, 1);
  }
  return rest;
}

/** Fills in the best way to cook a dish, which the player can still change. */
export function CookDialog({
  view,
  seats,
  order: { kind, recipe },
  onClose,
}: {
  view: GameView;
  seats: SeatView[];
  order: Order;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const r = t.restaurant;
  const c = r.cook;
  const { index } = view.you;
  const me = view.players[index]!;
  const playable = me.today.cardPlayed ? [] : DISH_CARDS.filter((card) => view.you.cards.includes(card));
  const plan = (card: DishCard | null) => bestUse(me, recipe, card === "vegan").use;

  const [card, setCard] = useState<DishCard | null>(() =>
    plan(null).every(Boolean) ? null : playable.includes("vegan") ? "vegan" : null,
  );
  const [use, setUse] = useState(() => plan(card));
  const [boost, setBoost] = useState(true);
  const [open, setOpen] = useState<number | null>(null);
  const [kept, setKept] = useState<Ingredient | null>(null);
  const [victim, setVictim] = useState<number | null>(null);
  const [spoiled, setSpoiled] = useState<Ingredient | null>(null);

  const used = use.flatMap((cards) => cards ?? []);
  const booster = boosterOf(recipe);
  const canBoost = without(me.pantry, used).includes(booster);
  const boosted = boost && canBoost;
  const complete = use.every(Boolean);

  /** What can take the place of one ingredient, next to what the others use. */
  const alternatives = (slot: number): Ingredient[][] => {
    const need = recipe.ingredients[slot]!;
    const others = use.flatMap((cards, i) => (i === slot ? [] : (cards ?? [])));
    const rest = without(me.pantry, boosted ? [...others, booster] : others);
    const kinds = [...new Set(rest)];
    const single = kinds.filter((item) => covers(me.chef, need, [item], card === "vegan")).map((item) => [item]);
    const pairs = kinds.flatMap((a, i) =>
      kinds
        .slice(i)
        .filter((b) => a !== b || rest.filter((item) => item === a).length > 1)
        .map((b) => [a, b])
        .filter((pair) => covers(me.chef, need, pair, false)),
    );
    return [...single, ...pairs];
  };

  const canKeep = hasPerk(me, "keepIngredient");
  const keepable = [...new Set(used.filter((item) => marketOf(item) !== "mystery"))].sort(
    (a, b) => MARKET_INFO[marketOf(b)].price - MARKET_INFO[marketOf(a)].price,
  );
  const keep = !canKeep ? null : kept && keepable.includes(kept) ? kept : (keepable[0] ?? null);

  const spoils = me.chef === "vegetablesForMeat" && use.some((cards) => cards?.length === 2);
  const meatOf = (player: number) => [
    ...new Set(view.players[player]!.pantry.filter((item) => marketOf(item) === "meat")),
  ];
  const victims = view.players.flatMap((_, i) => (i !== index && meatOf(i).length > 0 ? [i] : []));
  const spoil = spoils && victim !== null && spoiled ? { target: victim, ingredient: spoiled } : null;

  const points = dishPoints(me, kind, { boost: boosted, card });
  const tempeh = use.filter((cards, i) => cards?.[0] === "tempeh" && recipe.ingredients[i] !== "tempeh").length;
  const garbage = Math.max(0, recipe.garbage - tempeh - (hasPerk(me, "lessGarbage") ? 1 : 0));
  const parts = [
    [c.recipe, recipe.points],
    [c.garbage(me.garbage), -Math.min(me.garbage, recipe.points)],
    [c.own, recipe.cuisine === me.cuisine ? 1 : 0],
    [c.perk, hasPerk(me, kind === "basic" ? "basicPoint" : "gourmetPoint") ? 1 : 0],
    [r.capital(r.ingredients[booster]), boosted ? 1 : 0],
    [c.review, card === "review" ? 1 : 0],
  ] as const;

  return (
    <Dialog open onOpenChange={(next) => !next && onClose()}>
      <DialogContent closeLabel={t.close} className="flex max-h-[calc(100dvh-1rem)] flex-col sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="pr-8 text-lg font-extrabold">{c.title(recipe.name)}</DialogTitle>
          <DialogDescription>{c.use}</DialogDescription>
          <DishPicture recipe={recipe} className="h-28 p-1.5 [@media(max-height:42rem)]:hidden" />
        </DialogHeader>
        <div className="-m-1 flex min-h-0 flex-col gap-4 overflow-y-auto p-1">
          <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6">
            {recipe.ingredients.map((need, i) => {
              const cards = use[i];
              const swapped = cards && (cards.length > 1 || cards[0] !== need);
              return (
                <li key={need} className="flex">
                  <button
                    type="button"
                    aria-pressed={open === i}
                    aria-label={c.instead(r.ingredients[need])}
                    onClick={() => setOpen(open === i ? null : i)}
                    className={cn(pickable, "flex w-full flex-col gap-0.5")}
                  >
                    {cards ? (
                      <span className="flex w-full">
                        {cards.map((item, n) => (
                          <Tile key={n} item={item} />
                        ))}
                      </span>
                    ) : (
                      <Tile item={need} faded />
                    )}
                    {swapped && (
                      <span className="w-full text-center text-[10px] leading-tight text-muted-foreground line-through">
                        {r.ingredients[need]}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
          {open !== null && (
            <section className="rounded-lg bg-muted p-2.5">
              <h3 className="text-sm font-bold">{c.instead(r.ingredients[recipe.ingredients[open]!])}</h3>
              {alternatives(open).length <= 1 ? (
                <p className="text-[13px] text-muted-foreground">{c.noInstead}</p>
              ) : (
                <div className="mt-2 flex flex-wrap gap-2">
                  {alternatives(open).map((cards) => (
                    <button
                      key={cards.join()}
                      type="button"
                      aria-pressed={cards.join() === use[open]?.join()}
                      onClick={() => {
                        setUse(use.map((old, i) => (i === open ? cards : old)));
                        setOpen(null);
                      }}
                      className={cn(pickable, "flex w-16 ring-offset-muted", cards.length > 1 && "w-30")}
                    >
                      {cards.map((item, n) => (
                        <Tile key={n} item={item} />
                      ))}
                    </button>
                  ))}
                </div>
              )}
            </section>
          )}
          {canBoost && (
            <Toggle pressed={boost} onToggle={() => setBoost(!boost)} note={c.plusOne}>
              {c.boost(r.ingredients[booster])}
            </Toggle>
          )}
          {playable.map((option) => (
            <Toggle
              key={option}
              pressed={card === option}
              onToggle={() => {
                const next = card === option ? null : option;
                setCard(next);
                if (next === "vegan" || card === "vegan") setUse(plan(next));
              }}
              note={option === "review" ? c.plusOne : undefined}
            >
              {c.card}: {r.cards[option][0]}
            </Toggle>
          ))}
          {canKeep && keepable.length > 0 && (
            <section>
              <h3 className="mb-2 text-sm font-extrabold">{c.keep}</h3>
              <IngredientPicker
                label={c.keep}
                items={keepable}
                chosen={keep ? [keepable.indexOf(keep)] : []}
                onToggle={(i) => setKept(keepable[i]!)}
              />
            </section>
          )}
          {spoils && victims.length > 0 && (
            <section className="flex flex-col gap-2">
              <h3 className="text-sm font-extrabold">{c.spoil}</h3>
              <TargetPicker
                label={c.spoil}
                view={view}
                seats={seats}
                options={victims}
                chosen={victim === null ? [] : [victim]}
                onToggle={(player) => {
                  const next = player === victim ? null : player;
                  setVictim(next);
                  setSpoiled(next === null ? null : meatOf(next)[0]!);
                }}
              />
              {victim !== null && (
                <IngredientPicker
                  label={r.card.ingredient}
                  items={meatOf(victim)}
                  chosen={spoiled ? [meatOf(victim).indexOf(spoiled)] : []}
                  onToggle={(i) => setSpoiled(meatOf(victim)[i]!)}
                />
              )}
            </section>
          )}
          <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-0.5 border-t pt-3" aria-label={c.value}>
            {parts.map(([name, value]) =>
              value === 0 && name !== c.recipe ? null : (
                <div key={name} className="contents">
                  <dt className="text-muted-foreground">{name}</dt>
                  <dd className="text-right font-bold tabular-nums">{value > 0 ? `+${value}` : value}</dd>
                </div>
              ),
            )}
            <dt className="col-span-2 mt-1 text-[13px] text-muted-foreground">{c.leaves(garbage)}</dt>
          </dl>
        </div>
        <Button
          className="h-12 shrink-0 text-base font-bold"
          disabled={!complete}
          onClick={() => {
            gameClient.act({
              type: "cook",
              dish: { kind, use: use.map((cards) => cards!), boost: boosted, card, keep, spoil },
            });
            onClose();
          }}
        >
          {c.cookFor(points)}
        </Button>
      </DialogContent>
    </Dialog>
  );
}

function Toggle({
  pressed,
  onToggle,
  note,
  children,
}: {
  pressed: boolean;
  onToggle: () => void;
  note?: string;
  children: ReactNode;
}) {
  const Box = pressed ? SquareCheckIcon : SquareIcon;
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onToggle}
      className="flex min-h-11 shrink-0 items-center gap-2 rounded-lg border bg-card px-3 text-left font-bold outline-none focus-visible:ring-3 focus-visible:ring-ring"
    >
      <Box className="size-5" aria-hidden />
      <span className="flex-1">{children}</span>
      {note && <span className="text-[13px] text-muted-foreground">{note}</span>}
    </button>
  );
}
