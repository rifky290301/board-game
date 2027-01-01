"use client";

import type { RoomView } from "@kj/game";
import {
  canAfford,
  COSTS,
  mapOf,
  openSpots,
  PIECES,
  placesFor,
  rainTiles,
  suggestHelp,
  victimsAt,
  type GameView,
  type Goods,
  type Piece,
} from "@kj/game/island";
import { useEffect, useState } from "react";
import { GameMenu } from "@/components/game/game-menu";
import { Panel } from "@/components/game/panel";
import { PlayerBadge } from "@/components/player-badge";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { gameClient } from "@/lib/game-client";
import { useI18n } from "@/lib/i18n";
import { playerColor } from "@/lib/palette";
import { useScene } from "@/lib/scene";
import { Actions } from "./actions";
import { Activity } from "./activity";
import { CoastScene } from "./art/coast-scene";
import { Board, type Targets } from "./board";
import { DealCard } from "./deal-card";
import { DiceThrow } from "./dice-throw";
import { DropDialog } from "./drop-dialog";
import { HallButton, HallDialog } from "./hall";
import { Hand } from "./hand";
import { HelpPicker } from "./help-picker";
import { Players } from "./players";
import { Results } from "./results";
import { RulesDialog } from "./rules-dialog";
import { StatusBar } from "./status-bar";
import { TradeDialog } from "./trade-dialog";
import { useGameSounds } from "./use-game-sounds";
import { useRoll } from "./use-roll";

/** The first half of a choice on the map. */
type Draft =
  | { type: "settle"; spot: number }
  | { type: "build"; piece: Piece; help?: Goods }
  | { type: "rains" }
  | { type: "boars"; tile: number };

