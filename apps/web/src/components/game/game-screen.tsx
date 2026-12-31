"use client";

import {
  getMap,
  isRouteOpen,
  paymentOptions,
  stationPrice,
  type GameView,
  type Payment,
  type RoomView,
} from "@kj/game";
import { LogOutIcon, TicketIcon } from "lucide-react";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { LanguageToggle } from "@/components/language-toggle";
import { RulesDialog } from "@/components/rules-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useGameSounds } from "@/hooks/use-game-sounds";
import { gameClient } from "@/lib/game-client";
import { useI18n } from "@/lib/i18n";
import { playerColor } from "@/lib/palette";
import { BuildStationButton, DrawTicketsButton, StationHall } from "./action-buttons";
import { Activity } from "./activity";
import { Board } from "./board";
import { Hand } from "./hand";
import { Market } from "./market";
import { Players } from "./players";
import { Results } from "./results";
import { RouteDialog } from "./route-dialog";
import { SceneToggle } from "./scene-toggle";
import { SoundToggle } from "./sound-toggle";
import { StationDialog } from "./station-dialog";
import { StatusBar } from "./status-bar";
import { TicketDialog } from "./ticket-dialog";
import { ownTickets, Tickets } from "./tickets";
import { TunnelDialog, type TunnelEvent } from "./tunnel-dialog";

