"use client";

import {
  BOT_LEVELS,
  DEFAULT_MAP_ID,
  MAX_PLAYERS,
  ROOM_CODE_LENGTH,
  type BotLevel,
  type MapId,
} from "@kj/game";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Board } from "@/components/game/board";
import { LanguageToggle } from "@/components/language-toggle";
import { MapPicker } from "@/components/map-picker";
import { NameField } from "@/components/room/name-field";
import { RulesDialog } from "@/components/rules-dialog";
import { SceneToggle } from "@/components/scene-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useErrorToasts } from "@/hooks/use-error-toasts";
import { usePlayerName } from "@/hooks/use-player-name";
import { gameClient, useGameClient } from "@/lib/game-client";
import { useI18n } from "@/lib/i18n";

/** A game in progress on each map, to show what you will be building. */
const SHOWCASE: Record<MapId, Record<string, number>> = {
  jakarta: {
    "pik-pluit": 0,
    "pluit-kotatua-1": 0,
    "kotatua-monas-1": 0,
    "monas-hi-1": 0,
    "hi-kuningan-1": 0,
    "kuningan-pasarminggu-1": 0,
    "cengkareng-grogol-1": 1,
    "grogol-tanahabang-1": 1,
    "tanahabang-senayan": 1,
    "senayan-blokm-1": 1,
    "marunda-gading": 2,
    "gading-pulogadung-1": 2,
    "pulogadung-rawamangun-1": 2,
    "rawamangun-jatinegara": 2,
    "jatinegara-halim-1": 2,
    "halim-tmii-1": 2,
  },
  jabar: {
    "bogor-puncak": 0,
    "puncak-cianjur-1": 0,
    "padalarang-cianjur": 0,
    "padalarang-cimahi-1": 0,
    "cimahi-bandung-1": 0,
    "bandung-garut-1": 0,
    "bekasi-karawang-1": 1,
    "karawang-purwakarta-1": 1,
    "purwakarta-subang": 1,
    "subang-kertajati-1": 1,
    "kertajati-majalengka-1": 1,
    "majalengka-kuningan": 1,
    "jayanti-santolo": 2,
    "santolo-cipatujah": 2,
    "cipatujah-tasikmalaya": 2,
    "tasikmalaya-ciamis-1": 2,
    "ciamis-banjar-1": 2,
    "banjar-pangandaran-1": 2,
  },
  jateng: {
    "pemalang-tegal-1": 0,
    "pekalongan-pemalang-1": 0,
    "kendal-pekalongan-1": 0,
    "semarang-kendal-1": 0,
    "kudus-semarang-1": 0,
    "kudus-pati-1": 0,
    "purwokerto-kebumen-1": 1,
    "kebumen-purworejo-1": 1,
    "purworejo-yogyakarta-1": 1,
    "yogyakarta-prambanan-1": 1,
    "prambanan-solo-1": 1,
    "solo-sragen-1": 1,
    "karimunjawa-jepara": 2,
    "jepara-rembang": 2,
    "rembang-blora": 2,
    "blora-cepu": 2,
  },
  jatim: {
    "ngawi-madiun": 0,
    "nganjuk-madiun-1": 0,
    "jombang-nganjuk-1": 0,
    "jombang-mojokerto-1": 0,
    "surabaya-mojokerto-1": 0,
    "surabaya-bangkalan-1": 0,
    "bangkalan-sampang-1": 0,
    "trenggalek-pacitan": 1,
    "trenggalek-tulungagung-1": 1,
    "tulungagung-blitar-1": 1,
    "blitar-malang-1": 1,
    "malang-bromo": 1,
    "bromo-pasuruan-1": 1,
    "lumajang-jember-1": 2,
    "jember-ijen": 2,
    "baluran-ijen": 2,
    "situbondo-baluran": 2,
    "probolinggo-situbondo-1": 2,
  },
  bali: {
    "ketapang-gilimanuk-1": 0,
    "gilimanuk-pemuteran": 0,
    "pemuteran-lovina-1": 0,
    "lovina-singaraja-1": 0,
    "singaraja-bedugul-1": 0,
    "bedugul-kintamani-1": 0,
    "kintamani-tulamben": 0,
    "medewi-tabanan-1": 1,
    "tabanan-denpasar-1": 1,
    "denpasar-kuta-1": 1,
    "kuta-jimbaran-1": 1,
    "jimbaran-uluwatu": 1,
    "gianyar-denpasar-1": 1,
    "amed-karangasem-1": 2,
    "karangasem-padangbai-1": 2,
    "padangbai-lembar-1": 2,
    "mataram-lembar": 2,
    "senggigi-mataram-1": 2,
  },
  banten: {
    "kalianda-bakauheni": 0,
    "bakauheni-merak-1": 0,
    "merak-bantenlama": 0,
    "bantenlama-mauk": 0,
    "tanjungpasir-mauk": 0,
    "tanjungpasir-jakarta": 0,
    "krakatau-carita-1": 1,
    "carita-pandeglang-1": 1,
    "pandeglang-rangkasbitung": 1,
    "rangkasbitung-maja-1": 1,
    "serpong-maja-1": 1,
    "serpong-depok": 1,
    "depok-bogor-1": 1,
    "sumur-peucang": 2,
    "sumur-cibaliung": 2,
    "cibaliung-malingping": 2,
    "malingping-bayah-1": 2,
    "bayah-sawarna": 2,
    "sawarna-pelabuhanratu": 2,
  },
};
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
          <p className="mt-3 text-lg leading-snug text-pretty">{t.maps[mapId].tagline}</p>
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
          <h2 className="text-sm font-semibold">{t.maps.title}</h2>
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
              onClick={() => enter((name) => ({ type: "createRoom", name, mapId }))}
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
            <span className="w-24 shrink-0 text-sm leading-tight font-semibold">{t.extraRules}</span>
            <ToggleGroup
              aria-label={t.extraRules}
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
                  {t[rule].name}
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
                mapId,
                tunnels: extraRules.includes("tunnel"),
                stations: extraRules.includes("station"),
              }))
            }
          >
            {t.home.play}
          </Button>
          {EXTRA_RULES.filter((rule) => extraRules.includes(rule)).map((rule) => (
            <p key={rule} className="text-sm text-pretty text-muted-foreground">
              <b className="text-foreground">{t[rule].name}.</b>{" "}
              {rule === "tunnel" ? t.maps[mapId].tunnels : t.station.hint}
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
