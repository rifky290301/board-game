import { isJoker, rankOf, suitOf, type Card, type Combo } from "@kj/game/jengges";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Court, isCourt, Jester, JesterHead, type JesterColor } from "./art/courts";
import { INK, RED, SuitSign, suitColor } from "./art/suits";

const LETTERS: Record<number, string> = { 1: "A", 11: "J", 12: "Q", 13: "K" };
export const rankText = (card: Card) => LETTERS[rankOf(card)] ?? String(rankOf(card));
/** The first joker is red, the second one black. */
const jokerColor = (card: Card): JesterColor => (card % 2 === 0 ? "red" : "black");

/** Where the signs of a number card go, as [column, row] from 0 to 1. */
const LEFT = 0;
const MIDDLE = 0.5;
const RIGHT = 1;
const SIDES = (rows: number[]) => rows.flatMap((row) => [[LEFT, row], [RIGHT, row]] as [number, number][]);
const PIPS: Record<number, [number, number][]> = {
  2: [[MIDDLE, 0], [MIDDLE, 1]],
  3: [[MIDDLE, 0], [MIDDLE, 0.5], [MIDDLE, 1]],
  4: SIDES([0, 1]),
  5: [...SIDES([0, 1]), [MIDDLE, 0.5]],
  6: SIDES([0, 0.5, 1]),
  7: [...SIDES([0, 0.5, 1]), [MIDDLE, 0.25]],
  8: [...SIDES([0, 0.5, 1]), [MIDDLE, 0.25], [MIDDLE, 0.75]],
  9: [...SIDES([0, 1 / 3, 2 / 3, 1]), [MIDDLE, 0.5]],
  10: [...SIDES([0, 1 / 3, 2 / 3, 1]), [MIDDLE, 1 / 6], [MIDDLE, 5 / 6]],
};

/** One card, as wide as `--face`. */
export function CardFace({ card, className }: { card: Card; className?: string }) {
  return (
    <svg viewBox="0 0 60 84" aria-hidden className={cn("block aspect-5/7 w-(--face) rounded-[9%] shadow-[0_1px_3px_#0005]", className)}>
      <CardArt card={card} />
    </svg>
  );
}

/** The drawing on a card, 60 x 84. */
export function CardArt({ card }: { card: Card }) {
  return (
    <>
      <rect width={60} height={84} rx={5.5} fill="#fffdf6" />
      {isJoker(card) ? <JokerFace card={card} /> : <SuitFace card={card} />}
      <rect x={0.5} y={0.5} width={59} height={83} rx={5} fill="none" stroke="#b9ab8c" />
    </>
  );
}

function SuitFace({ card }: { card: Card }) {
  const suit = suitOf(card);
  const rank = rankOf(card);
  const pips = PIPS[rank];
  if (isCourt(rank)) {
    const index = <CourtIndex card={card} />;
    return (
      <>
        <Court rank={rank} suit={suit} />
        {index}
        <g transform="rotate(180 30 42)">{index}</g>
      </>
    );
  }
  return (
    <>
      <text x={10} y={18.5} textAnchor="middle" fontSize={rank === 10 ? 16 : 19} fontWeight={800} letterSpacing={rank === 10 ? -1.5 : 0} fill={suitColor(suit)}>
        {rankText(card)}
      </text>
      <SuitSign suit={suit} x={10} y={27.5} size={11.5} />
      {pips?.map(([column, row]) => (
        <SuitSign key={`${column} ${row}`} suit={suit} x={25 + column * 23} y={16 + row * 52} size={12.5} flipped={row > 0.5} />
      ))}
      {rank === 1 && <SuitSign suit={suit} x={34} y={50} size={34} />}
    </>
  );
}

