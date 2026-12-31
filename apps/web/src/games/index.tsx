import type { GameId, RoomView, SettingsOf } from "@kj/game";
import { MAX_PLAYERS, MIN_PLAYERS } from "@kj/game/train";
import type { ReactNode } from "react";
import { CardMapContext } from "./train/card-scene";
import { GameScreen as TrainScreen } from "./train/game-screen";
import { RulesDialog as TrainRules } from "./train/rules-dialog";
import { SettingsForm as TrainSettings } from "./train/settings-form";

/**
 * The parts of a room that look different in every game. For a new game, the type check
 * points out each place in this file where it is missing.
 */

export const PLAYER_LIMITS: Record<GameId, { min: number; max: number }> = {
  train: { min: MIN_PLAYERS, max: MAX_PLAYERS },
};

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
  }
}

/** The button that opens the rules. */
export function GameRules({ gameId, compact }: { gameId: GameId; compact?: boolean }): ReactNode {
  switch (gameId) {
    case "train":
      return <TrainRules compact={compact} />;
  }
}
