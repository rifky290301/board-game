"use client";

import type { RoomView } from "@kj/game";
import {
  cardPrice,
  CHEFS,
  MARKETS,
  powerTargets,
  type ActionCard,
  type GameView,
  type PendingChoice,
  type Plan,
} from "@kj/game/restaurant";
import { LayersIcon } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { GameMenu } from "@/components/game/game-menu";
import { Panel } from "@/components/game/panel";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { gameClient } from "@/lib/game-client";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { CardLine } from "./action-card";
import { Activity } from "./activity";
import { ChefPortrait } from "./art/chefs";
import { Auctions } from "./auction-panel";
import { Barter, OfferDialog, type OfferDraft } from "./barter";
import { CardDialog } from "./card-dialog";
import { ChoiceDialog } from "./choice-dialog";
import { ClosedNotice, CookDialog, CookPanel } from "./cook";
import { IntroDialog } from "./intro-dialog";
import { ChefCard, RestaurantCard } from "./my-place";
import { Pantry } from "./pantry";
import { PlayerDialog } from "./player-dialog";
import { Players } from "./players";
import { PowerDialog, PowerPrompt } from "./power";
import { RecipeCard, RecipeStrip } from "./recipe-card";
import { Results } from "./results";
import { RulesDialog } from "./rules-dialog";
import { Stall, SupplierStall, type Planning } from "./stall";
import { StatusBar } from "./status-bar";
import { canUsePower, isAwaited, isAway, ordersOf, type Order } from "./table";
import { useGameSounds } from "./use-game-sounds";
import { useNotices } from "./use-notices";

type SheetName = "menu" | "recipes" | "place" | "cards";

