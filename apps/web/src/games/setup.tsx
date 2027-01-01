import type { GameId, SettingsOf } from "@kj/game";
import { DEFAULT_MAP_ID } from "@kj/game/train";
import type { ReactNode } from "react";
import type { Dictionary } from "@/lib/i18n/id";
import { HomeShowcase as RestaurantShowcase, StallThumbnail } from "./restaurant/home";
import { HomeExtraRules, HomeMaps, HomeShowcase as TrainShowcase } from "./train/home";
import { MapThumbnail } from "./train/map-picker";

/** The parts of the home page that look different in every game. */

/** What has been chosen for each game, so that looking at another one does not lose it. */
export type HomeSettings = { [Id in GameId]: SettingsOf<Id> };

export const HOME_SETTINGS: HomeSettings = {
  train: { mapId: DEFAULT_MAP_ID, tunnels: false, stations: false },
  restaurant: {},
};
export const HOME_GAMES = Object.keys(HOME_SETTINGS) as GameId[];

interface Props {
  gameId: GameId;
  settings: HomeSettings;
  onChange: (settings: HomeSettings) => void;
}

/** The game with its settings, for a message to the server. */
export function gameWith(gameId: GameId, settings: HomeSettings) {
  return gameId === "train"
    ? { gameId, settings: settings.train }
    : { gameId, settings: settings.restaurant };
}

export function GameThumbnail({ gameId }: { gameId: GameId }): ReactNode {
  switch (gameId) {
    case "train":
      return <MapThumbnail mapId="jakarta" />;
    case "restaurant":
      return <StallThumbnail />;
  }
}

export function taglineOf(gameId: GameId, settings: HomeSettings, t: Dictionary): string {
  switch (gameId) {
    case "train":
      return t.train.maps[settings.train.mapId].tagline;
    case "restaurant":
      return t.restaurant.tagline;
  }
}

/** What everyone chooses before playing. */
export function HomeOptions({ gameId, settings, onChange }: Props): ReactNode {
  if (gameId !== "train") return null;
  return <HomeMaps settings={settings.train} onChange={(train) => onChange({ ...settings, train })} />;
}

/** What is only chosen here for a game against bots, because that has no waiting room. */
export function HomeBotOptions({ gameId, settings, onChange }: Props): ReactNode {
  if (gameId !== "train") return null;
  return (
    <HomeExtraRules settings={settings.train} onChange={(train) => onChange({ ...settings, train })} />
  );
}

export function HomeShowcase({ gameId, settings }: Omit<Props, "onChange">): ReactNode {
  switch (gameId) {
    case "train":
      return <TrainShowcase settings={settings.train} />;
    case "restaurant":
      return <RestaurantShowcase />;
  }
}
