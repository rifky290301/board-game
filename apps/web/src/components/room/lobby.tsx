"use client";

import {
  BOT_LEVELS,
  MAX_PLAYERS,
  MIN_PLAYERS,
  TURN_SECONDS,
  type RoomView,
} from "@kj/game";
import { LinkIcon, LogOutIcon, PlusIcon, Share2Icon, XIcon } from "lucide-react";
import { useId } from "react";
import { toast } from "sonner";
import { PlayerBadge } from "@/components/game/player-badge";
import { LanguageToggle } from "@/components/language-toggle";
import { MapPicker } from "@/components/map-picker";
import { RulesDialog } from "@/components/rules-dialog";
import { SceneToggle } from "@/components/scene-toggle";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { gameClient } from "@/lib/game-client";
import { useI18n } from "@/lib/i18n";

export function Lobby({ room, onLeave }: { room: RoomView; onLeave: () => void }) {
  const { t } = useI18n();
  const host = room.seats.find((seat) => seat.id === room.hostId);
  const youHost = room.hostId === room.youId;
  const full = room.seats.length >= MAX_PLAYERS;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success(t.lobby.copied);
    } catch {
      toast.error(t.lobby.copyFailed);
    }
  };
  const share = async () => {
    const text = t.lobby.shareText(room.code);
    // Not every browser can share; closing the share sheet is not an error.
    if (!navigator.share) return copyLink();
    await navigator.share({ title: t.appName, text, url: window.location.href }).catch(() => {});
  };

  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col gap-6 px-4 py-4">
      <header className="flex items-center justify-between">
        <Button variant="ghost" className="-ml-2 h-10 px-2 font-bold" onClick={onLeave}>
          <LogOutIcon className="size-4.5" />
          {t.lobby.leave}
        </Button>
        <div className="flex items-center">
          <LanguageToggle />
          <SceneToggle />
          <RulesDialog compact />
        </div>
      </header>

      <section className="rounded-xl bg-primary p-5 text-primary-foreground">
        <h1 className="font-bold">{t.lobby.code}</h1>
        <p className="mt-1 text-5xl font-extrabold tracking-[0.12em]">{room.code}</p>
        <div className="mt-4 flex gap-2">
          <Button variant="secondary" className="h-11 flex-1 font-bold" onClick={copyLink}>
            <LinkIcon />
            {t.lobby.copyLink}
          </Button>
          <Button variant="secondary" className="h-11 px-4 font-bold" onClick={share}>
            <Share2Icon />
            {t.lobby.share}
          </Button>
        </div>
      </section>

      <section>
        <h2 className="font-extrabold">{t.lobby.players(room.seats.length)}</h2>
        <ul className="mt-2 divide-y rounded-xl border bg-card">
          {room.seats.map((seat) => (
            <li key={seat.id} className="flex min-h-14 items-center gap-3 px-3">
              <PlayerBadge {...seat} className="size-8" />
              <div className="min-w-0 flex-1 leading-tight">
                <p className="truncate font-bold">
                  {seat.name}
                  {seat.id === room.youId && (
                    <span className="font-medium text-muted-foreground"> ({t.lobby.you})</span>
                  )}
                </p>
                <p className="text-sm text-muted-foreground">
                  {seat.bot
                    ? t.lobby.bot(t.botLevels[seat.bot])
                    : !seat.connected
                      ? t.lobby.offline
                      : seat.id === room.hostId && t.lobby.host}
                </p>
              </div>
              {youHost && seat.id !== room.youId && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-11"
                  aria-label={t.lobby.remove(seat.name)}
                  title={t.lobby.remove(seat.name)}
                  onClick={() => gameClient.send({ type: "removeSeat", seatId: seat.id })}
                >
                  <XIcon />
                </Button>
              )}
            </li>
          ))}
        </ul>
        {youHost && !full && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="mr-auto text-sm font-bold">{t.lobby.addBot}</span>
            {BOT_LEVELS.map((level) => (
              <Button
                key={level}
                variant="outline"
                className="h-10 bg-card px-3 font-bold"
                aria-label={`${t.lobby.addBot}: ${t.botLevels[level]}`}
                onClick={() => gameClient.send({ type: "addBot", level })}
              >
                <PlusIcon />
                {t.botLevels[level]}
              </Button>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-2 font-extrabold">{t.maps.title}</h2>
        <MapPicker
          value={room.mapId}
          onChange={youHost ? (mapId) => gameClient.send({ type: "setMap", mapId }) : null}
        />
      </section>

      <section>
        <h2 id="turn-time" className="font-extrabold">
          {t.lobby.turnTime}
        </h2>
        {youHost ? (
          <ToggleGroup
            aria-labelledby="turn-time"
            variant="outline"
            spacing={1}
            className="mt-2 grid w-full grid-cols-5"
            value={[String(room.turnSeconds)]}
            onValueChange={([value]) => {
              const seconds = TURN_SECONDS.find((s) => String(s) === value);
              if (seconds !== undefined) gameClient.send({ type: "setTurnSeconds", seconds });
            }}
          >
            {TURN_SECONDS.map((seconds) => (
              <ToggleGroupItem
                key={seconds}
                value={String(seconds)}
                className="h-11 bg-card px-1 font-bold aria-pressed:bg-primary aria-pressed:text-primary-foreground"
              >
                {t.lobby.seconds(seconds)}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        ) : (
          <p className="mt-1">{t.lobby.seconds(room.turnSeconds)}</p>
        )}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="font-extrabold">{t.extraRules}</h2>
        <ExtraRule
          name={t.tunnel.name}
          hint={t.maps[room.mapId].tunnels}
          enabled={room.tunnels}
          onChange={youHost ? (enabled) => gameClient.send({ type: "setTunnels", enabled }) : null}
        />
        <ExtraRule
          name={t.station.name}
          hint={t.station.hint}
          enabled={room.stations}
          onChange={youHost ? (enabled) => gameClient.send({ type: "setStations", enabled }) : null}
        />
      </section>

      <footer className="sticky bottom-0 -mx-4 mt-auto bg-background px-4 py-3">
        {!youHost ? (
          <p className="text-center font-semibold">{t.lobby.waitHost(host?.name ?? "")}</p>
        ) : room.seats.length < MIN_PLAYERS ? (
          <p className="text-center font-semibold">{t.lobby.needPlayers}</p>
        ) : (
          <Button
            className="h-13 w-full text-base font-extrabold"
            onClick={() => gameClient.send({ type: "start" })}
          >
            {t.lobby.start}
          </Button>
        )}
      </footer>
    </main>
  );
}

function ExtraRule({
  name,
  hint,
  enabled,
  onChange,
}: {
  name: string;
  hint: string;
  enabled: boolean;
  /** null for guests, who can only see the setting. */
  onChange: ((enabled: boolean) => void) | null;
}) {
  const { t } = useI18n();
  const id = useId();
  return (
    <div className="flex items-center gap-4">
      <div className="flex-1">
        <h3 id={id} className="font-bold">
          {name}
        </h3>
        <p id={`${id}-hint`} className="text-sm text-pretty text-muted-foreground">
          {hint}
        </p>
      </div>
      {onChange ? (
        <ToggleGroup
          aria-labelledby={id}
          aria-describedby={`${id}-hint`}
          variant="outline"
          spacing={1}
          className="grid w-36 shrink-0 grid-cols-2"
          value={[enabled ? "on" : "off"]}
          onValueChange={([value]) => {
            if (value) onChange(value === "on");
          }}
        >
          {(["off", "on"] as const).map((value) => (
            <ToggleGroupItem
              key={value}
              value={value}
              className="h-11 bg-card px-1 font-bold aria-pressed:bg-primary aria-pressed:text-primary-foreground"
            >
              {t[value]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      ) : (
        <p className="shrink-0 font-bold">{enabled ? t.on : t.off}</p>
      )}
    </div>
  );
}