export function GameScreen({
  room,
  game,
  onLeave,
}: {
  room: RoomView;
  game: GameView;
  onLeave: () => void;
}) {
  const { t } = useI18n();
  const [routeId, setRouteId] = useState<string | null>(null);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [ticketsOpen, setTicketsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  // Which offer or result was put aside to look at the map.
  const [minimized, setMinimized] = useState<string | null>(null);

  /** Where the card that you took last lay on the screen. */
  const [drawnFrom, setDrawnFrom] = useState<DOMRect | null>(null);
  // Choosing a place for a station ends by itself when that turn is over.
  const [stationTurn, setStationTurn] = useState<number | null>(null);
  const [stationCity, setStationCity] = useState<string | null>(null);
  /** Whether the map points out your own routes. It hides what you can claim or build. */
  const [networkShown, setNetworkShown] = useState(false);
  // The last tunnel of yours that you have dealt with. A reload does not bring old ones back.
  const [seenTunnel, setSeenTunnel] = useState(() => game.log.at(-1)?.seq ?? 0);

  useGameSounds(game, room.seats[game.you.index]!.autoplay);

  const { offer } = game.you;
  const offerKey = offer?.ticketIds.join() ?? null;
  const showResults = game.results !== null;

  const myTurn = game.phase === "playing" && game.current === game.you.index;
  const canDraw = myTurn && !offer && !game.attempt;
  const deciding = myTurn && game.attempt !== null;
  const tunnel = game.log.findLast(
    (event): event is TunnelEvent => event.type === "tunnel" && event.player === game.you.index,
  );
  const showTunnel = tunnel && (deciding || tunnel.seq > seenTunnel);
  const canStartAction = canDraw && !game.drewCard;
  const canDrawTickets = canStartAction && game.ticketDeckCount > 0;

  const { stationsLeft } = game.players[game.you.index]!;
  const canBuildStation =
    canStartAction &&
    stationsLeft > 0 &&
    paymentOptions(game.you.hand, stationPrice(stationsLeft)).length > 0;
  const choosingCity = canBuildStation && stationTurn === game.turn;

  const claimable = useMemo(() => claimableRoutes(game), [game]);
  const tickets = useMemo(() => ownTickets(game), [game]);
  const destinations = useMemo(
    () => new Set(tickets.filter((ticket) => !ticket.done).flatMap(({ a, b }) => [a, b])),
    [tickets],
  );
  // Taken from the map so that it stays the same object between updates: the board
  // moves to a ticket when it changes, and must not fight the player's own panning.
  const focus = (focusId && getMap(game.mapId).ticket.get(focusId)) || null;
  const nothingToDo =
    canStartAction &&
    game.drawableCount === 0 &&
    game.ticketDeckCount === 0 &&
    claimable.size === 0 &&
    game.market.every((card) => !card);

  const selectRoute = useCallback((id: string) => setRouteId(id), []);

  useEffect(() => {
    if (!myTurn) return;
    const title = document.title;
    document.title = `${t.game.yourTurn}! – ${t.appName}`;
    return () => void (document.title = title);
  }, [myTurn, t]);

  const claim = (payment: Payment) => {
    if (routeId) gameClient.act({ type: "claimRoute", routeId, payment });
    setRouteId(null);
  };
  const drawTickets = () => {
    setTicketsOpen(false);
    gameClient.act({ type: "drawTickets" });
  };

  const closeStation = () => {
    setStationTurn(null);
    setStationCity(null);
  };

  const stationButtonProps = {
    disabled: !canBuildStation,
    "aria-pressed": choosingCity,
    "aria-label":
      stationsLeft > 0
        ? t.station.buildLabel(stationsLeft, stationPrice(stationsLeft).length)
        : t.errors.noStations,
    onClick: () => {
      setFocusId(null);
      setNetworkShown(false);
      setStationTurn(choosingCity ? null : game.turn);
    },
  };
  const ownColor = playerColor(room.seats[game.you.index]!.color);
  const drawTicketsButton = (
    <DrawTicketsButton
      count={game.ticketDeckCount}
      disabled={!canDrawTickets}
      onClick={drawTickets}
    />
  );
  const market = (
    <Market
      view={game}
      canDraw={canDraw}
      onDrawMarket={(index, from) => {
        setDrawnFrom(from);
        gameClient.act({ type: "drawMarket", index });
      }}
      onDrawDeck={(from) => {
        setDrawnFrom(from);
        gameClient.act({ type: "drawDeck" });
      }}
    />
  );
  const menu = (
    <div className="flex items-center gap-1">
      <LanguageToggle />
      <SoundToggle />
      <RulesDialog compact />
      <Button
        variant="ghost"
        size="icon"
        className="size-10"
        aria-label={t.game.leave}
        title={t.game.leave}
        onClick={() => (showResults ? onLeave() : setLeaving(true))}
      >
        <LogOutIcon className="size-4.5" />
      </Button>
    </div>
  );

  return (
    <main className="grid h-dvh grid-cols-[minmax(0,1fr)] grid-rows-[auto_auto_minmax(0,1fr)_auto] pb-[env(safe-area-inset-bottom)] lg:grid-cols-[15.5rem_minmax(0,1fr)_17.5rem] lg:grid-rows-[auto_minmax(0,1fr)_auto]">
      <div className="border-b lg:col-start-2">
        <StatusBar
          room={room}
          canClaim={claimable.size > 0 && !networkShown}
          onReopenTickets={offer && minimized === offerKey ? () => setMinimized(null) : null}
          onShowResults={showResults && minimized === "results" ? () => setMinimized(null) : null}
          onCancelStation={choosingCity ? closeStation : null}
          onOpenMenu={() => setMenuOpen(true)}
        />
      </div>

      <aside className="min-h-0 bg-background p-1.5 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:flex lg:flex-col lg:gap-4 lg:border-r lg:p-3">
        <div className="hidden lg:block">
          <p className="text-lg leading-tight font-extrabold tracking-tight">{t.appName}</p>
          <div className="-ml-2 mt-1">{menu}</div>
          <div className="mt-1">
            <SceneToggle />
          </div>
        </div>
        <Players room={room} view={game} />
        <Panel title={t.game.activity} className="hidden min-h-0 flex-1 lg:flex">
          <div className="min-h-0 overflow-y-auto">
            <Activity view={game} seats={room.seats} />
          </div>
        </Panel>
      </aside>

      <div className="relative min-h-0 lg:col-start-2 lg:row-start-2">
        <Board
          view={game}
          seats={room.seats}
          claimable={claimable}
          destinations={destinations}
          focus={focus}
          selectedRoute={routeId}
          onSelectRoute={selectRoute}
          onSelectCity={choosingCity ? setStationCity : null}
          network={{
            player: game.you.index,
            shown: networkShown,
            onToggle: () => {
              closeStation();
              setNetworkShown(!networkShown);
            },
          }}
          action={
            game.stations && (
              <button
                type="button"
                {...stationButtonProps}
                className="group relative grid size-10.5 place-items-center rounded-lg border bg-card shadow-sm outline-none focus-visible:ring-3 focus-visible:ring-ring aria-pressed:bg-primary lg:hidden"
              >
                <StationHall color={ownColor} className="h-8 group-disabled:opacity-45" />
                <span className="absolute -top-1.5 -left-1.5 grid size-4.5 place-items-center rounded-full bg-primary text-[11px] leading-none font-extrabold text-primary-foreground tabular-nums ring-2 ring-white">
                  {stationsLeft}
                </span>
              </button>
            )
          }
        />
        {nothingToDo && (
          <Button
            className="absolute bottom-3 left-3 h-11 px-4 font-bold shadow"
            onClick={() => gameClient.act({ type: "pass" })}
          >
            {t.game.pass}
          </Button>
        )}
      </div>

      <aside className="hidden min-h-0 flex-col gap-4 border-l bg-background p-3 lg:col-start-3 lg:row-span-3 lg:row-start-1 lg:flex">
        <Panel title={t.game.market}>{market}</Panel>
        <div className="flex flex-col gap-3.5">
          {drawTicketsButton}
          {game.stations && (
            <BuildStationButton left={stationsLeft} color={ownColor} {...stationButtonProps} />
          )}
        </div>
        <Panel title={t.game.yourTickets} className="min-h-0 flex-1">
          <div className="-m-1 min-h-0 overflow-y-auto p-1">
            <Tickets view={game} focus={focusId} onFocus={setFocusId} />
          </div>
        </Panel>
      </aside>

      <section className="flex flex-col gap-1.5 border-t bg-background p-1.5 lg:col-span-2 lg:col-start-1 lg:row-start-3 lg:p-3">
        <div className="flex gap-1.5 lg:hidden">
          <div className="flex-1">{market}</div>
          <Button
            variant="outline"
            className="h-auto w-14 flex-col gap-0 px-1 text-xs font-bold"
            onClick={() => setTicketsOpen(true)}
            aria-label={t.game.yourTickets}
          >
            <TicketIcon className="size-4.5" />
            {tickets.filter((ticket) => ticket.done).length}/{tickets.length}
          </Button>
        </div>
        <Hand hand={game.you.hand} drawnFrom={drawnFrom} />
      </section>

      <Sheet open={ticketsOpen} onOpenChange={setTicketsOpen}>
        <SheetContent side="bottom" closeLabel={t.close} className="max-h-[75dvh] gap-0 rounded-t-xl">
          <SheetHeader>
            <SheetTitle className="font-extrabold">{t.game.yourTickets}</SheetTitle>
          </SheetHeader>
          <div className="flex min-h-0 flex-col gap-3 px-4 pb-5">
            <div className="-m-1 min-h-0 overflow-y-auto p-1">
              <Tickets
                view={game}
                focus={focusId}
                onFocus={(id) => {
                  setFocusId(id);
                  setTicketsOpen(false);
                }}
              />
            </div>
            {drawTicketsButton}
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="bottom" closeLabel={t.close} className="max-h-[75dvh] gap-0 rounded-t-xl">
          <SheetHeader>
            <SheetTitle className="font-extrabold">{t.appName}</SheetTitle>
          </SheetHeader>
          <div className="flex min-h-0 flex-col gap-3 px-4 pb-5">
            <div className="-ml-2">{menu}</div>
            <Panel title={t.scene.title}>
              <SceneToggle />
            </Panel>
            <Panel title={t.game.activity} className="min-h-0">
              <div className="min-h-0 overflow-y-auto">
                <Activity view={game} seats={room.seats} />
              </div>
            </Panel>
          </div>
        </SheetContent>
      </Sheet>

      {routeId && (
        <RouteDialog
          view={game}
          seats={room.seats}
          routeId={routeId}
          onClose={() => setRouteId(null)}
          onClaim={claim}
        />
      )}
      {choosingCity && stationCity && (
        <StationDialog
          view={game}
          seats={room.seats}
          cityId={stationCity}
          onClose={() => setStationCity(null)}
          onBuild={(payment) => {
            gameClient.act({ type: "buildStation", cityId: stationCity, payment });
            closeStation();
          }}
        />
      )}
      {showTunnel && (
        <TunnelDialog
          key={tunnel.seq}
          view={game}
          event={tunnel}
          deciding={deciding}
          onPay={(payment) => {
            setSeenTunnel(tunnel.seq);
            gameClient.act({ type: "payTunnel", payment });
          }}
          onLeave={() => {
            setSeenTunnel(tunnel.seq);
            gameClient.act({ type: "leaveTunnel" });
          }}
          onClose={() => setSeenTunnel(tunnel.seq)}
        />
      )}
      {offer && (
        <TicketDialog
          key={offerKey}
          mapId={game.mapId}
          offer={offer}
          open={minimized !== offerKey}
          onOpenChange={(open) => setMinimized(open ? null : offerKey)}
          onKeep={(ticketIds) => gameClient.act({ type: "keepTickets", ticketIds })}
        />
      )}
      {game.results && (
        <Results
          room={room}
          mapId={game.mapId}
          results={game.results}
          youIndex={game.you.index}
          open={minimized !== "results"}
          onOpenChange={(open) => setMinimized(open ? null : "results")}
        />
      )}
      <Dialog open={leaving} onOpenChange={setLeaving}>
        <DialogContent closeLabel={t.close}>
          <DialogHeader>
            <DialogTitle className="text-lg font-extrabold">{t.game.leaveTitle}</DialogTitle>
            <DialogDescription>{t.game.leaveBody}</DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button variant="outline" className="h-10 px-4" onClick={() => setLeaving(false)}>
              {t.cancel}
            </Button>
            <Button variant="destructive" className="h-10 px-4 font-bold" onClick={onLeave}>
              {t.game.leaveConfirm}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
}

function Panel({
  title,
  className = "",
  children,
}: {
  title: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={`flex flex-col gap-2 ${className}`}>
      <h2 className="text-sm font-extrabold">{title}</h2>
      {children}
    </section>
  );
}

function claimableRoutes(game: GameView): Set<string> {
  const { index, hand, offer } = game.you;
  if (game.phase !== "playing" || game.current !== index) return new Set();
  if (game.drewCard || game.attempt || offer) return new Set();
  const map = getMap(game.mapId);
  const { trains } = game.players[index]!;
  return new Set(
    map.routes
      .filter(
        (route) =>
          route.length <= trains &&
          isRouteOpen(map, game.owners, game.players.length, index, route) &&
          paymentOptions(hand, route).length > 0,
      )
      .map((route) => route.id),
  );
}
