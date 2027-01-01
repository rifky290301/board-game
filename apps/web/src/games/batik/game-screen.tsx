"use client";

import type { RoomView } from "@kj/game";
import type { GameView, Motif, Source } from "@kj/game/batik";
import { useEffect, useState } from "react";
import { GameMenu } from "@/components/game/game-menu";
import { Panel } from "@/components/game/panel";
import { PlayerBadge } from "@/components/player-badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { gameClient } from "@/lib/game-client";
import { useI18n } from "@/lib/i18n";
import { sounds } from "@/lib/sound";
import { Activity } from "./activity";
import { PlayerBoard } from "./cloth";
import { isYourTurn, justSewn, outcomeOf, type Pick } from "./moves";
import { PlayerChips, PlayerDialog, Rivals, RoundPoints } from "./players";
import { Results } from "./results";
import { RulesDialog } from "./rules-dialog";
import { StatusBar } from "./status-bar";
import { Table, Trays } from "./trays";
import { useGameSounds } from "./use-game-sounds";

/** Leaves time to see what was sewn last before the results cover it. */
const RESULTS_DELAY_MS = 2200;

export function GameScreen({
  room,
  game,
  onLeave,
}: {
  room: RoomView<"batik">;
  game: GameView;
  onLeave: () => void;
}) {
  const { t } = useI18n();
  const [chosen, setChosen] = useState<Pick | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [shownPlayer, setShownPlayer] = useState<number | null>(null);
  const finished = game.phase === "finished";
  const [resultsOpen, setResultsOpen] = useState(finished);

  const me = game.you.index;
  const seat = room.seats[me]!;
  useGameSounds(game, seat.autoplay);

  const myTurn = isYourTurn(game);
  // Once the turn is over, for example because time was up, there is nothing left to place.
  const pick = myTurn && chosen?.turn === game.turn ? chosen : null;

  useEffect(() => {
    if (!finished) return;
    const timer = setTimeout(() => setResultsOpen(true), RESULTS_DELAY_MS);
    return () => clearTimeout(timer);
  }, [finished]);

  useEffect(() => {
    if (!myTurn) return;
    const title = document.title;
    document.title = `${t.game.yourTurn}! – ${t.games.batik.name}`;
    return () => void (document.title = title);
  }, [myTurn, t]);

  const choose = (from: Source, motif: Motif) => {
    const same = pick?.from === from && pick.motif === motif;
    sounds.play([{ sound: same ? "back" : "tap" }]);
    setChosen(same ? null : { from, motif, turn: game.turn });
  };
  const place = (rack: number | null) => {
    if (!pick) return;
    gameClient.act({ type: "take", from: pick.from, motif: pick.motif, rack });
    setChosen(null);
  };

  const placing = pick && { motif: pick.motif, outcomeOf: (rack: number | null) => outcomeOf(game, pick, rack), onPlace: place };
  const onPick = myTurn ? choose : null;
  const menu = <GameMenu rules={<RulesDialog compact />} finished={finished} onLeave={onLeave} />;
  return (
    <main className="grid h-dvh grid-cols-[minmax(0,1fr)] grid-rows-[auto_auto_minmax(0,1fr)] pb-[env(safe-area-inset-bottom)] lg:grid-cols-[17rem_minmax(0,1fr)] lg:grid-rows-[auto_minmax(0,1fr)]">
      <div className="border-b lg:col-start-2">
        <StatusBar
          room={room}
          game={game}
          pick={pick}
          onCancel={() => setChosen(null)}
          onShowResults={finished && !resultsOpen ? () => setResultsOpen(true) : null}
          onOpenMenu={() => setMenuOpen(true)}
        />
      </div>

      <div className="p-1.5 lg:hidden">
        <PlayerChips room={room} game={game} onOpen={setShownPlayer} />
      </div>

      <aside className="hidden min-h-0 flex-col gap-3 border-r bg-background p-3 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:flex">
        <div>
          <p className="text-lg leading-tight font-extrabold tracking-tight">{t.games.batik.name}</p>
          <div className="-mx-2 mt-1">{menu}</div>
        </div>
        <div className="-m-1 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-1">
          <Rivals room={room} game={game} />
          <Panel title={t.game.activity}>
            <Activity game={game} seats={room.seats} />
          </Panel>
        </div>
      </aside>

      <div className="flex min-h-0 flex-col overflow-y-auto bg-[#eeddc2] lg:col-start-2 lg:row-start-2 dark:bg-[#241a19]">
        <div className="m-auto flex w-full flex-col gap-3 px-2 py-3 sm:gap-4 lg:gap-5 lg:px-6">
          <Trays game={game} pick={pick} onPick={onPick} />
          <Table game={game} pick={pick} onPick={onPick} />
          <section
            aria-label={t.batik.screen.yourCloth}
            className="mx-auto flex w-fit max-w-full flex-col gap-2 rounded-2xl bg-card p-2.5 shadow-sm sm:p-4"
          >
            <h2 className="flex items-center gap-2">
              <PlayerBadge {...seat} className="size-6 text-xs" />
              <span className="text-sm font-extrabold">{t.batik.screen.yourCloth}</span>
              <span className="ml-auto flex items-baseline gap-2">
                <RoundPoints game={game} player={me} />
                <span className="text-lg leading-none font-extrabold tabular-nums">{game.players[me]!.points}</span>
                <span className="text-xs font-semibold text-muted-foreground">{t.game.points}</span>
              </span>
            </h2>
            <PlayerBoard
              player={game.players[me]!}
              sewn={justSewn(game).find(({ player }) => player === me)}
              placing={placing}
              className="[--patch:clamp(1.45rem,7.9vw,2.5rem)] lg:[--patch:2.5rem] tall:lg:[--patch:3rem]"
            />
          </section>
        </div>
      </div>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="bottom" closeLabel={t.close} className="max-h-[75dvh] gap-0 rounded-t-xl">
          <SheetHeader>
            <SheetTitle className="font-extrabold">{t.games.batik.name}</SheetTitle>
          </SheetHeader>
          <div className="flex min-h-0 flex-col gap-3 px-4 pb-5">
            <div className="-ml-2">{menu}</div>
            <Panel title={t.game.activity} className="min-h-0">
              <div className="min-h-0 overflow-y-auto">
                <Activity game={game} seats={room.seats} />
              </div>
            </Panel>
          </div>
        </SheetContent>
      </Sheet>

      {shownPlayer !== null && (
        <PlayerDialog room={room} game={game} player={shownPlayer} onClose={() => setShownPlayer(null)} />
      )}
      {game.results && (
        <Results room={room} game={game} results={game.results} open={resultsOpen} onOpenChange={setResultsOpen} />
      )}
    </main>
  );
}
