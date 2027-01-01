"use client";

import type { SeatView } from "@kj/game";
import {
  canGive,
  getRecipe,
  isSpare,
  MAX_OFFERS,
  RECIPE_KINDS,
  type ActionCard,
  type Bundle,
  type GameView,
  type Ingredient,
  type Offer,
  type PlayerView,
  type RecipeKind,
  type Upgrade,
} from "@kj/game/restaurant";
import { ArrowLeftRightIcon, HandshakeIcon, Trash2Icon, UsersIcon, WalletIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { gameClient } from "@/lib/game-client";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { IngredientArt } from "./art/ingredients";
import { SupplyArt } from "./art/supplies";
import { IngredientPicker, pickable, Stepper } from "./choices";
import { ingredientTint, SUPPLY_COLORS, tinted } from "./palette";
import { PlayerFace } from "./player-face";
import { type Order } from "./table";
import { KindMark } from "./tile";

/** What an offer starts with: who it is for, and something that you would like to have. */
export interface OfferDraft {
  to: number | null;
  take: Ingredient | null;
}

/** The chefs who can answer an offer. Bots cannot do that yet. */
export function tradersOf(view: GameView, seats: SeatView[]): number[] {
  return seats.flatMap(({ bot, autoplay }, i) => (i === view.you.index || bot || autoplay ? [] : [i]));
}

const MAX_SUGGESTIONS = 4;

export function Barter({
  view,
  seats,
  orders,
  onOffer,
  className,
}: {
  view: GameView;
  seats: SeatView[];
  orders: Order[];
  onOffer: (draft: OfferDraft) => void;
  className?: string;
}) {
  const { t } = useI18n();
  const r = t.restaurant;
  const { index } = view.you;
  const traders = tradersOf(view, seats);
  const mine = view.offers.filter(({ from }) => from === index);
  // Whoever waits for your answer comes first.
  const offers = view.offers.toSorted((a, b) => Number(b.to === index) - Number(a.to === index));
  const asked = new Set(mine.flatMap(({ take }) => take.ingredients));
  const suggestions = [...new Set(orders.flatMap(({ missing }) => missing))]
    .filter((item) => !asked.has(item))
    .flatMap((item) => {
      const owner = traders.find((i) => view.players[i]!.pantry.includes(item) && isSpare(view.players[i]!, item));
      return owner === undefined ? [] : [{ item, owner }];
    })
    .slice(0, MAX_SUGGESTIONS);

  return (
    <section className={cn("flex flex-col gap-2.5 rounded-xl bg-card p-3", className)} aria-label={r.barter.title}>
      <div className="flex items-center gap-2">
        <HandshakeIcon className="size-5 shrink-0" aria-hidden />
        <h2 className="flex-1 font-extrabold">{r.barter.title}</h2>
        {traders.length > 0 && (
          <Button
            variant="outline"
            className="h-9 px-3 font-bold"
            disabled={mine.length >= MAX_OFFERS}
            title={mine.length >= MAX_OFFERS ? r.barter.limit : undefined}
            onClick={() => onOffer({ to: traders.length === 1 ? traders[0]! : null, take: null })}
          >
            {r.barter.make}
          </Button>
        )}
      </div>
      {traders.length === 0 ? (
        <p className="text-[13px] text-muted-foreground">{r.barter.botsOnly}</p>
      ) : (
        offers.length === 0 && <p className="text-[13px] text-muted-foreground">{r.barter.hint}</p>
      )}
      {offers.length > 0 && (
        <ul className="grid gap-2 @5xl:grid-cols-2">
          {offers.map((offer) => (
            <OfferRow key={offer.id} offer={offer} view={view} seats={seats} />
          ))}
        </ul>
      )}
      {suggestions.length > 0 && mine.length < MAX_OFFERS && (
        <div className="flex flex-wrap items-center gap-1.5">
          <p className="w-full text-[13px] text-muted-foreground">{r.barter.suggestions}</p>
          {suggestions.map(({ item, owner }) => (
            <button
              key={item}
              type="button"
              aria-label={r.barter.suggestion(r.ingredients[item], seats[owner]!.name)}
              title={r.barter.suggestion(r.ingredients[item], seats[owner]!.name)}
              onClick={() => onOffer({ to: owner, take: item })}
              className="flex min-h-10 items-center gap-1.5 rounded-lg pr-2.5 pl-1 text-[13px] font-bold outline-none hover:brightness-95 focus-visible:ring-3 focus-visible:ring-ring"
              style={{ background: ingredientTint(item) }}
            >
              <IngredientArt item={item} className="size-8" />
              {r.ingredients[item]}
              <PlayerFace seat={seats[owner]!} chef={view.players[owner]!.chef} className="size-7" />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

function OfferRow({ offer, view, seats }: { offer: Offer; view: GameView; seats: SeatView[] }) {
  const { t } = useI18n();
  const r = t.restaurant;
  const { index, cards } = view.you;
  const me = { ...view.players[index]!, cards };
  const own = offer.from === index;
  const forYou = offer.to === index;
  const maker = view.players[offer.from]!;
  // The cards of others are secret, so the server has the last word about those.
  const possible = own || (canGive(me, offer.take) && canGive(maker, { ...offer.give, cards: [] }));
  return (
    <li className={cn("flex flex-col gap-2 rounded-lg border p-2", forYou && "border-2 border-primary")}>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
        <PlayerFace seat={seats[offer.from]!} chef={maker.chef} className="size-8" />
        <p className="min-w-0 flex-[1_1_8rem] leading-tight font-bold wrap-break-word">
          {own
            ? r.barter.yours(offer.to === null ? r.everyone.toLowerCase() : seats[offer.to]!.name)
            : r.barter.from(seats[offer.from]!.name)}
        </p>
        {forYou && <span className="text-xs font-bold text-muted-foreground">{r.barter.private}</span>}
      </div>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <Side title={r.barter.youGive} bundle={own ? offer.give : offer.take} />
        <ArrowLeftRightIcon className="size-4 text-muted-foreground" aria-hidden />
        <Side title={r.barter.youGet} bundle={own ? offer.take : offer.give} />
      </div>
      <div className="flex gap-2">
        {own ? (
          <Button
            variant="outline"
            className="h-9 flex-1 font-bold"
            onClick={() => gameClient.act({ type: "withdraw", offerId: offer.id })}
          >
            {r.barter.withdraw}
          </Button>
        ) : (
          <>
            {forYou && (
              <Button
                variant="outline"
                className="h-10 flex-1 font-bold"
                onClick={() => gameClient.act({ type: "withdraw", offerId: offer.id })}
              >
                {r.barter.decline}
              </Button>
            )}
            <Button
              className="h-10 flex-1 font-bold"
              disabled={!possible}
              onClick={() => gameClient.act({ type: "accept", offerId: offer.id })}
            >
              {possible ? r.barter.accept : r.barter.cannot}
            </Button>
          </>
        )}
      </div>
    </li>
  );
}

function Side({ title, bundle }: { title: string; bundle: Bundle }) {
  const { t } = useI18n();
  const r = t.restaurant;
  const { money, garbage, ingredients, recipes, upgrades, cards } = bundle;
  const empty = !money && !garbage && [ingredients, recipes, upgrades, cards].every((list) => list.length === 0);
  const chip = "flex items-center gap-1 rounded-md bg-muted px-1.5 py-1 text-xs leading-tight font-bold";
  return (
    <div className="min-w-0 self-start">
      <p className="text-xs text-muted-foreground">{title}</p>
      <div className="mt-1 flex flex-wrap gap-1">
        {empty && <span className="text-[13px]">{r.barter.nothing}</span>}
        {money > 0 && (
          <span className={chip}>
            <WalletIcon className="size-3.5" aria-hidden />
            {r.money(money)}
          </span>
        )}
        {ingredients.map((item, i) => (
          <span key={i} className={chip} style={{ background: ingredientTint(item) }}>
            <IngredientArt item={item} className="size-6" />
            {r.ingredients[item]}
          </span>
        ))}
        {garbage > 0 && (
          <span className={chip}>
            <Trash2Icon className="size-3.5" aria-hidden />
            {r.garbage(garbage)}
          </span>
        )}
        {recipes.map((id) => (
          <span key={id} className={chip}>
            <KindMark kind={getRecipe(id).kind} className="size-4" />
            {getRecipe(id).name}
          </span>
        ))}
        {upgrades.map((upgrade) => (
          <span key={upgrade} className={chip} style={{ background: tinted(SUPPLY_COLORS[upgrade]) }}>
            <SupplyArt item={upgrade} className="size-6" />
            {r.upgrades[upgrade][0]}
          </span>
        ))}
        {cards.map((card, i) => (
          <span key={i} className={chip}>
            {r.cards[card][0]}
          </span>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- making an offer

interface Picks {
  money: number;
  garbage: number;
  /** Positions in the list of ingredients. */
  ingredients: number[];
  upgrades: Upgrade[];
  /** Positions in your hand. */
  cards: number[];
}

const NOTHING: Picks = { money: 0, garbage: 0, ingredients: [], upgrades: [], cards: [] };
/** What you can ask from everyone at once, when nobody in particular sets the limit. */
const OPEN_MONEY = 2000;
const OPEN_GARBAGE = 3;

const toggled = <T,>(list: T[], item: T) =>
  list.includes(item) ? list.filter((other) => other !== item) : [...list, item];

export function OfferDialog({
  view,
  seats,
  draft,
  onClose,
}: {
  view: GameView;
  seats: SeatView[];
  draft: OfferDraft;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const r = t.restaurant;
  const { index } = view.you;
  const me = view.players[index]!;
  const traders = tradersOf(view, seats);
  const [to, setTo] = useState(draft.to);
  const partner = to === null ? null : view.players[to]!;
  const shelf = partner
    ? partner.pantry
    : [...new Set(traders.flatMap((i) => view.players[i]!.pantry))];
  const [give, setGive] = useState(NOTHING);
  const [take, setTake] = useState<Picks>(() => {
    const position = draft.take ? shelf.indexOf(draft.take) : -1;
    return { ...NOTHING, ingredients: position < 0 ? [] : [position] };
  });
  /** Everyone keeps one recipe of each kind, so these always go both ways. */
  const [recipes, setRecipes] = useState<RecipeKind[]>([]);

  const bundle = (picks: Picks, from: readonly Ingredient[], owner: PlayerView | null, cards: ActionCard[]): Bundle => ({
    money: picks.money,
    garbage: picks.garbage,
    // The pantry can have changed while this was open.
    ingredients: picks.ingredients.flatMap((i) => (from[i] ? [from[i]] : [])),
    recipes: owner ? recipes.flatMap((kind) => owner.recipes[kind] ?? []) : [],
    upgrades: picks.upgrades,
    cards,
  });
  const given = bundle(
    give,
    me.pantry,
    partner && me,
    give.cards.flatMap((i) => view.you.cards[i] ?? []),
  );
  const taken = bundle(take, shelf, partner, []);
  const empty = [given, taken].every(
    ({ money, garbage, ...lists }) => !money && !garbage && Object.values(lists).every((list) => list.length === 0),
  );

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        closeLabel={t.close}
        className="flex max-h-[calc(100dvh-1rem)] max-w-[calc(100%-1rem)] flex-col sm:max-w-2xl"
      >
        <DialogHeader>
          <DialogTitle className="pr-8 text-lg font-extrabold">{r.barter.dialogTitle}</DialogTitle>
          <DialogDescription className="sr-only">{r.barter.hint}</DialogDescription>
        </DialogHeader>
        <div className="-m-1 flex min-h-0 flex-col gap-4 overflow-y-auto p-1">
          <section>
            <h3 className="text-sm font-extrabold">{r.barter.with}</h3>
            <div role="group" aria-label={r.barter.with} className="mt-2 flex flex-wrap gap-2">
              {[null, ...traders].map((player) => (
                <button
                  key={player ?? "all"}
                  type="button"
                  aria-pressed={to === player}
                  onClick={() => {
                    setTo(player);
                    setTake(NOTHING);
                    setRecipes([]);
                  }}
                  className={cn(pickable, "flex min-h-11 items-center gap-2 border bg-card px-3 font-bold")}
                >
                  {player === null ? (
                    <UsersIcon className="size-5" aria-hidden />
                  ) : (
                    <PlayerFace seat={seats[player]!} chef={view.players[player]!.chef} className="size-8" />
                  )}
                  {player === null ? r.everyone : seats[player]!.name}
                </button>
              ))}
            </div>
          </section>
          <div className="grid gap-4 sm:grid-cols-2">
            <SideEditor
              title={r.barter.youGet}
              items={shelf}
              picks={take}
              onChange={setTake}
              maxMoney={partner ? partner.money : OPEN_MONEY}
              maxGarbage={partner ? partner.garbage : OPEN_GARBAGE}
              upgrades={partner ? partner.upgrades.filter((u) => !me.upgrades.includes(u)) : []}
              cards={[]}
            />
            <SideEditor
              title={r.barter.youGive}
              items={me.pantry}
              picks={give}
              onChange={setGive}
              maxMoney={me.money}
              maxGarbage={me.garbage}
              upgrades={me.upgrades.filter((u) => !partner?.upgrades.includes(u))}
              cards={view.you.cards}
            />
          </div>
          {partner && (
            <section>
              <h3 className="text-sm font-extrabold">{r.barter.recipes}</h3>
              <p className="text-[13px] text-muted-foreground">{r.barter.recipeHint}</p>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {RECIPE_KINDS.map((kind) => {
                  const mine = me.recipes[kind];
                  const theirs = partner.recipes[kind];
                  if (!mine || !theirs) return null;
                  return (
                    <button
                      key={kind}
                      type="button"
                      aria-pressed={recipes.includes(kind)}
                      onClick={() => setRecipes(toggled(recipes, kind))}
                      className={cn(pickable, "flex min-h-11 items-center gap-2 border bg-card px-2.5 py-1.5 text-left text-[13px] leading-tight font-bold")}
                    >
                      <KindMark kind={kind} />
                      <span className="flex-1">{getRecipe(mine).name}</span>
                      <ArrowLeftRightIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                      <span className="flex-1">{getRecipe(theirs).name}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}
        </div>
        <Button
          className="h-12 shrink-0 text-base font-bold"
          disabled={empty}
          onClick={() => {
            gameClient.act({ type: "offer", to, give: given, take: taken });
            onClose();
          }}
        >
          {empty ? r.barter.empty : r.barter.send}
        </Button>
      </DialogContent>
    </Dialog>
  );
}

function SideEditor({
  title,
  items,
  picks,
  onChange,
  maxMoney,
  maxGarbage,
  upgrades,
  cards,
}: {
  title: string;
  items: readonly Ingredient[];
  picks: Picks;
  onChange: (picks: Picks) => void;
  maxMoney: number;
  maxGarbage: number;
  upgrades: Upgrade[];
  cards: ActionCard[];
}) {
  const { t } = useI18n();
  const r = t.restaurant;
  const b = r.barter;
  return (
    <section className="flex flex-col gap-3 rounded-xl border p-3">
      <h3 className="text-base font-extrabold">{title}</h3>
      {items.length > 0 && (
        <IngredientPicker
          label={`${title}: ${b.ingredients}`}
          items={items}
          chosen={picks.ingredients}
          onToggle={(i) => onChange({ ...picks, ingredients: toggled(picks.ingredients, i) })}
        />
      )}
      {maxMoney > 0 && (
        <Row name={b.money}>
          <Stepper
            value={picks.money}
            text={r.money(picks.money)}
            max={maxMoney}
            step={100}
            less={`${title}: ${b.less(b.money)}`}
            more={`${title}: ${b.more(b.money)}`}
            onChange={(money) => onChange({ ...picks, money })}
          />
        </Row>
      )}
      {maxGarbage > 0 && (
        <Row name={b.garbage}>
          <Stepper
            value={picks.garbage}
            text={String(picks.garbage)}
            max={maxGarbage}
            less={`${title}: ${b.less(b.garbage)}`}
            more={`${title}: ${b.more(b.garbage)}`}
            onChange={(garbage) => onChange({ ...picks, garbage })}
          />
        </Row>
      )}
      {upgrades.length > 0 && (
        <Options
          name={b.upgrades}
          options={upgrades.map((upgrade) => ({
            text: r.upgrades[upgrade][0],
            icon: <SupplyArt item={upgrade} className="size-7" />,
            chosen: picks.upgrades.includes(upgrade),
            toggle: () => onChange({ ...picks, upgrades: toggled(picks.upgrades, upgrade) }),
          }))}
        />
      )}
      {cards.length > 0 && (
        <Options
          name={b.cards}
          options={cards.map((card, i) => ({
            text: r.cards[card][0],
            chosen: picks.cards.includes(i),
            toggle: () => onChange({ ...picks, cards: toggled(picks.cards, i) }),
          }))}
        />
      )}
    </section>
  );
}

function Row({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-sm font-semibold">{name}</span>
      {children}
    </div>
  );
}

function Options({
  name,
  options,
}: {
  name: string;
  options: { text: string; icon?: ReactNode; chosen: boolean; toggle: () => void }[];
}) {
  return (
    <div role="group" aria-label={name}>
      <p className="text-sm font-semibold">{name}</p>
      <div className="mt-1.5 flex flex-wrap gap-2">
        {options.map(({ text, icon, chosen, toggle }, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={chosen}
            onClick={toggle}
            className={cn(pickable, "flex min-h-9 items-center gap-1.5 border bg-card px-2.5 text-[13px] font-bold", icon && "py-1 pl-1.5")}
          >
            {icon}
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}
