import { COLORS, type Card } from "@kj/game/train";
import type { CSSProperties, ReactNode } from "react";
import { cardPaint, ROUTE_PAINT, SYMBOL_PATHS } from "./palette";
import { cn } from "@/lib/utils";
import { CardScene } from "./card-scene";

export function CardSymbol({ card, className }: { card: Card; className?: string }) {
  if (card === "loco") {
    return (
      <svg viewBox="0 0 10 10" className={className} aria-hidden>
        {COLORS.map((color, i) => (
          <path
            key={color}
            d="M5 5 L5 .4 A4.6 4.6 0 0 1 8.25 1.75 Z"
            transform={`rotate(${i * 45} 5 5)`}
            fill={ROUTE_PAINT[color].fill}
          />
        ))}
        <circle cx={5} cy={5} r={1.7} fill="#fff" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 10 10" className={className} aria-hidden>
      <path d={SYMBOL_PATHS[card]} fill="currentColor" />
    </svg>
  );
}

/** A train card: a place on the map in the colour of the card, with a train in front. */
export function TrainCard({
  card,
  shine = false,
  className,
}: {
  card: Card;
  /** Lets light run over a locomotive now and then. */
  shine?: boolean;
  className?: string;
}) {
  const { edge, ink } = cardPaint(card);
  return (
    <Frame edge={edge} className={className} art={<CardScene card={card} {...INSIDE} />}>
      <span className="absolute top-[12%] left-[8%] w-[24%]" style={{ color: ink }}>
        <CardSymbol card={card} className="w-full" />
      </span>
      {shine && card === "loco" && (
        <span className="absolute inset-x-[4%] inset-y-[6%] animate-shine bg-[linear-gradient(110deg,transparent_42%,rgb(255_255_255/0.45)_50%,transparent_58%)] bg-size-[300%_100%] bg-no-repeat" />
      )}
    </Frame>
  );
}

/** A card of which only the edge can be seen, because another one lies on top of it. */
export function CardEdge({
  card,
  className,
  style,
}: {
  card: Card;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <span
      className={cn(CARD_SHAPE, "bg-white", className)}
      style={{ boxShadow: cardShadow(cardPaint(card).edge), ...style }}
      aria-hidden
    />
  );
}

export function CardBack({ className }: { className?: string }) {
  return (
    <Frame
      edge="#10264f"
      className={className}
      art={
        <svg viewBox="0 0 60 40" preserveAspectRatio="xMidYMid slice" {...INSIDE}>
          <rect width={60} height={40} fill="#e3ebf4" />
          <g fill="none" strokeWidth={4.5} strokeLinejoin="round">
            <path d="M-4 12H18L32 26H64" stroke={ROUTE_PAINT.red.fill} />
            <path d="M-4 30H12L30 12H64" stroke={ROUTE_PAINT.blue.fill} />
            <path d="M44 -4V44" stroke={ROUTE_PAINT.green.fill} />
          </g>
          <g fill="#fff" stroke="#10264f" strokeWidth={2}>
            <circle cx={21.5} cy={20.5} r={3.5} />
            <circle cx={44} cy={12} r={3.5} />
            <circle cx={44} cy={26} r={3.5} />
          </g>
        </svg>
      }
    />
  );
}

const CARD_SHAPE = "block aspect-[3/2] rounded-[6%/9%]";

function cardShadow(edge: string): string {
  return `0 0 0 1px ${edge}80, 0 1px 3px 1px rgb(16 38 79 / 0.16)`;
}

/** Where the picture goes on a card of 66 x 44. */
const INSIDE = { x: 2.5, y: 2.5, width: 61, height: 39 };

/** The white edge of a card. Part of the drawing, so that it suits every size. */
function Frame({
  edge,
  art,
  className,
  children,
}: {
  edge: string;
  art: ReactNode;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <span
      className={cn("relative", CARD_SHAPE, className)}
      style={{ boxShadow: cardShadow(edge) }}
      aria-hidden
    >
      <svg viewBox="0 0 66 44" className="block size-full">
        <rect width={66} height={44} rx={4} fill="#fff" />
        {art}
        {/* Rounds the corners of the picture. */}
        <path
          fillRule="evenodd"
          fill="#fff"
          d="M4 0H62A4 4 0 0 1 66 4V40A4 4 0 0 1 62 44H4A4 4 0 0 1 0 40V4A4 4 0 0 1 4 0ZM5 2.5A2.5 2.5 0 0 0 2.5 5V39A2.5 2.5 0 0 0 5 41.5H61A2.5 2.5 0 0 0 63.5 39V5A2.5 2.5 0 0 0 61 2.5Z"
        />
      </svg>
      {children}
    </span>
  );
}
