import { COLORS, type Card } from "@kj/game";
import { cn } from "@/lib/utils";
import { cardPaint, ROUTE_PAINT, SYMBOL_PATHS } from "@/lib/palette";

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

/** A train card: a coloured carriage, or a locomotive with every colour on it. */
export function TrainCard({ card, className }: { card: Card; className?: string }) {
  const paint = cardPaint(card);
  return (
    <span
      className={cn(
        "relative block aspect-[3/2] overflow-hidden rounded-md border-2",
        className,
      )}
      style={{ background: paint.fill, borderColor: paint.edge, color: paint.ink }}
      aria-hidden
    >
      <CardSymbol card={card} className="absolute top-[8%] left-[6%] w-[28%]" />
      <svg viewBox="0 0 60 20" className="absolute inset-x-[6%] bottom-[8%]">
        <path
          d={
            card === "loco"
              ? "M4 16V4.5Q4 1 7.5 1H42Q50 1 56 11.5L57 16Z"
              : "M3 16V4Q3 1 6 1H54Q57 1 57 4V16Z"
          }
          fill="currentColor"
          fillOpacity={0.92}
        />
        <g fill={paint.fill}>
          <rect x={9} y={4.5} width={9} height={5.5} rx={1} />
          <rect x={21.5} y={4.5} width={9} height={5.5} rx={1} />
          <rect x={34} y={4.5} width={9} height={5.5} rx={1} />
          {card === "loco" ? (
            <path d="M45.5 4.5Q49 5.5 51.5 10H45.5Z" />
          ) : (
            <rect x={46} y={4.5} width={6} height={5.5} rx={1} />
          )}
        </g>
        <g fill="currentColor">
          <circle cx={14} cy={17.2} r={2.3} />
          <circle cx={46} cy={17.2} r={2.3} />
        </g>
      </svg>
    </span>
  );
}

export function CardBack({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative block aspect-[3/2] overflow-hidden rounded-md border-2 border-primary bg-card",
        className,
      )}
      aria-hidden
    >
      <svg viewBox="0 0 60 40" className="size-full" preserveAspectRatio="xMidYMid slice">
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
    </span>
  );
}
