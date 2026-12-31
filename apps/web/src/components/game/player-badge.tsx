import { cn } from "@/lib/utils";
import { playerColor } from "@/lib/palette";

/** A line bullet, like the round line letters on transit signs. */
export function PlayerBadge({
  name,
  color,
  className,
}: {
  name: string;
  color: number;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "grid size-7 shrink-0 place-items-center rounded-full text-sm font-extrabold text-white uppercase",
        className,
      )}
      style={{ background: playerColor(color) }}
      aria-hidden
    >
      {[...name][0]}
    </span>
  );
}
