import type { Card } from "@kj/game/jengges";
import { cn } from "@/lib/utils";
import { CardBack, CardFace } from "./playing-card";

/** A card on its way, which can only be seen while it is animated. Its first child is what turns over. */
export function FlyingCard({
  card,
  color,
  className,
}: {
  /** null when nobody may see it. */
  card: Card | null;
  /** Of the player that it belongs to. */
  color: string;
  className?: string;
}) {
  return (
    <div data-flyer className={cn("absolute top-0 left-0 w-(--face) origin-top-left opacity-0 perspective-[40rem]", className)}>
      <div className="relative rounded-[9%] transform-3d" style={{ boxShadow: `0 0 0 3px ${color}, 0 8px 18px #0006` }}>
        {card === null ? (
          <CardBack />
        ) : (
          <>
            <CardFace card={card} className="backface-hidden" />
            <CardBack className="absolute inset-0 rotate-y-180 backface-hidden" />
          </>
        )}
      </div>
    </div>
  );
}
