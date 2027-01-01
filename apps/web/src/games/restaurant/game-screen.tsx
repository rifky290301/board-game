"use client";

import type { RoomView } from "@kj/game";
import {
  cardPrice,
  CHEFS,
  powerTargets,
  type ActionCard,
  type Chef,
  type GameView,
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
import { useScene } from "@/lib/scene";
import { cn } from "@/lib/utils";
import { CardLine } from "./action-card";
import { Activity } from "./activity";
import { ChefPortrait } from "./art/chefs";
import { House } from "./art/houses";
import { StreetScene } from "./art/street-scene";
import { Auctions } from "./auction-panel";
import { Board } from "./board";
import { Barter, OfferDialog, type OfferDraft } from "./barter";
import { CardDialog } from "./card-dialog";
import { ChefDialog } from "./chef-dialog";
import { ChefsRow } from "./chefs-row";
import { ChoiceDialog } from "./choice-dialog";
import { ClosedNotice, CookDialog, CookPanel } from "./cook";
import { ChefCard, RestaurantCard } from "./my-place";
import { Pantry } from "./pantry";
import { PlayerDialog } from "./player-dialog";
import { Players } from "./players";
import { PowerDialog, PowerPrompt } from "./power";
import { KIND_COLORS, tinted } from "./palette";
import { RecipeCard, RecipeStrip } from "./recipe-card";
import { Results } from "./results";
import { RulesDialog } from "./rules-dialog";
import type { Planning } from "./stall";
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
  const { scene } = useScene();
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
  /** The choice or the results that were put aside to look at the table. */
  const [minimized, setMinimized] = useState<number | "results" | null>(null);

  const hearClick = useGameSounds(view, seats[index]!.autoplay);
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
  const { place } = me.today;
  useEffect(() => {
    table.current?.scrollTo({ top: 0 });
    if (view.phase !== "shop" || !place) return;
    table.current?.querySelector(`[data-place="${place}"]`)?.scrollIntoView({ block: "nearest" });
  }, [view.phase, place]);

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
      {me.chef ? (
        <ChefCard chef={me.chef}>
          <PowerButton
            view={view}
            chef={me.chef}
            enabled={usesPower}
            onUse={() => {
              setSheet(null);
              setPower(true);
            }}
          />
        </ChefCard>
      ) : (
        <p className="text-[13px] text-muted-foreground">{r.intro.none}</p>
      )}
      <RestaurantCard player={me} />
    </div>
  );
  const openOffer = (next: OfferDraft) => {
    setLooking(null);
    setOffer(next);
  };

  return (
    // Dialogs are in here too as far as React is concerned, wherever they are on the page.
    <main
      onClick={hearClick}
      className="grid h-dvh grid-cols-[minmax(0,1fr)] grid-rows-[auto_auto_minmax(0,1fr)_auto] pb-[env(safe-area-inset-bottom)] lg:grid-cols-[15.5rem_minmax(0,1fr)_20rem] lg:grid-rows-[auto_minmax(0,1fr)_auto]"
    >
      <div className="border-b lg:col-start-2">
        <StatusBar
          room={room}
          onReopenChoice={choice && minimized === choice.id ? () => setMinimized(null) : null}
          onShowResults={view.results && minimized === "results" ? () => setMinimized(null) : null}
          onOpenMenu={() => setSheet("menu")}
        />
      </div>

      <aside className="min-h-0 bg-background p-1.5 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:flex lg:flex-col lg:gap-4 lg:overflow-y-auto lg:border-r lg:p-3 lg:pb-1">
        {/* The picture gives way when six players need the room. */}
        <div className="hidden min-h-20 flex-col lg:flex">
          <div className="relative -mx-3 -mt-3 h-24 min-h-12 tall:h-30">
            <StreetScene chef={me.chef} night={scene === "night"} className="size-full" />
            {/* The name hangs on two ropes. */}
            <div className="absolute top-0 left-3 flex flex-col items-center">
              <span className="flex h-3 w-24 justify-between tall:h-4" aria-hidden>
                <span className="w-0.5 bg-[#7a4526]" />
                <span className="w-0.5 bg-[#7a4526]" />
              </span>
              <p className="rounded-md border-2 border-[#5e3a20] bg-[#8a4f2b] px-3 py-1 text-lg leading-tight font-extrabold tracking-tight text-[#fff6e0] shadow-md">
                {t.games.restaurant.name}
              </p>
            </div>
          </div>
          <div className="-mx-2 mt-1 shrink-0">{menu}</div>
        </div>
        <Players room={room} view={view} onLook={setLooking} />
        <Panel title={t.game.activity} className="hidden min-h-0 flex-1 overflow-hidden lg:flex">
          <div className="min-h-0 overflow-y-auto">
            <Activity view={view} seats={seats} />
          </div>
        </Panel>
      </aside>

      <div ref={table} className="@container/table min-h-0 overflow-y-auto p-1.5 lg:col-start-2 lg:row-start-2 lg:p-2.5">
        <Board
          view={view}
          seats={seats}
          orders={orders}
          planning={planning}
          news={
            <>
              <ClosedNotice view={view} seats={seats} />
              {view.day === 1 && view.phase === "plan" && (
                <ChefsRow view={view} seats={seats} onLook={setLooking} />
              )}
              {view.day === 1 && view.phase === "plan" && choosing && (
                <p className="rounded-xl bg-card px-3 py-2 text-[13px] text-pretty">{r.plan.wantHint}</p>
              )}
              {mustDecide && <PowerPrompt view={view} seats={seats} />}
              {view.phase === "auction" && <Auctions view={view} seats={seats} />}
              {view.phase === "cook" && <CookPanel view={view} orders={orders} onCook={setCooking} />}
            </>
          }
          barter={shopping && <Barter view={view} seats={seats} orders={orders} onOffer={setOffer} />}
        />
      </div>

      <aside className="hidden min-h-0 flex-col gap-4 overflow-y-auto border-l bg-background p-3 lg:col-start-3 lg:row-span-3 lg:row-start-1 lg:flex">
        <Panel title={r.screen.recipes}>{recipeCards}</Panel>
        <Panel title={r.screen.cards}>{cardList}</Panel>
        <Panel title={r.screen.myPlace}>{myPlace}</Panel>
      </aside>

      {/* A wooden counter for the ingredients. */}
      <section
        className="flex flex-col gap-1.5 border-t-4 border-[#6b4324] p-1.5 [--wood:#a06d42] lg:col-span-2 lg:col-start-1 lg:row-start-3 lg:flex-row lg:items-center lg:gap-4 lg:px-3 lg:py-1.5 tall:lg:py-3 dark:border-[#1d130d] dark:[--wood:#46311f]"
        style={{
          background:
            "repeating-linear-gradient(0deg, color-mix(in oklab, var(--wood) 84%, #000) 0 2px, var(--wood) 2px 31px)",
        }}
      >
        <div className="grid grid-cols-2 gap-1.5 lg:hidden">
          {orders.map(({ kind, recipe, ready }) => (
            <button
              key={kind}
              type="button"
              aria-label={`${r.screen.recipes}: ${recipe.name}`}
              onClick={() => setSheet("recipes")}
              className="min-w-0 rounded-lg p-1.5 outline-none focus-visible:ring-3 focus-visible:ring-ring"
              style={{ background: tinted(KIND_COLORS[kind]) }}
            >
              <RecipeStrip recipe={recipe} ready={ready} />
            </button>
          ))}
        </div>
        <Pantry pantry={me.pantry} orders={orders} />
        <div className="flex gap-1.5 lg:w-72 lg:shrink-0">
          <button
            type="button"
            aria-label={me.chef ? `${r.screen.myPlace}: ${CHEFS[me.chef]}` : r.screen.myPlace}
            onClick={() => setSheet("place")}
            className="relative size-12 shrink-0 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring lg:hidden"
          >
            {me.chef ? (
              <ChefPortrait chef={me.chef} className="size-full rounded-lg" />
            ) : (
              <House cuisine={me.cuisine} className="size-full rounded-lg" />
            )}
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
          <PrimaryAction
            view={view}
            plan={plan}
            choosing={choosing}
            mustDecide={mustDecide}
            onChooseChef={() => setMinimized(null)}
          />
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
      {choice?.type === "chef" && (
        <ChefDialog
          choice={choice}
          view={view}
          open={minimized !== choice.id}
          onOpenChange={(open) => setMinimized(open ? null : choice.id)}
        />
      )}
      {choice && choice.type !== "chef" && (
        <ChoiceDialog
          key={choice.id}
          choice={choice}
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

/** Uses the power of your chef, or says why that is not possible now. */
function PowerButton({
  view,
  chef,
  enabled,
  onUse,
}: {
  view: GameView;
  chef: Chef;
  enabled: boolean;
  onUse: () => void;
}) {
  const { t } = useI18n();
  const r = t.restaurant;
  const me = view.players[view.you.index]!;
  const action = r.powerActions[chef];
  // Powers that always work, and those that the day waits for, have no button here.
  if (!action || chef === "evict" || chef === "swap") return null;
  if (me.today.powerUsed) {
    return <p className="mt-1 text-xs font-semibold text-muted-foreground">{r.powersPanel.used}</p>;
  }
  return (
    <Button className="mt-2 h-9 px-3 font-bold" disabled={!enabled} onClick={onUse}>
      {action}
      {chef === "blackMarket" && `, ${r.money(cardPrice(view, view.you.index))}`}
    </Button>
  );
}

/** The one button that moves the day along. */
function PrimaryAction({
  view,
  plan,
  choosing,
  mustDecide,
  onChooseChef,
}: {
  view: GameView;
  plan: Plan | null;
  choosing: boolean;
  mustDecide: boolean;
  onChooseChef: () => void;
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
  } else if (view.phase === "chefs") {
    text = me.chef ? r.shop.doneAlready : r.intro.pick;
    act = view.you.choice ? onChooseChef : null;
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
        "h-12 min-w-0 flex-1 px-3 text-[15px] leading-tight font-bold whitespace-normal tall:lg:h-14 lg:text-base",
        quiet && "bg-card",
        // See-through would make it hard to read on the wood.
        "disabled:bg-black/35 disabled:text-[#fff6e0]/85 disabled:opacity-100",
      )}
      disabled={!act}
      onClick={act ?? undefined}
    >
      {text}
    </Button>
  );
}
