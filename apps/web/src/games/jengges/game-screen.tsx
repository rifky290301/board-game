"use client";

import type { RoomView } from "@kj/game";
import { closers, seatOf, showProblem, takeOptions, type Action, type Card, type GameView, type TakeOption } from "@kj/game/jengges";
import { useEffect, useMemo, useState } from "react";
import { GameMenu } from "@/components/game/game-menu";
import { Panel } from "@/components/game/panel";
import { PlayerBadge } from "@/components/player-badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { gameClient } from "@/lib/game-client";
import { useI18n } from "@/lib/i18n";
import { useScene } from "@/lib/scene";
import { sounds } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { Activity, describeEvent } from "./activity";
import { PostScene } from "./art/post";
import { CardFlights } from "./card-flights";
import { DealFlight } from "./deal-flight";
import { MyPlace } from "./hand";
import { isWaitingForYou, isYourTurn, plain } from "./moves";
import { Piles } from "./piles";
import { Rivals } from "./players";
import { Results } from "./results";
import { RoundSummary } from "./round-summary";
import { RulesDialog } from "./rules-dialog";
import { Scoreboard } from "./scoreboard";
import { StatusBar } from "./status-bar";
import { useGameSounds } from "./use-game-sounds";
import { usePacedGame } from "./use-paced-game";

/** Leaves time to see how the last round went before the results cover it. */
const RESULTS_DELAY_MS = 3500;
/** More ways than this only differ in which card a joker replaces. */
const MAX_OPTIONS = 6;
/** From this many cards on, they are a little smaller on large screens, so that the hand stays in sight. */
const LARGE_HAND = 9;
const NO_CARDS: Card[] = [];

/** What the player has chosen in this turn, before it is sent. */
interface Choice {
  turn: number;
  cards: Card[];
  /** How many discards to take. */
  taking: number | null;
}

