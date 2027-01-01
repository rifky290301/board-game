"use client";

import { BOT_LEVELS, type BotLevel, type GameId } from "@kj/game";
import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BackToRoom } from "@/components/home/back-to-room";
import { LanguageToggle } from "@/components/language-toggle";
import { NameField } from "@/components/room/name-field";
import { SceneToggle } from "@/components/scene-toggle";
import { Button, buttonVariants } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { GameRules, PLAYER_LIMITS } from "@/games";
import {
  gameWith,
  SETUP_SETTINGS,
  SetupBotOptions,
  SetupOptions,
  SetupShowcase,
  taglineOf,
} from "@/games/setup";
import { useErrorToasts } from "@/hooks/use-error-toasts";
import { usePlayerName } from "@/hooks/use-player-name";
import { gameClient, useGameClient } from "@/lib/game-client";
import { useI18n } from "@/lib/i18n";

/** Where you start one game: with friends in a room, or right away against bots. */
export function SetupScreen({ gameId }: { gameId: GameId }) {
  const { t } = useI18n();
  const router = useRouter();
  const { room, connection } = useGameClient();
  const player = usePlayerName();
  const [settings, setSettings] = useState(SETUP_SETTINGS);
  const [bots, setBots] = useState(2);
  const [level, setLevel] = useState<BotLevel>("medium");
  /** The room we were in when the page opened; entering another one navigates. */
  const entering = useRef(false);
  useErrorToasts();
  useEffect(() => gameClient.onError(() => void (entering.current = false)), []);

  const roomCode = room?.code;
  useEffect(() => {
    if (!roomCode || !entering.current) return;
    entering.current = false;
    router.push(`/room/${roomCode}`);
  }, [roomCode, router]);

  const enter = (message: (name: string) => Parameters<typeof gameClient.send>[0]) =>
    player.withName((name) => {
      entering.current = true;
      gameClient.send(message(name));
    });

  const limits = PLAYER_LIMITS[gameId];
  // You take one seat yourself.
  const botCounts = Array.from({ length: limits.max - limits.min + 1 }, (_, i) => limits.min - 1 + i);
  const botCount = Math.min(Math.max(bots, limits.min - 1), limits.max - 1);

  return (
    <div className="lg:grid lg:h-dvh lg:grid-cols-[27rem_minmax(0,1fr)]">
      <main className="flex flex-col gap-7 px-5 py-4 lg:gap-4.5 lg:overflow-y-auto lg:px-8">
        <div className="-mx-2 flex items-center">
          <Link href="/" className={buttonVariants({ variant: "ghost", className: "mr-auto h-10 px-2 font-bold" })}>
            <ArrowLeftIcon />
            {t.home.allGames}
          </Link>
          <LanguageToggle />
          <SceneToggle />
          <GameRules gameId={gameId} />
        </div>
        <div>
          <h1 className="text-[clamp(2rem,10vw,2.5rem)] leading-none font-extrabold tracking-tighter">
            {t.games[gameId].name}
          </h1>
          <p className="mt-3 leading-snug text-pretty">{taglineOf(gameId, settings, t)}</p>
        </div>

        {room && <BackToRoom code={room.code} />}

        <NameField name={player.name} onChange={player.setName} missing={player.missing} />

        <SetupOptions gameId={gameId} settings={settings} onChange={setSettings} />

        <section className="flex flex-col gap-3">
          <div>
            <h2 className="text-lg font-extrabold">{t.home.withFriends}</h2>
            <p className="text-sm text-muted-foreground">{t.home.withFriendsHint(limits.min, limits.max)}</p>
          </div>
          <Button
            className="h-12 text-base font-bold"
            onClick={() => enter((name) => ({ type: "createRoom", name, ...gameWith(gameId, settings) }))}
          >
            {t.home.createRoom}
          </Button>
        </section>

        <section className="flex flex-col gap-3 border-t border-input pt-6 lg:pt-5">
          <div>
            <h2 className="text-lg font-extrabold">{t.home.againstBots}</h2>
            <p className="text-sm text-muted-foreground">{t.home.againstBotsHint}</p>
          </div>
          <Choice
            label={t.home.botCount}
            options={botCounts.map((n) => ({ value: n, text: String(n) }))}
            value={botCount}
            onChange={setBots}
          />
          <Choice
            label={t.home.botLevel}
            options={BOT_LEVELS.map((value) => ({ value, text: t.botLevels[value] }))}
            value={level}
            onChange={setLevel}
          />
          <SetupBotOptions gameId={gameId} settings={settings} onChange={setSettings} />
          <Button
            className="h-12 text-base font-bold"
            onClick={() =>
              enter((name) => ({
                type: "playBots",
                name,
                bots: Array<BotLevel>(botCount).fill(level),
                ...gameWith(gameId, settings),
              }))
            }
          >
            {t.home.play}
          </Button>
        </section>
        <p role="status" className="min-h-5 text-sm font-medium text-muted-foreground">
          {connection === "connecting" && t.loading}
          {connection === "reconnecting" && t.reconnecting}
        </p>
      </main>
      <div className="border-t lg:min-h-0 lg:border-t-0 lg:border-l">
        <SetupShowcase gameId={gameId} settings={settings} />
      </div>
    </div>
  );
}

function Choice<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; text: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-24 shrink-0 text-sm font-semibold">{label}</span>
      <ToggleGroup
        aria-label={label}
        variant="outline"
        spacing={1}
        className="grid flex-1 auto-cols-fr grid-flow-col"
        value={[String(value)]}
        onValueChange={([next]) => {
          const option = options.find((o) => String(o.value) === next);
          if (option) onChange(option.value);
        }}
      >
        {options.map((option) => (
          <ToggleGroupItem
            key={option.value}
            value={String(option.value)}
            className="h-11 bg-card px-1 font-bold aria-pressed:bg-primary aria-pressed:text-primary-foreground"
          >
            {option.text}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}
