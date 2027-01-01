"use client";

import { BOT_LEVELS, ROOM_CODE_LENGTH, type BotLevel, type GameId } from "@kj/game";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { toast } from "sonner";
import { LanguageToggle } from "@/components/language-toggle";
import { NameField } from "@/components/room/name-field";
import { SceneToggle } from "@/components/scene-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { GameRules, PLAYER_LIMITS } from "@/games";
import {
  GameThumbnail,
  gameWith,
  HOME_GAMES,
  HOME_SETTINGS,
  HomeBotOptions,
  HomeOptions,
  HomeShowcase,
  taglineOf,
} from "@/games/home";
import { useErrorToasts } from "@/hooks/use-error-toasts";
import { usePlayerName } from "@/hooks/use-player-name";
import { gameClient, useGameClient } from "@/lib/game-client";
import { useI18n } from "@/lib/i18n";
import { savedGame } from "@/lib/storage";

const subscribe = () => () => {};

export function HomeScreen() {
  const { t } = useI18n();
  const router = useRouter();
  const { room, connection } = useGameClient();
  const player = usePlayerName();
  const [code, setCode] = useState("");
  // The server cannot know what was chosen last, so that is filled in after hydration.
  const saved = useSyncExternalStore(subscribe, savedGame.get, () => null);
  const [picked, setPicked] = useState<GameId | null>(null);
  const gameId = picked ?? HOME_GAMES.find((id) => id === saved) ?? "train";
  const [settings, setSettings] = useState(HOME_SETTINGS);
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
  const join = (event: FormEvent) => {
    event.preventDefault();
    if (code.length !== ROOM_CODE_LENGTH) {
      toast.error(t.home.codeInvalid, { id: "code" });
      return;
    }
    enter((name) => ({ type: "joinRoom", code, name }));
  };

  const limits = PLAYER_LIMITS[gameId];
  const botCounts = Array.from({ length: limits.max - 1 }, (_, i) => i + 1);
  const botCount = Math.min(bots, limits.max - 1);

  return (
    <div className="lg:grid lg:h-dvh lg:grid-cols-[27rem_minmax(0,1fr)]">
      <main className="flex flex-col gap-7 px-5 py-4 lg:gap-4.5 lg:overflow-y-auto lg:px-8">
        <div className="-mr-2 flex items-center justify-end">
          <LanguageToggle />
          <SceneToggle />
          <GameRules gameId={gameId} />
        </div>
        <h1 className="text-[clamp(2rem,11vw,2.75rem)] leading-none font-extrabold tracking-tighter">
          {t.appName}
        </h1>

        {room && (
          <Link
            href={`/room/${room.code}`}
            className="rounded-lg bg-primary px-4 py-3 font-bold text-primary-foreground"
          >
            {t.home.backToRoom(room.code)}
          </Link>
        )}

        <div className="flex flex-col gap-3">
          <ToggleGroup
            aria-label={t.home.pickGame}
            variant="outline"
            spacing={1}
            className="grid w-full grid-cols-2 gap-2"
            value={[gameId]}
            onValueChange={([next]) => {
              const id = HOME_GAMES.find((each) => each === next);
              if (!id) return;
              savedGame.set(id);
              setPicked(id);
            }}
          >
            {HOME_GAMES.map((id) => (
              <ToggleGroupItem
                key={id}
                value={id}
                className="h-auto min-w-0 flex-col items-stretch gap-1.5 rounded-xl bg-card p-1.5 text-left whitespace-normal aria-pressed:bg-primary aria-pressed:text-primary-foreground"
              >
                <span className="block h-20 w-full lg:h-16">
                  <GameThumbnail gameId={id} />
                </span>
                <span className="px-1 pb-0.5 leading-tight">
                  <span className="block text-base font-extrabold">{t.games[id].name}</span>
                  <span className="block text-[13px] font-medium opacity-80">{t.games[id].kind}</span>
                </span>
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <p className="leading-snug text-pretty">{taglineOf(gameId, settings, t)}</p>
        </div>

        <NameField name={player.name} onChange={player.setName} missing={player.missing} />

        <HomeOptions gameId={gameId} settings={settings} onChange={setSettings} />

        <section className="flex flex-col gap-3">
          <div>
            <h2 className="text-lg font-extrabold">{t.home.withFriends}</h2>
            <p className="text-sm text-muted-foreground">{t.home.withFriendsHint(limits.min, limits.max)}</p>
          </div>
          <div className="flex gap-2">
            <Button
              className="h-12 flex-1 text-base font-bold"
              onClick={() => enter((name) => ({ type: "createRoom", name, ...gameWith(gameId, settings) }))}
            >
              {t.home.createRoom}
            </Button>
          </div>
          <form onSubmit={join} className="flex items-center gap-2">
            <label htmlFor="room-code" className="mr-1 text-sm font-semibold">
              {t.home.or}
            </label>
            <Input
              id="room-code"
              aria-label={t.home.codeLabel}
              className="h-12 flex-1 bg-card px-3 text-base font-bold tracking-widest uppercase placeholder:font-medium placeholder:tracking-normal placeholder:normal-case md:text-base"
              value={code}
              onChange={(event) =>
                setCode(event.target.value.replace(/[^a-z0-9]/gi, "").toUpperCase())
              }
              maxLength={ROOM_CODE_LENGTH}
              placeholder={t.home.codePlaceholder}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
            />
            <Button type="submit" variant="outline" className="h-12 bg-card px-5 text-base font-bold">
              {t.home.join}
            </Button>
          </form>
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
          <HomeBotOptions gameId={gameId} settings={settings} onChange={setSettings} />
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
        <HomeShowcase gameId={gameId} settings={settings} />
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
