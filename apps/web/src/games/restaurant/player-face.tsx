import type { SeatView } from "@kj/game";
import type { Chef } from "@kj/game/restaurant";
import { PlayerBadge } from "@/components/player-badge";
import { playerLine } from "@/lib/palette";
import { cn } from "@/lib/utils";
import { ChefPortrait } from "./art/chefs";

/** Only the head, which is all that can be made out when it is small. */
const HEAD = "8 4 48 48";

/** A player as the chef they play, in a frame of their own colour. A letter until they have one. */
export function PlayerFace({
  seat,
  chef,
  portrait = false,
  className,
}: {
  seat: SeatView;
  chef: Chef | null;
  /** The whole picture, for where there is room. */
  portrait?: boolean;
  className?: string;
}) {
  const shape = cn("size-7 shrink-0", portrait ? "rounded-lg" : "rounded-full", className);
  if (!chef) return <PlayerBadge {...seat} className={shape} />;
  return (
    <ChefPortrait
      chef={chef}
      viewBox={portrait ? undefined : HEAD}
      className={cn("border-2 bg-card", shape)}
      style={{ borderColor: playerLine(seat.color) }}
    />
  );
}