export function GameScreen({
  room,
  game: view,
  onLeave,
}: {
  room: RoomView<"restaurant">;
  game: GameView;
  onLeave: () => void;
}) {
  const { t } = useI18n();
  const r = t.restaurant;
  const { seats } = room;
  const { index, choice } = view.you;
  const me = view.players[index]!;
  const orders = useMemo(() => ordersOf(me), [me]);

  /** Where you are about to go. It only counts for the phase in which you picked it. */
  const [draft, setDraft] = useState<{ turn: number; plan: Plan } | null>(null);
  const [sheet, setSheet] = useState<SheetName | null>(null);
  const [card, setCard] = useState<ActionCard | null>(null);
  const [power, setPower] = useState(false);
  const [looking, setLooking] = useState<number | null>(null);
  const [offer, setOffer] = useState<OfferDraft | null>(null);
  const [cooking, setCooking] = useState<Order | null>(null);
  const [welcomed, setWelcomed] = useState(false);
  /** The choice or the results that were put aside to look at the table. */
  const [minimized, setMinimized] = useState<number | "results" | null>(null);

  useGameSounds(view, seats[index]!.autoplay);
  useNotices(view, seats);

  const yours = isAwaited(view, index);
  const away = isAway(view, index);
  const choosing = (view.phase === "plan" && !view.you.plan && !me.today.roadblocked) || away;
  const plan = choosing ? (draft?.turn === view.turn ? draft.plan : null) : view.you.plan;
  const planning: Planning | null =
    view.phase === "plan" || away
      ? {
          plan,
          closed: away ? me.today.evictedFrom : null,
          onChange: choosing ? (next) => setDraft({ turn: view.turn, plan: next }) : null,
        }
      : null;
  const shopping = view.phase === "shop";
  const usesPower = canUsePower(view) && me.chef !== "evict" && me.chef !== "swap";
  const mustDecide = view.phase === "powers" && !away && powerTargets(view, index).length > 0 && !me.today.ready;

  useEffect(() => {
    if (!yours) return;
    const title = document.title;
    document.title = `${r.phases[view.phase]}! – ${t.games.restaurant.name}`;
    return () => void (document.title = title);
  }, [yours, view.phase, r, t]);

  // Every phase starts with what it asks for, wherever you were looking before.
  const table = useRef<HTMLDivElement>(null);
  useEffect(() => void table.current?.scrollTo({ top: 0 }), [view.phase]);

  const menu = (
    <GameMenu rules={<RulesDialog compact />} finished={view.results !== null} onLeave={onLeave} />
  );
  const recipeCards = (
    <div className="flex flex-col gap-2">
      {orders.map(({ recipe, ready }) => (
        <RecipeCard key={recipe.id} recipe={recipe} ready={ready} home={me.cuisine} />
      ))}
    </div>
  );
  const cardList =
    view.you.cards.length === 0 ? (
      <p className="text-[13px] text-muted-foreground">{r.screen.noCards}</p>
    ) : (
      <ul className="flex flex-col gap-1.5">
        {view.you.cards.toSorted().map((each, i) => (
          <li key={i} className="flex">
            <button
              type="button"
              onClick={() => {
                setSheet(null);
                setCard(each);
              }}
              className="w-full rounded-lg bg-card p-1.5 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring max-lg:border"
            >
              <CardLine card={each} />
            </button>
          </li>
        ))}
      </ul>
    );
  const myPlace = (
    <div className="flex flex-col gap-4">
      <ChefCard chef={me.chef}>
        <PowerButton
          view={view}
          enabled={usesPower}
          onUse={() => {
            setSheet(null);
            setPower(true);
          }}
        />
      </ChefCard>
      <RestaurantCard player={me} />
    </div>
  );
  const openOffer = (next: OfferDraft) => {
    setLooking(null);
    setOffer(next);
  };

  return (
    <main className="grid h-dvh grid-cols-[minmax(0,1fr)] grid-rows-[auto_auto_minmax(0,1fr)_auto] pb-[env(safe-area-inset-bottom)] lg:grid-cols-[15.5rem_minmax(0,1fr)_20rem] lg:grid-rows-[auto_minmax(0,1fr)_auto]">
      <div className="border-b lg:col-start-2">
        <StatusBar
          room={room}
          onReopenChoice={choice && minimized === choice.id ? () => setMinimized(null) : null}
          onShowResults={view.results && minimized === "results" ? () => setMinimized(null) : null}
          onOpenMenu={() => setSheet("menu")}
        />
      </div>

      <aside className="min-h-0 bg-background p-1.5 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:flex lg:flex-col lg:gap-4 lg:border-r lg:p-3">
        <div className="hidden lg:block">
          <p className="text-lg leading-tight font-extrabold tracking-tight">{t.games.restaurant.name}</p>
          <div className="-mx-2 mt-1">{menu}</div>
        </div>
        <Players room={room} view={view} onLook={setLooking} />
        <Panel title={t.game.activity} className="hidden min-h-0 flex-1 lg:flex">
          <div className="min-h-0 overflow-y-auto">
            <Activity view={view} seats={seats} />
          </div>
        </Panel>
      </aside>

      <div ref={table} className="min-h-0 overflow-y-auto p-2 lg:col-start-2 lg:row-start-2 lg:p-3">
        <div className="mx-auto flex max-w-6xl flex-col gap-2.5">
          <ClosedNotice view={view} seats={seats} />
          {view.day === 1 && view.phase === "plan" && choosing && (
            <p className="px-1 text-[13px] text-pretty text-muted-foreground">{r.plan.wantHint}</p>
          )}
          {mustDecide && <PowerPrompt view={view} seats={seats} />}
          {view.phase === "auction" && <Auctions view={view} seats={seats} />}
          {view.phase === "cook" && <CookPanel view={view} orders={orders} onCook={setCooking} />}
          <div className="grid gap-2.5 xl:grid-cols-2">
            {/* In a single column, the market where you are comes first and bartering right after it. */}
            {shopping && (
              <Barter
                view={view}
                seats={seats}
                orders={orders}
                onOffer={setOffer}
                className="order-2 xl:order-first xl:col-span-2"
              />
            )}
            {MARKETS.map((market) => (
              <Stall
                key={market}
                market={market}
                orders={orders}
                view={view}
                seats={seats}
                planning={planning}
                className={cn("xl:order-none", stallOrder(shopping, me.today.place === market))}
              />
            ))}
            <SupplierStall
              view={view}
              seats={seats}
              planning={planning}
              className={cn(
                "xl:order-none xl:col-span-2",
                stallOrder(shopping, me.today.place === "supplier"),
              )}
            />
          </div>
        </div>
      </div>

      <aside className="hidden min-h-0 flex-col gap-4 overflow-y-auto border-l bg-background p-3 lg:col-start-3 lg:row-span-3 lg:row-start-1 lg:flex">
        <Panel title={r.screen.recipes}>{recipeCards}</Panel>
        <Panel title={r.screen.cards}>{cardList}</Panel>
        <Panel title={r.screen.myPlace}>{myPlace}</Panel>
      </aside>

      <section className="flex flex-col gap-1.5 border-t bg-background p-1.5 lg:col-span-2 lg:col-start-1 lg:row-start-3 lg:flex-row lg:items-center lg:gap-4 lg:p-3">
        <div className="grid grid-cols-2 gap-1.5 lg:hidden">
          {orders.map(({ kind, recipe, ready }) => (
            <button
              key={kind}
              type="button"
              aria-label={`${r.screen.recipes}: ${recipe.name}`}
              onClick={() => setSheet("recipes")}
              className="min-w-0 rounded-lg bg-card p-1.5 outline-none focus-visible:ring-3 focus-visible:ring-ring"
            >
              <RecipeStrip recipe={recipe} ready={ready} />
            </button>
          ))}
        </div>
        <Pantry pantry={me.pantry} orders={orders} />
        <div className="flex gap-1.5 lg:w-72 lg:shrink-0">
          <button
            type="button"
            aria-label={`${r.screen.myPlace}: ${CHEFS[me.chef]}`}
            onClick={() => setSheet("place")}
            className="relative size-12 shrink-0 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring lg:hidden"
          >
            <ChefPortrait chef={me.chef} className="size-full rounded-lg" />
            {usesPower && (
              <span className="absolute -top-1 -right-1 size-3.5 rounded-full bg-done ring-2 ring-background" />
            )}
          </button>
          <Button
            variant="outline"
            className="h-12 w-14 flex-col gap-0 bg-card px-1 text-xs font-bold lg:hidden"
            aria-label={`${r.screen.cards}: ${view.you.cards.length}`}
            onClick={() => setSheet("cards")}
          >
            <LayersIcon className="size-4.5" />
            {view.you.cards.length}
          </Button>
          <PrimaryAction view={view} plan={plan} choosing={choosing} mustDecide={mustDecide} />
        </div>
      </section>

      <Sheet open={sheet !== null} onOpenChange={(open) => !open && setSheet(null)}>
        <SheetContent side="bottom" closeLabel={t.close} className="max-h-[80dvh] gap-0 rounded-t-xl">
          <SheetHeader>
            <SheetTitle className="font-extrabold">
              {sheet === "recipes"
                ? r.screen.recipes
                : sheet === "place"
                  ? r.screen.myPlace
                  : sheet === "cards"
                    ? r.screen.cards
                    : t.games.restaurant.name}
            </SheetTitle>
          </SheetHeader>
          <div className="flex min-h-0 flex-col gap-3 overflow-y-auto px-4 pb-5">
            {sheet === "recipes" && recipeCards}
            {sheet === "place" && myPlace}
            {sheet === "cards" && cardList}
            {sheet === "menu" && (
              <>
                <div className="-ml-2">{menu}</div>
                <Panel title={t.game.activity}>
                  <Activity view={view} seats={seats} />
                </Panel>
              </>
            )}
          </div>
        </SheetContent>
      </Sheet>

      {card && <CardDialog key={card} card={card} view={view} seats={seats} onClose={() => setCard(null)} />}
      {power && usesPower && <PowerDialog view={view} seats={seats} onClose={() => setPower(false)} />}
      {looking !== null && (
        <PlayerDialog
          room={room}
          view={view}
          player={looking}
          onBarter={shopping ? (player) => openOffer({ to: player, take: null }) : null}
          onClose={() => setLooking(null)}
        />
      )}
      {offer && shopping && (
        <OfferDialog view={view} seats={seats} draft={offer} onClose={() => setOffer(null)} />
      )}
      {cooking && view.phase === "cook" && (
        <CookDialog view={view} seats={seats} order={cooking} onClose={() => setCooking(null)} />
      )}
      {view.phase === "plan" && view.day === 1 && choosing && !welcomed && (
        <IntroDialog player={me} onClose={() => setWelcomed(true)} />
      )}
      {choice && (
        <ChoiceDialog
          key={choice.id}
          choice={choice satisfies PendingChoice}
          view={view}
          seats={seats}
          open={minimized !== choice.id}
          onOpenChange={(open) => setMinimized(open ? null : choice.id)}
        />
      )}
      {view.results && (
        <Results
          room={room}
          view={view}
          results={view.results}
          open={minimized !== "results"}
          onOpenChange={(open) => setMinimized(open ? null : "results")}
        />
      )}
    </main>
  );
}