export function GameScreen({
  room,
  game: latest,
  onLeave,
}: {
  room: RoomView<"island">;
  game: GameView;
  onLeave: () => void;
}) {
  const { t } = useI18n();
  const r = t.island;
  const { scene } = useScene();
  const { shown: game, roll, rolling } = useRoll(latest);
  // A choice belongs to one moment of the game, and ends by itself when that has passed.
  const moment = `${game.phase}:${game.turn}`;
  const [saved, setSaved] = useState<{ moment: string; draft: Draft } | null>(null);
  const draft = saved?.moment === moment ? saved.draft : null;
  const setDraft = (next: Draft | null) => setSaved(next && { moment, draft: next });
  const [tradeTurn, setTradeTurn] = useState<number | null>(null);
  const [hallOpen, setHallOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [resultsHidden, setResultsHidden] = useState(false);

  const { phase, you } = game;
  const map = mapOf(game);
  useGameSounds(latest, room.seats[you.index]!.autoplay);

  const myTurn = phase !== "finished" && game.current === you.index;
  const trading = myTurn && phase === "trade" && !game.deal;
  const color = playerColor(room.seats[you.index]!.color);
  const buildable = trading
    ? PIECES.filter((piece) => canAfford(you.hand, piece, game.helping) && placesFor(game, you.index, piece).length > 0)
    : [];
  const building = draft?.type === "build" && buildable.includes(draft.piece) ? draft.piece : null;
  const help =
    building && game.helping
      ? ((draft?.type === "build" && draft.help) || suggestHelp(you.hand, COSTS[building]))
      : null;
  const victims = draft?.type === "boars" ? victimsAt(game, draft.tile, you.index, game.handSizes) : [];

  useEffect(() => {
    if (!myTurn) return;
    const title = document.title;
    document.title = `${t.game.yourTurn}! – ${t.games.island.name}`;
    return () => void (document.title = title);
  }, [myTurn, t]);

  const sendBoars = (tile: number, victim: number | null) => {
    setDraft(null);
    gameClient.act({ type: "moveBoars", tile, victim });
  };

  const chooseTargets = (): { targets: Targets; hint: string } | null => {
    if (!myTurn) return null;
    if (phase === "settle") {
      if (draft?.type !== "settle") {
        const onPick = (spot: number) => setDraft({ type: "settle", spot });
        return { hint: r.hints.settle, targets: { kind: "spot", ids: openSpots(game), label: r.map.spot, onPick } };
      }
      const { spot } = draft;
      const onPick = (path: number) => {
        setDraft(null);
        gameClient.act({ type: "settle", spot, path });
      };
      return { hint: r.hints.firstRoad, targets: { kind: "path", ids: map.spots[spot]!.paths, label: r.map.path, onPick } };
    }
    if (phase === "boars") {
      const onPick = (tile: number) => {
        const owners = victimsAt(game, tile, you.index, game.handSizes);
        if (owners.length > 1) setDraft({ type: "boars", tile });
        else sendBoars(tile, owners[0] ?? null);
      };
      const ids = map.tiles.flatMap(({ id }) => (id === game.boars ? [] : [id]));
      return { hint: r.hints.boars, targets: { kind: "tile", ids, label: r.map.tile, onPick } };
    }
    if (trading && draft?.type === "rains") {
      const onPick = (tile: number) => {
        setDraft(null);
        gameClient.act({ type: "playCard", card: "rains", tile });
      };
      return { hint: r.hints.rains, targets: { kind: "tile", ids: rainTiles(game, you.index), label: r.map.tile, onPick } };
    }
    if (!building) return null;
    const onPick = (at: number) => {
      setDraft(null);
      gameClient.act({ type: "build", piece: building, at, ...(help && { help }) });
    };
    return {
      hint: r.hints.build(r.pieces[building]),
      targets: {
        kind: building === "road" ? "path" : "spot",
        ids: placesFor(game, you.index, building),
        label: r.pieces[building],
        onPick,
      },
    };
  };
  const choice = chooseTargets();

  const hint = () => {
    if (rolling) return r.hints.rolling;
    if (choice) return choice.hint;
    if (phase === "drop") return game.toDrop[you.index]! > 0 ? null : r.hints.waitDrop;
    if (game.deal) return myTurn ? r.hints.waitAnswers : null;
    if (myTurn && phase === "roll") return r.hints.roll;
    if (!trading) return null;
    return game.helping ? r.hints.helping : game.wind ? r.hints.wind : r.hints.trade;
  };

  const menu = <GameMenu rules={<RulesDialog compact />} finished={phase === "finished"} onLeave={onLeave} />;
  const activity = (
    <div className="min-h-0 overflow-y-auto">
      <Activity view={game} seats={room.seats} />
    </div>
  );

  return (
    <main className="grid h-dvh grid-cols-[minmax(0,1fr)] grid-rows-[auto_auto_minmax(0,1fr)_auto] pb-[env(safe-area-inset-bottom)] lg:grid-cols-[16rem_minmax(0,1fr)] lg:grid-rows-[auto_minmax(0,1fr)_auto]">
      <div className="border-b lg:col-start-2">
        <StatusBar room={room} game={game} hint={hint()} onOpenMenu={() => setMenuOpen(true)}>
          {draft && (
            <Button variant="secondary" className="h-9 px-3 font-bold" onClick={() => setDraft(null)}>
              {t.cancel}
            </Button>
          )}
          {game.results && resultsHidden && (
            <Button className="h-9 px-3 font-bold" onClick={() => setResultsHidden(false)}>
              {t.game.showResults}
            </Button>
          )}
        </StatusBar>
      </div>

      <aside className="min-h-0 bg-[#f6ead0] p-1.5 lg:col-start-1 lg:row-span-3 lg:row-start-1 lg:flex lg:flex-col lg:gap-3 lg:border-r lg:p-3 dark:bg-background">
        <div className="hidden lg:block">
          <div className="relative -mx-3 -mt-3 h-24 tall:h-30">
            <CoastScene night={scene === "night"} className="size-full" />
            {/* The name hangs on two ropes. */}
            <div className="absolute top-0 left-3 flex flex-col items-center">
              <span className="flex h-3 w-24 justify-between tall:h-4" aria-hidden>
                <span className="w-0.5 bg-[#7a4526]" />
                <span className="w-0.5 bg-[#7a4526]" />
              </span>
              <p className="rounded-md border-2 border-[#5e3a20] bg-[#8a4f2b] px-3 py-1 text-lg leading-tight font-extrabold tracking-tight text-[#fff6e0] shadow-md">
                {t.games.island.name}
              </p>
            </div>
          </div>
          <div className="-mx-2 mt-1">{menu}</div>
        </div>
        <Players room={room} view={game} />
        <Panel title={t.game.activity} className="hidden min-h-0 flex-1 lg:flex">
          {activity}
        </Panel>
      </aside>

      <div className="relative min-h-0 lg:col-start-2 lg:row-start-2">
        <Board
          key={game.land.map}
          view={game}
          seats={room.seats}
          targets={choice?.targets ?? null}
          chosenSpot={draft?.type === "settle" ? draft.spot : null}
        />
        <HallButton view={game} active={trading} onOpen={() => setHallOpen(true)} />
        {building && help && (
          <HelpPicker
            piece={building}
            hand={you.hand}
            help={help}
            onChange={(next) => setDraft({ type: "build", piece: building, help: next })}
          />
        )}
        {roll && <DiceThrow key={roll.seq} roll={roll} you={you.index} rolling={rolling} />}
        <DealCard view={game} seats={room.seats} />
        {draft?.type === "boars" && victims.length > 0 && (
          <section className="absolute inset-x-2 bottom-2 z-10 mx-auto flex max-w-md animate-deal flex-col gap-2 rounded-xl border-2 border-primary bg-card p-3 shadow-lg">
            <h2 className="font-extrabold">{r.chooseVictim}</h2>
            {victims.map((victim) => {
              const seat = room.seats[victim]!;
              return (
                <Button
                  key={seat.id}
                  variant="outline"
                  className="h-11 justify-start gap-2.5 px-3 font-bold"
                  onClick={() => sendBoars(draft.tile, victim)}
                >
                  <PlayerBadge {...seat} className="size-6 text-xs" />
                  <span className="min-w-0 flex-1 truncate text-left">{seat.name}</span>
                  <span className="text-muted-foreground">
                    {game.placed[victim]!.includes("nightWatch") ? r.watched : r.goodsCount(game.handSizes[victim]!)}
                  </span>
                </Button>
              );
            })}
          </section>
        )}
      </div>

      {/* A wooden table for the cards. */}
      <section
        className="flex flex-col gap-2 border-t-4 border-[#6b4324] px-2 pt-2.5 pb-2 [--wood:#a06d42] lg:col-start-2 lg:row-start-3 lg:flex-row lg:justify-between lg:gap-5 lg:px-4 lg:pt-4 lg:pb-3 dark:border-[#1d130d] dark:[--wood:#46311f]"
        style={{
          background:
            "repeating-linear-gradient(0deg, color-mix(in oklab, var(--wood) 84%, #000) 0 2px, var(--wood) 2px 31px)",
        }}
      >
        <Hand hand={you.hand} />
        <Actions
          color={color}
          hand={you.hand}
          helping={game.helping}
          buildable={buildable}
          building={building}
          canTrade={trading}
          beforeRoll={myTurn && phase === "roll"}
          canRoll={!rolling}
          canEnd={trading}
          onBuild={(piece) => setDraft(piece === building ? null : { type: "build", piece })}
          onTrade={() => {
            setDraft(null);
            setTradeTurn(game.turn);
          }}
          onRoll={() => gameClient.act({ type: "roll" })}
          onEnd={() => gameClient.act({ type: "endTurn" })}
        />
      </section>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="bottom" closeLabel={t.close} className="max-h-[75dvh] gap-0 rounded-t-xl">
          <SheetHeader>
            <SheetTitle className="font-extrabold">{t.games.island.name}</SheetTitle>
          </SheetHeader>
          <div className="flex min-h-0 flex-col gap-3 px-4 pb-5">
            <div className="-ml-2">{menu}</div>
            <Panel title={t.game.activity} className="min-h-0">
              {activity}
            </Panel>
          </div>
        </SheetContent>
      </Sheet>

      {hallOpen && (
        <HallDialog view={game} active={trading} onRain={() => setDraft({ type: "rains" })} onClose={() => setHallOpen(false)} />
      )}
      {trading && tradeTurn === game.turn && <TradeDialog view={game} onClose={() => setTradeTurn(null)} />}
      {phase === "drop" && game.toDrop[you.index]! > 0 && <DropDialog key={game.turn} view={game} />}
      {game.results && (
        <Results
          room={room}
          results={game.results}
          youIndex={you.index}
          open={!resultsHidden}
          onOpenChange={(open) => setResultsHidden(!open)}
        />
      )}
    </main>
  );
}