export function GameScreen({
  room,
  game: latest,
  onLeave,
}: {
  room: RoomView<"jengges">;
  game: GameView;
  onLeave: () => void;
}) {
  const { t } = useI18n();
  const { scene } = useScene();
  const { game, step, deal } = usePacedGame(latest);
  const [stored, setChoice] = useState<Choice | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  // The last card of the game first has to land.
  const finished = game.phase === "finished" && !step;
  const [resultsOpen, setResultsOpen] = useState(finished);

  const me = game.you.index;
  const seat = room.seats[me]!;
  useGameSounds(game, seat.autoplay);

  // First everyone gets their cards.
  const myTurn = isYourTurn(game) && !deal;
  // Once the turn is over, for example because time was up, nothing is chosen any more.
  const choice = myTurn && stored?.turn === game.turn ? stored : null;
  const selected = choice?.cards.filter((card) => game.you.hand.includes(card)) ?? NO_CARDS;
  const taking = game.drawn ? null : (choice?.taking ?? null);

  const closing = useMemo(() => (myTurn && game.drawn ? closers(seatOf(game)) : []), [game, myTurn]);
  const options = useMemo(() => {
    const open = myTurn && !game.drawn;
    return Array.from({ length: game.takeLimit + 1 }, (_, count): TakeOption[] =>
      open ? takeOptions(seatOf(game), count).slice(0, MAX_OPTIONS) : [],
    );
  }, [game, myTurn]);

  useEffect(() => {
    if (!finished) return;
    const timer = setTimeout(() => setResultsOpen(true), RESULTS_DELAY_MS);
    return () => clearTimeout(timer);
  }, [finished]);

  const waitingForMe = isWaitingForYou(game);
  useEffect(() => {
    if (!waitingForMe) return;
    const { title } = document;
    document.title = `● ${t.game.yourTurn}`;
    return () => void (document.title = title);
  }, [waitingForMe, t]);

  const select = (card: Card) => {
    const chosen = selected.includes(card);
    sounds.play([{ sound: chosen ? "back" : "tap" }]);
    setChoice({ turn: game.turn, taking: null, cards: chosen ? selected.filter((each) => each !== card) : [...selected, card] });
  };
  const chooseTaking = (count: number) => {
    sounds.play([{ sound: "tap" }]);
    setChoice({ turn: game.turn, cards: [], taking: taking === count ? null : count });
  };
  const act = (action: Action) => {
    gameClient.act(action);
    setChoice(null);
  };

  const canTake = options.some((each) => each.length > 0);
  const s = t.jengges.screen;
  const turnHint = game.drawn ? (closing.length > 0 ? s.closeHint : s.discardHint) : canTake ? s.drawHint : s.drawOnlyHint;
  const hint = deal ? describeEvent(deal, room.seats, t) : turnHint;
  const menu = <GameMenu rules={<RulesDialog compact />} finished={finished} onLeave={onLeave} />;
  return (
    <main className="grid h-dvh grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)] pb-[env(safe-area-inset-bottom)] lg:grid-cols-[17rem_minmax(0,1fr)]">
      <div className="border-b lg:col-start-2">
        <StatusBar
          room={room}
          game={game}
          hint={hint}
          onShowResults={finished && !resultsOpen ? () => setResultsOpen(true) : null}
          onOpenMenu={() => setMenuOpen(true)}
        />
      </div>

      <aside className="hidden min-h-0 flex-col gap-3 border-r bg-background p-3 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:flex">
        <div>
          <p className="text-lg leading-tight font-extrabold tracking-tight">{t.games.jengges.name}</p>
          <div className="-mx-2 mt-1">{menu}</div>
        </div>
        <Panel title={t.jengges.score.title}>
          <Scoreboard room={room} game={game} />
        </Panel>
        <Panel title={t.game.activity} className="min-h-0 flex-1">
          <div className="min-h-0 overflow-y-auto">
            <Activity game={game} seats={room.seats} />
          </div>
        </Panel>
      </aside>

      {/* The mat of woven pandan leaves, with the village behind it. */}
      <div className="flex min-h-0 flex-col overflow-y-auto bg-[#dcb878] bg-[repeating-linear-gradient(45deg,#0000_0_7px,#8a5a2012_7px_14px),repeating-linear-gradient(-45deg,#0000_0_7px,#fff5d61f_7px_14px)] text-[#2d1d0c] lg:col-start-2 dark:bg-[#3d2e1d] dark:text-[#f3e6cd]">
        <PostScene night={scene === "night"} className="h-16 w-full shrink-0 sm:h-24 [@media(min-height:920px)]:lg:h-40" />
        <div
          className={cn(
            "mx-auto flex w-full max-w-4xl flex-1 flex-col justify-between gap-3 px-2 py-3 [--face:clamp(3rem,13.5vw,4.4rem)] sm:px-4",
            game.handSize < LARGE_HAND && "tall:lg:[--face:5.2rem]",
          )}
        >
          {game.outcome && !step ? (
            <RoundSummary room={room} game={game} outcome={game.outcome} />
          ) : (
            <>
              <Rivals room={room} game={game} />
              <Piles
                game={game}
                options={options}
                taking={taking}
                onDraw={myTurn && !game.drawn ? () => act({ type: "draw" }) : null}
                onTake={chooseTaking}
              />
              <div className="flex flex-col gap-2">
                <MyPlace
                  game={game}
                  selected={selected}
                  closing={closing}
                  showing={myTurn ? showAction(game, selected) : null}
                  taking={taking === null ? null : { count: taking, options: options[taking] ?? [] }}
                  onSelect={myTurn ? select : null}
                  onAct={act}
                  onCancel={() => setChoice(null)}
                />
                <p className="flex items-center justify-center gap-2 text-sm font-bold">
                  <PlayerBadge {...seat} className="size-6 text-xs" />
                  <span className="max-w-40 truncate">{seat.name}</span>
                  <span className="text-lg leading-none font-extrabold tabular-nums">{plain(game.players[me]!.total)}</span>
                  <span className="text-xs">{t.game.points}</span>
                </p>
              </div>
              {/* Last, because it has to know where everything lies. */}
              <CardFlights room={room} game={game} step={step} />
              {deal && <DealFlight key={deal.seq} room={room} game={game} deal={deal} />}
            </>
          )}
        </div>
      </div>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="bottom" closeLabel={t.close} className="max-h-[80dvh] gap-0 rounded-t-xl">
          <SheetHeader>
            <SheetTitle className="font-extrabold">{t.games.jengges.name}</SheetTitle>
          </SheetHeader>
          <div className="flex min-h-0 flex-col gap-3 px-4 pb-5">
            <div className="-ml-2">{menu}</div>
            <Panel title={t.jengges.score.title}>
              <Scoreboard room={room} game={game} />
            </Panel>
            <Panel title={t.game.activity} className="min-h-0">
              <div className="min-h-0 overflow-y-auto">
                <Activity game={game} seats={room.seats} />
              </div>
            </Panel>
          </div>
        </SheetContent>
      </Sheet>

      {game.results && (
        <Results room={room} game={game} results={game.results} open={resultsOpen} onOpenChange={setResultsOpen} />
      )}
    </main>
  );
}

/** Puts the chosen cards on the table, when they are a combination. */
function showAction(game: GameView, cards: Card[]): Action | null {
  return showProblem(seatOf(game), cards) === null ? { type: "show", cards } : null;
}
