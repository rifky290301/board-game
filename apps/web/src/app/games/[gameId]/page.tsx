import { GAME_IDS } from "@kj/game";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SetupScreen } from "@/components/home/setup-screen";
import { en } from "@/lib/i18n/en";
import { id } from "@/lib/i18n/id";
import { requestLocale } from "@/lib/i18n/server";

type Props = PageProps<"/games/[gameId]">;

async function gameIdOf({ params }: Props) {
  const { gameId } = await params;
  return GAME_IDS.find((each) => each === gameId) ?? notFound();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const [gameId, locale] = await Promise.all([gameIdOf(props), requestLocale()]);
  const t = locale === "en" ? en : id;
  const { name, about: description } = t.games[gameId];
  const title = `${name} – ${t.appName}`;
  return { title, description, openGraph: { title, description, type: "website" } };
}

export default async function GamePage(props: Props) {
  const gameId = await gameIdOf(props);
  return <SetupScreen key={gameId} gameId={gameId} />;
}