/** Narrower than on the other cards, to leave room for the picture. */
function CourtIndex({ card }: { card: Card }) {
  const suit = suitOf(card);
  return (
    <>
      <text x={8.8} y={17} textAnchor="middle" fontSize={17.5} fontWeight={800} fill={suitColor(suit)}>
        {rankText(card)}
      </text>
      <SuitSign suit={suit} x={8.8} y={24.6} size={10} />
    </>
  );
}

function JokerFace({ card }: { card: Card }) {
  const color = jokerColor(card);
  return (
    <>
      <Jester color={color} />
      <text fontSize={9.5} fontWeight={800} fill={color === "red" ? RED : INK}>
        {[..."JOKER"].map((letter, i) => (
          <tspan key={i} x={7} y={12 + i * 9} textAnchor="middle">
            {letter}
          </tspan>
        ))}
      </text>
    </>
  );
}

/** The back of a card: the plaid of a sarong. */
export function CardBack({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 84" aria-hidden className={cn("block aspect-5/7 w-(--face) rounded-[9%] shadow-[0_1px_3px_#0005]", className)}>
      <rect width={60} height={84} rx={5.5} fill="#fffdf6" />
      <rect x={4} y={4} width={52} height={76} rx={3} fill="#7c2633" />
      {[15, 30, 45].map((x) => (
        <path key={x} d={`M${x} 4V80`} stroke="#1f2a52" strokeWidth={6} strokeOpacity={0.55} />
      ))}
      {[14, 28, 42, 56, 70].map((y) => (
        <path key={y} d={`M4 ${y}H56`} stroke="#1f2a52" strokeWidth={6} strokeOpacity={0.55} />
      ))}
      <path d="M10 4V80M20 4V80M25 4V80M35 4V80M40 4V80M50 4V80M4 9H56M4 19H56M4 23H56M4 33H56M4 37H56M4 47H56M4 51H56M4 61H56M4 65H56M4 75H56" stroke="#f0cf8c" strokeWidth={0.8} strokeOpacity={0.75} />
      <rect x={0.5} y={0.5} width={59} height={83} rx={5} fill="none" stroke="#b9ab8c" />
    </svg>
  );
}

/** Only what you need to recognise a card, for where there is little room. */
export function MiniCard({ card, className }: { card: Card; className?: string }) {
  const joker = isJoker(card);
  return (
    <svg viewBox="0 0 30 40" aria-hidden className={cn("block aspect-3/4 w-(--mini) shrink-0 rounded-[13%] shadow-[0_1px_2px_#0004]", className)}>
      <rect width={30} height={40} rx={4} fill="#fffdf6" />
      {joker ? (
        <g transform="translate(15 20) scale(0.68) translate(-36 -25)">
          <JesterHead color={jokerColor(card)} />
        </g>
      ) : (
        <>
          <text x={15} y={19} textAnchor="middle" fontSize={19} fontWeight={800} letterSpacing={rankOf(card) === 10 ? -1.5 : 0} fill={suitColor(suitOf(card))}>
            {rankText(card)}
          </text>
          <SuitSign suit={suitOf(card)} x={15} y={29.5} size={14} />
        </>
      )}
      <rect x={0.5} y={0.5} width={29} height={39} rx={3.5} fill="none" stroke="#b9ab8c" />
    </svg>
  );
}

/** Small cards next to each other, with their names for who cannot see them. */
export function MiniCards({ cards, className }: { cards: readonly Card[]; className?: string }) {
  const { t } = useI18n();
  return (
    <span role="img" aria-label={cards.map(t.jengges.cardName).join(", ")} className={cn("flex flex-wrap gap-0.5", className)}>
      {cards.map((card) => (
        <MiniCard key={card} card={card} />
      ))}
    </span>
  );
}

export function MiniCombos({ combos, className, ...place }: { combos: readonly Combo[]; className?: string }) {
  return (
    <span {...place} className={cn("flex flex-wrap gap-x-2 gap-y-1", className)}>
      {combos.map(({ cards }) => (
        <MiniCards key={cards.join()} cards={cards} />
      ))}
    </span>
  );
}
