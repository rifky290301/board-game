import type { RoomView } from "@kj/game";
import { bonusesOf, countPieces, pointsOf, safeGoods, WINNING_POINTS, type GameView, type Piece } from "@kj/game/island";
import { PlayerBadge } from "@/components/player-badge";
import { useI18n } from "@/lib/i18n";
import { playerColor, playerLine } from "@/lib/palette";
import { cn } from "@/lib/utils";
import { CardArt, Medal } from "./art/cards";
import { PieceArt } from "./art/pieces";

const COUNTED: readonly Piece[] = ["village", "town", "road"];

/** Whether the game is waiting for this player. */
export function isAwaited(view: GameView, player: number): boolean {
  const { phase, toDrop, deal, current } = view;
  if (phase === "finished") return false;
  if (phase === "drop") return toDrop[player]! > 0;
  if (deal?.answers.includes(null)) return deal.answers[player] === null;
  return current === player;
}

/** A list on wide screens, a row of compact cards on phones. */
export function Players({ room, view }: { room: RoomView<"island">; view: GameView }) {
  const { t } = useI18n();
  const r = t.island;
  const anyExtras = room.seats.some((_, index) => bonusesOf(view, index).length + view.placed[index]!.length > 0);
  return (
    <ul className="relative flex gap-1.5 lg:flex-col lg:gap-2" aria-label={t.game.players}>
      {room.seats.map((seat, index) => {
        const points = pointsOf(view, index);
        const pieces = countPieces(view, index);
        const awaited = isAwaited(view, index);
        const note = seat.autoplay ? t.game.standIn : seat.connected ? null : t.lobby.offline;
        const line = playerLine(seat.color);
        return (
          <li
            key={seat.id}
            aria-current={awaited || undefined}
            style={{
              borderColor: awaited ? line : "transparent",
              background: `color-mix(in oklab, ${playerColor(seat.color)} var(--tint), var(--card))`,
            }}
            className={cn(
              "relative flex min-w-0 flex-1 flex-col gap-1 rounded-xl border-2 px-1.5 py-1.5 transition-shadow lg:min-w-0 lg:flex-none lg:gap-1.5 lg:px-2.5 lg:py-2",
              awaited && "lg:shadow-[0_3px_10px_rgb(30_15_5/0.28)]",
            )}
          >
            <span className="flex items-center gap-1.5 lg:pr-10">
              <PlayerBadge {...seat} className="size-5 text-[11px] lg:size-7 lg:text-sm" />
              <span className="min-w-0 flex-1 truncate text-sm font-bold">{seat.name}</span>
              <Extras view={view} player={index} className="hidden lg:flex" />
            </span>
            {/* A pennant that hangs from the edge of the card. Phones have no room for it. */}
            <span
              className="absolute -top-0.5 right-2.5 hidden h-11 w-9.5 place-items-center pb-2 text-xl font-extrabold text-white tabular-nums [clip-path:polygon(0_0,100%_0,100%_100%,50%_78%,0_100%)] lg:grid"
              style={{ background: playerColor(seat.color) }}
            >
              <Points points={points} />
            </span>

            <span className="flex items-center justify-between gap-2">
              <span
                className="min-w-7 rounded-md px-1.5 text-center text-sm leading-5 font-extrabold text-white tabular-nums lg:hidden"
                style={{ background: playerColor(seat.color) }}
              >
                <Points points={points} />
              </span>
              {/* One house for every point that it takes to win. */}
              <span className="hidden flex-1 gap-0.5 lg:flex" aria-hidden>
                {Array.from({ length: WINNING_POINTS }, (_, i) => (
                  <svg key={i} viewBox="0 0 14 14" className="size-3.5">
                    <path
                      d="M1.5 7 7 1.5 12.5 7V12.5H1.5Z"
                      fill={i < points ? line : "transparent"}
                      stroke={line}
                      strokeOpacity={i < points ? 1 : 0.45}
                      strokeWidth={1.5}
                      strokeLinejoin="round"
                    />
                  </svg>
                ))}
              </span>
              <GoodsCount count={view.handSizes[index]!} safe={safeGoods(view, index)} />
            </span>
            {anyExtras && <Extras view={view} player={index} className="flex h-5 lg:hidden" />}

            {/* Low screens need this room for the activity below. */}
            <span className="hidden items-center gap-3 lg:tall:flex">
              {COUNTED.map((piece) => (
                <span key={piece} title={r.pieces[piece]} className="flex items-center gap-0.5 text-sm font-bold tabular-nums">
                  <PieceArt piece={piece} color={playerColor(seat.color)} className="size-6" />
                  {pieces[piece]}
                  <span className="sr-only"> {r.pieces[piece]}</span>
                </span>
              ))}
            </span>
            {note && <span className="text-xs font-semibold text-muted-foreground">{note}</span>}
          </li>
        );
      })}
    </ul>
  );
}

/** The bonus points of a player, and the cards that work for them. */
function Extras({ view, player, className }: { view: GameView; player: number; className: string }) {
  const { t } = useI18n();
  const r = t.island;
  return (
    <span className={cn("shrink-0 items-center gap-0.5", className)}>
      {bonusesOf(view, player).map((bonus) => (
        <span key={bonus} title={r.bonuses[bonus].name}>
          <Medal bonus={bonus} />
          <span className="sr-only">{r.bonuses[bonus].name}</span>
        </span>
      ))}
      {view.placed[player]!.map((card) => (
        <span key={card} title={r.cards[card].name}>
          <CardArt card={card} className="size-5 rounded border border-[#fff6e0]" />
          <span className="sr-only">{r.cards[card].name}</span>
        </span>
      ))}
    </span>
  );
}

function Points({ points }: { points: number }) {
  const { t } = useI18n();
  return (
    <span>
      {points}
      <span className="sr-only"> {t.game.points}</span>
    </span>
  );
}

/** A few cards from behind. They turn orange when a 7 would cost the player half of them. */
function GoodsCount({ count, safe }: { count: number; safe: number }) {
  const { t } = useI18n();
  const atRisk = count > safe;
  const label = atRisk ? t.island.goodsAtRisk(count) : t.island.goodsCount(count);
  return (
    <span
      title={label}
      className={cn(
        "flex items-center gap-1 text-xs font-bold tabular-nums lg:text-sm",
        atRisk ? "text-[#b03a06] dark:text-[#ffb27a]" : "text-muted-foreground",
      )}
    >
      <svg viewBox="0 0 24 20" className="h-4 w-5 lg:h-5 lg:w-6" aria-hidden>
        <g fill={atRisk ? "#e2703a" : "#b98a55"} stroke="#fff6e0" strokeWidth={1.4}>
          <rect x={7.5} y={3} width={10} height={14} rx={2} transform="rotate(-20 12 19)" />
          <rect x={7.5} y={3} width={10} height={14} rx={2} />
          <rect x={7.5} y={3} width={10} height={14} rx={2} transform="rotate(20 12 19)" />
        </g>
      </svg>
      <span aria-hidden>{count}</span>
      <span className="sr-only">{label}</span>
    </span>
  );
}