function stallOrder(shopping: boolean, here: boolean): string {
  if (!shopping) return "";
  return here ? "order-1" : "order-3";
}

/** Uses the power of your chef, or says why that is not possible now. */
function PowerButton({ view, enabled, onUse }: { view: GameView; enabled: boolean; onUse: () => void }) {
  const { t } = useI18n();
  const r = t.restaurant;
  const me = view.players[view.you.index]!;
  const action = r.powerActions[me.chef];
  // Powers that always work, and those that the day waits for, have no button here.
  if (!action || me.chef === "evict" || me.chef === "swap") return null;
  if (me.today.powerUsed) {
    return <p className="mt-1 text-xs font-semibold text-muted-foreground">{r.powersPanel.used}</p>;
  }
  return (
    <Button className="mt-2 h-9 px-3 font-bold" disabled={!enabled} onClick={onUse}>
      {action}
      {me.chef === "blackMarket" && `, ${r.money(cardPrice(view, view.you.index))}`}
    </Button>
  );
}

/** The one button that moves the day along. */
function PrimaryAction({
  view,
  plan,
  choosing,
  mustDecide,
}: {
  view: GameView;
  plan: Plan | null;
  choosing: boolean;
  mustDecide: boolean;
}): ReactNode {
  const { t } = useI18n();
  const r = t.restaurant;
  const me = view.players[view.you.index]!;
  const done = () => gameClient.act({ type: "done" });
  let text = r.shop.doneAlready;
  let act: (() => void) | null = null;
  let quiet = false;

  if (choosing) {
    if (!plan) {
      text = r.plan.pick;
    } else {
      const { place, want } = plan;
      const item = want === null || place === "supplier" ? null : view.markets[place].display[want];
      text = item ? r.plan.goFor(r.places[place], r.ingredients[item]) : r.plan.go(r.places[place]);
      act = () => gameClient.act({ type: "go", place, want: item ? want : null });
    }
  } else if (view.phase === "plan" && plan) {
    text = r.status.planned(r.places[plan.place]);
  } else if (mustDecide) {
    text = r.powersPanel.skip;
    act = done;
    quiet = true;
  } else if (view.phase === "shop" && !me.today.ready) {
    text = r.shop.done;
    act = done;
  } else if (view.phase === "cook" && isAwaited(view, view.you.index)) {
    text = me.today.cooked.length > 0 ? r.cook.finish : r.cook.skip;
    act = done;
    quiet = true;
  } else if (view.phase === "finished") {
    text = t.game.finished;
  } else if (view.phase === "auction" && isAwaited(view, view.you.index)) {
    // The buttons for this are on the auction itself.
    text = r.status.auctionHint;
  }
  return (
    <Button
      variant={quiet ? "outline" : "default"}
      className={cn(
        "h-12 min-w-0 flex-1 px-3 text-[15px] leading-tight font-bold whitespace-normal lg:h-14 lg:text-base",
        quiet && "bg-card",
      )}
      disabled={!act}
      onClick={act ?? undefined}
    >
      {text}
    </Button>
  );
}
