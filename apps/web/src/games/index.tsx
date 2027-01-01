import type { GameId, RoomView, SettingsOf } from "@kj/game";
import * as batik from "@kj/game/batik";
import * as island from "@kj/game/island";
import * as jengges from "@kj/game/jengges";
import * as restaurant from "@kj/game/restaurant";
import * as train from "@kj/game/train";
import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import { RulesDialog as BatikRules } from "./batik/rules-dialog";
import { RulesDialog as IslandRules } from "./island/rules-dialog";
import { SettingsForm as IslandSettings } from "./island/settings-form";
import { RulesDialog as JenggesRules } from "./jengges/rules-dialog";
import { SettingsForm as JenggesSettings } from "./jengges/settings-form";
import { RulesDialog as RestaurantRules } from "./restaurant/rules-dialog";
import { CardMapContext } from "./train/card-scene";
import { RulesDialog as TrainRules } from "./train/rules-dialog";
import { SettingsForm as TrainSettings } from "./train/settings-form";

/**
 * The parts of a room that look different in every game. For a new game, the type check
 * points out each place in this file where it is missing.
 */

export const PLAYER_LIMITS: Record<GameId, { min: number; max: number }> = {
  train: { min: train.MIN_PLAYERS, max: train.MAX_PLAYERS },
  restaurant: { min: restaurant.MIN_PLAYERS, max: restaurant.MAX_PLAYERS },
  island: { min: island.MIN_PLAYERS, max: island.MAX_PLAYERS },
  batik: { min: batik.MIN_PLAYERS, max: batik.MAX_PLAYERS },
  jengges: { min: jengges.MIN_PLAYERS, max: jengges.MAX_PLAYERS },
};

// A room only plays one of them, so nobody has to download the others.
const TrainScreen = dynamic(() => import("./train/game-screen").then((m) => m.GameScreen));
const RestaurantScreen = dynamic(() => import("./restaurant/game-screen").then((m) => m.GameScreen));
const IslandScreen = dynamic(() => import("./island/game-screen").then((m) => m.GameScreen));
const BatikScreen = dynamic(() => import("./batik/game-screen").then((m) => m.GameScreen));
const JenggesScreen = dynamic(() => import("./jengges/game-screen").then((m) => m.GameScreen));

/** The game itself, once it has started. */
export function GameScreen({ room, onLeave }: { room: RoomView; onLeave: () => void }): ReactNode {
  switch (room.gameId) {
    case "train":
      return (
        room.game && (
          <CardMapContext value={room.game.mapId}>
            <TrainScreen room={room} game={room.game} onLeave={onLeave} />
          </CardMapContext>
        )
      );
    case "restaurant":
      return room.game && <RestaurantScreen room={room} game={room.game} onLeave={onLeave} />;
    case "island":
      return room.game && <IslandScreen room={room} game={room.game} onLeave={onLeave} />;
    case "batik":
      return room.game && <BatikScreen room={room} game={room.game} onLeave={onLeave} />;
    case "jengges":
      return room.game && <JenggesScreen room={room} game={room.game} onLeave={onLeave} />;
  }
}

/** What the room creator can choose. The game decides where the shared settings go. */
export function GameSettings({
  room,
  onChange,
  children,
}: {
  room: RoomView;
  /** null for guests, who can only see the settings. */
  onChange: ((changes: Partial<SettingsOf<GameId>>) => void) | null;
  children: ReactNode;
}): ReactNode {
  switch (room.gameId) {
    case "train":
      return (
        <TrainSettings settings={room.settings} onChange={onChange}>
          {children}
        </TrainSettings>
      );
    case "island":
      return (
        <IslandSettings settings={room.settings} onChange={onChange}>
          {children}
        </IslandSettings>
      );
    case "jengges":
      return (
        <JenggesSettings settings={room.settings} onChange={onChange}>
          {children}
        </JenggesSettings>
      );
    case "restaurant":
    case "batik":
      // These only have the settings that every game has.
      return children;
  }
}

/** The button that opens the rules. */
export function GameRules({ gameId, compact }: { gameId: GameId; compact?: boolean }): ReactNode {
  switch (gameId) {
    case "train":
      return <TrainRules compact={compact} />;
    case "restaurant":
      return <RestaurantRules compact={compact} />;
    case "island":
      return <IslandRules compact={compact} />;
    case "batik":
      return <BatikRules compact={compact} />;
    case "jengges":
      return <JenggesRules compact={compact} />;
  }
}
