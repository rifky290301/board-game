import type { GameId, SettingsOf } from "@kj/game";
import { DEFAULT_MAP_ID } from "@kj/game/train";
import type { ReactNode } from "react";
import type { Dictionary } from "@/lib/i18n/id";
import { Showcase as RestaurantShowcase } from "./restaurant/setup";
import { ExtraRules, MapChoice, Showcase as TrainShowcase } from "./train/setup";

/** The parts of the page where you set up a game that look different in every game. */

/** What each game starts with. Only the settings of the game on the page are used. */
export type SetupSettings = { [Id in GameId]: SettingsOf<Id> };

export const SETUP_SETTINGS: SetupSettings = {
  train: { mapId: DEFAULT_MAP_ID, tunnels: false, stations: false },
  restaurant: {},
};

interface Props {
  gameId: GameId;
  settings: SetupSettings;
  onChange: (settings: SetupSettings) => void;
}

/** The game with its settings, for a message to the server. */
export function gameWith(gameId: GameId, settings: SetupSettings) {
  return gameId === "train"
    ? { gameId, settings: settings.train }
    : { gameId, settings: settings.restaurant };
}

export function taglineOf(gameId: GameId, settings: SetupSettings, t: Dictionary): string {
  switch (gameId) {
    case "train":
      return t.train.maps[settings.train.mapId].tagline;
    case "restaurant":
      return t.restaurant.tagline;
  }
}

/** What everyone chooses before playing. */
export function SetupOptions({ gameId, settings, onChange }: Props): ReactNode {
  if (gameId !== "train") return null;
  return <MapChoice settings={settings.train} onChange={(train) => onChange({ ...settings, train })} />;
}

/** What is only chosen here for a game against bots, because that has no waiting room. */
export function SetupBotOptions({ gameId, settings, onChange }: Props): ReactNode {
  if (gameId !== "train") return null;
  return <ExtraRules settings={settings.train} onChange={(train) => onChange({ ...settings, train })} />;
}

export function SetupShowcase({ gameId, settings }: Omit<Props, "onChange">): ReactNode {
  switch (gameId) {
    case "train":
      return <TrainShowcase settings={settings.train} />;
    case "restaurant":
      return <RestaurantShowcase />;
  }
}
