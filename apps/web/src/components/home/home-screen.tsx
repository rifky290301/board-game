"use client";

import { ROOM_CODE_LENGTH } from "@kj/game";
import { UsersIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { BackToRoom } from "@/components/home/back-to-room";
import { LanguageToggle } from "@/components/language-toggle";
import { SceneToggle } from "@/components/scene-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PLAYER_LIMITS } from "@/games";
import { GAME_LIST, GameCover } from "@/games/covers";
import { useGameClient } from "@/lib/game-client";
import { useI18n } from "@/lib/i18n";

/** The front page: pick a game first, everything else comes after that. */
export function HomeScreen() {
  const { t } = useI18n();
  const { room } = useGameClient();
  return (
    <main className="mx-auto flex min-h-dvh max-w-6xl flex-col gap-5 px-5 py-4 lg:gap-7 lg:px-8 lg:py-6">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-[clamp(1.5rem,6.8vw,2.75rem)] leading-none font-extrabold tracking-tighter">
          {t.appName}
        </h1>
        <div className="-mr-2 flex items-center">
          <LanguageToggle />
          <SceneToggle />
        </div>
      </header>

      {room && <BackToRoom code={room.code} />}

      {/* Joining stays above the games, where a longer list cannot push it out of sight. */}
      <div className="flex flex-col-reverse gap-5 md:flex-row md:items-end md:justify-between">
        <h2 className="text-xl font-extrabold lg:text-2xl">{t.home.pickGame}</h2>
        <JoinForm />
      </div>

      {/* As many columns as fit, so that new games need no changes here. */}
      <ul className="grid gap-4 sm:grid-cols-[repeat(auto-fit,minmax(19rem,1fr))] lg:gap-6">
        {GAME_LIST.map((gameId) => {
          const { name, about } = t.games[gameId];
          const { min, max } = PLAYER_LIMITS[gameId];
          return (
            <li key={gameId} className="flex">
              <Link
                href={`/games/${gameId}`}
                className="group flex w-full flex-col overflow-hidden rounded-2xl bg-card ring-primary outline-none hover:ring-3 focus-visible:ring-3 focus-visible:ring-ring"
              >
                <span className="block aspect-[9/4] overflow-hidden sm:aspect-video">
                  <GameCover
                    gameId={gameId}
                    className="size-full motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-103"
                  />
                </span>
                <span className="flex flex-1 flex-col gap-1 p-4 lg:p-5">
                  <span className="text-xl leading-tight font-extrabold tracking-tight lg:text-2xl">{name}</span>
                  <span className="text-[15px] leading-snug text-pretty">{about}</span>
                  <span className="mt-auto flex items-center gap-1.5 pt-1.5 text-sm font-semibold text-muted-foreground">
                    <UsersIcon className="size-4" aria-hidden />
                    {t.home.playerCount(min, max)}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
}

/** A code says enough: the room knows which game it plays, and asks for your name. */
function JoinForm() {
  const { t } = useI18n();
  const router = useRouter();
  const [code, setCode] = useState("");
  const join = (event: FormEvent) => {
    event.preventDefault();
    if (code.length !== ROOM_CODE_LENGTH) {
      toast.error(t.home.codeInvalid, { id: "code" });
      return;
    }
    router.push(`/room/${code}`);
  };
  return (
    <form onSubmit={join} className="flex items-center gap-2">
      <label htmlFor="room-code" className="mr-1 text-sm font-semibold max-md:flex-1">
        {t.home.haveCode}
      </label>
      <Input
        id="room-code"
        className="h-11 w-24 bg-card md:w-28 px-3 text-base font-bold tracking-widest uppercase placeholder:font-medium placeholder:tracking-normal placeholder:normal-case md:text-base"
        value={code}
        onChange={(event) => setCode(event.target.value.replace(/[^a-z0-9]/gi, "").toUpperCase())}
        maxLength={ROOM_CODE_LENGTH}
        placeholder={t.home.codePlaceholder}
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
      />
      <Button type="submit" variant="outline" className="h-11 bg-card px-4 text-base font-bold">
        {t.home.join}
      </Button>
    </form>
  );
}
