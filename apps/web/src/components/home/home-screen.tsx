"use client";

import { BOT_LEVELS, ROOM_CODE_LENGTH, type BotLevel } from "@kj/game";
import { DEFAULT_MAP_ID, MAX_PLAYERS, type MapId } from "@kj/game/train";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { LanguageToggle } from "@/components/language-toggle";
import { NameField } from "@/components/room/name-field";
import { SceneToggle } from "@/components/scene-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Board } from "@/games/train/board";
import { MapPicker } from "@/games/train/map-picker";
import { RulesDialog } from "@/games/train/rules-dialog";
import { SHOWCASE } from "@/games/train/showcase";
import { useErrorToasts } from "@/hooks/use-error-toasts";
import { usePlayerName } from "@/hooks/use-player-name";
import { gameClient, useGameClient } from "@/lib/game-client";
import { useI18n } from "@/lib/i18n";

const SHOWCASE_SEATS = [0, 1, 2].map((color) => ({ name: "", color }));
const NOTHING: ReadonlySet<string> = new Set();
const EXTRA_RULES = ["tunnel", "station"] as const;
const BOT_COUNTS = Array.from({ length: MAX_PLAYERS - 1 }, (_, i) => i + 1);

export function HomeScreen() {
  const { t } = useI18n();
  const router = useRouter();
  const { room, connection } = useGameClient();
  const player = usePlayerName();
  const [code, setCode] = useState("");
  const [mapId, setMapId] = useState<MapId>(DEFAULT_MAP_ID);
  const [bots, setBots] = useState(2);
  const [level, setLevel] = useState<BotLevel>("medium");
  const [extraRules, setExtraRules] = useState<string[]>([]);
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

  return (
    <div className="lg:grid lg:h-dvh lg:grid-cols-[27rem_minmax(0,1fr)]">
      <main className="flex flex-col gap-7 px-5 py-4 lg:gap-5 lg:overflow-y-auto lg:px-8">
        <div className="-mr-2 flex items-center justify-end">
          <LanguageToggle />
          <SceneToggle />
          <RulesDialog />
        </div>
        <div>
          <h1 className="text-[clamp(2rem,11vw,2.75rem)] leading-none font-extrabold tracking-tighter">{t.appName}</h1>
          <p className="mt-3 text-lg leading-snug text-pretty">{t.train.maps[mapId].tagline}</p>
        </div>

        {room && (
          <Link
            href={`/room/${room.code}`}
            className="rounded-lg bg-primary px-4 py-3 font-bold text-primary-foreground"
          >
            {t.home.backToRoom(room.code)}
          </Link>
        )}

        <NameField name={player.name} onChange={player.setName} missing={player.missing} />

        <section className="flex flex-col gap-1.5">
          <h2 className="text-sm font-semibold">{t.train.maps.title}</h2>
          <MapPicker value={mapId} onChange={setMapId} />
        </section>

        <section className="flex flex-col gap-3">
          <div>
            <h2 className="text-lg font-extrabold">{t.home.withFriends}</h2>
            <p className="text-sm text-muted-foreground">{t.home.withFriendsHint}</p>
          </div>
          <div className="flex gap-2">
            <Button
              className="h-12 flex-1 text-base font-bold"
              onClick={() => enter((name) => ({ type: "createRoom", name, gameId: "train", settings: { mapId } }))}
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
            options={BOT_COUNTS.map((n) => ({ value: n, text: String(n) }))}
            value={bots}
            onChange={setBots}
          />
          <Choice
            label={t.home.botLevel}
            options={BOT_LEVELS.map((value) => ({ value, text: t.botLevels[value] }))}
            value={level}
            onChange={setLevel}
          />
          <div className="flex items-center gap-3">
            <span className="w-24 shrink-0 text-sm leading-tight font-semibold">{t.train.extraRules}</span>
            <ToggleGroup
              aria-label={t.train.extraRules}
              multiple
              variant="outline"
              spacing={1}
              className="grid flex-1 grid-cols-2"
              value={extraRules}
              onValueChange={setExtraRules}
            >
              {EXTRA_RULES.map((rule) => (
                <ToggleGroupItem
                  key={rule}
                  value={rule}
                  className="h-11 bg-card px-1 font-bold aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                >
                  {t.train[rule].name}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
          <Button
            className="h-12 text-base font-bold"
            onClick={() =>
              enter((name) => ({
                type: "playBots",
                name,
                bots: Array(bots).fill(level),
                gameId: "train",
                settings: {
                  mapId,
                  tunnels: extraRules.includes("tunnel"),
                  stations: extraRules.includes("station"),
                },
              }))
            }
          >
            {t.home.play}
          </Button>
          {EXTRA_RULES.filter((rule) => extraRules.includes(rule)).map((rule) => (
            <p key={rule} className="text-sm text-pretty text-muted-foreground">
              <b className="text-foreground">{t.train[rule].name}.</b>{" "}
              {rule === "tunnel" ? t.train.maps[mapId].tunnels : t.train.station.hint}
            </p>
          ))}
        </section>
        <p role="status" className="min-h-5 text-sm font-medium text-muted-foreground">
          {connection === "connecting" && t.loading}
          {connection === "reconnecting" && t.reconnecting}
        </p>
      </main>
      <div className="h-[26rem] border-t lg:h-auto lg:border-t-0 lg:border-l">
        <Board
          key={mapId}
          view={{ mapId, tunnels: false, stationOwners: {}, owners: SHOWCASE[mapId] }}
          seats={SHOWCASE_SEATS}
          claimable={NOTHING}
          destinations={NOTHING}
          focus={null}
          selectedRoute={null}
          onSelectRoute={() => {}}
        />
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
