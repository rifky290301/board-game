import { COSTS, PIECES, type Piece } from "@kj/game/island";
import { ArrowLeftRightIcon, CheckIcon, DicesIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { PieceArt } from "./art/pieces";
import { GoodsList } from "./goods-row";

/** What you can do in your turn. */
export function Actions({
  color,
  buildable,
  building,
  canTrade,
  beforeRoll,
  canRoll,
  canEnd,
  onBuild,
  onTrade,
  onRoll,
  onEnd,
}: {
  color: string;
  /** What the player can pay for and has a place for. */
  buildable: readonly Piece[];
  /** What the player is choosing a place for. */
  building: Piece | null;
  canTrade: boolean;
  /** Whether the turn still has to start with the dice. */
  beforeRoll: boolean;
  /** False while the dice are rolling. */
  canRoll: boolean;
  canEnd: boolean;
  onBuild: (piece: Piece) => void;
  onTrade: () => void;
  onRoll: () => void;
  onEnd: () => void;
}) {
  const { t } = useI18n();
  const r = t.island;
  return (
    <div className="grid grid-cols-5 gap-1.5 lg:flex lg:items-stretch lg:gap-2">
      {PIECES.map((piece) => (
        <button
          key={piece}
          type="button"
          disabled={!buildable.includes(piece)}
          aria-pressed={building === piece}
          aria-label={r.buildLabel(r.pieces[piece], r.list(COSTS[piece]))}
          onClick={() => onBuild(piece)}
          className="group flex flex-col items-center rounded-lg border-2 bg-card px-1 pt-0.5 pb-1 outline-none enabled:border-input enabled:hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:hover:bg-primary lg:w-26"
        >
          <PieceArt piece={piece} color={color} className="h-8 group-disabled:opacity-40 group-disabled:grayscale lg:h-9" />
          <span className="text-xs leading-tight font-bold group-disabled:text-muted-foreground lg:text-sm">{r.pieces[piece]}</span>
          <GoodsList goods={COSTS[piece]} className="justify-center gap-x-0.5 text-[10px] lg:gap-x-1 lg:text-[13px]" />
        </button>
      ))}
      <Button
        variant="outline"
        disabled={!canTrade}
        onClick={onTrade}
        className="h-auto flex-col gap-1 border-2 bg-card px-1 text-xs font-bold lg:w-26 lg:text-sm"
      >
        <ArrowLeftRightIcon className="size-5" />
        {r.trade.button}
      </Button>
      <Button
        disabled={beforeRoll ? !canRoll : !canEnd}
        onClick={beforeRoll ? onRoll : onEnd}
        className="h-auto flex-col gap-1 px-1 text-xs leading-tight font-bold whitespace-normal lg:w-28 lg:text-sm"
      >
        {beforeRoll ? <DicesIcon className="size-5.5" /> : <CheckIcon className="size-5.5" />}
        {beforeRoll ? r.roll : r.endTurn}
      </Button>
    </div>
  );
}
