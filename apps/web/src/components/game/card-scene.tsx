import { COLORS, type Card } from "@kj/game";
import type { ReactNode, SVGProps } from "react";
import { cardPaint, ROUTE_PAINT } from "@/lib/palette";

/**
 * The picture on a card: a place in Jakarta with a train in front of it.
 * Drawn in a 60 x 40 box. The top left corner stays empty for the symbol.
 * Each scene uses few, large shapes, because cards are under 50 pixels wide on phones.
 */
export function CardScene({ card, ...position }: { card: Card } & SVGProps<SVGSVGElement>) {
  const { sky, ground, art } = SCENES[card];
  return (
    <svg viewBox="0 0 60 40" preserveAspectRatio="xMaxYMax slice" {...position}>
      <rect width={60} height={40} fill={sky} />
      {art}
      <rect y={36} width={60} height={4} fill={ground} />
      <Train card={card} />
    </svg>
  );
}

/** Only the place, for the narrow cards in the hand. */
export function CardPlace({ card, className }: { card: Card; className?: string }) {
  const { sky, art, crop = "xMid" } = SCENES[card];
  return (
    <svg
      viewBox="18 0 42 26"
      className={className}
      preserveAspectRatio={`${crop}YMax slice`}
      aria-hidden
    >
      <rect width={60} height={40} fill={sky} />
      {art}
    </svg>
  );
}

function Train({ card }: { card: Card }) {
  const { fill, edge } = cardPaint(card);
  const dark = card === "white" ? "#3f4b58" : edge;
  if (card === "loco") {
    return (
      <g>
        <path d="M-2 23.5H31Q45 24 55.5 32.6Q58 35.4 54 35.4H-2Z" fill="#fff" />
        <path d="M-2 31.6H54.2L55.5 32.6Q56.6 33.8 56.4 34.4H-2Z" fill={ROUTE_PAINT.red.fill} />
        <path d="M37.5 25.8Q44 27.2 49 31H41Q37.5 31 37.5 28Z" fill={fill} />
        {[1, 8, 15, 22, 29].map((x) => (
          <rect key={x} x={x} y={26} width={5} height={3.2} rx={1} fill={fill} />
        ))}
        <rect y={36.6} width={60} height={1.1} fill="#7f93b8" />
      </g>
    );
  }
  return (
    <g>
      <g fill={dark}>
        {[4, 9, 21, 26, 42, 47].map((x) => (
          <circle key={x} cx={x} cy={35.2} r={1.7} />
        ))}
        <rect x={20} y={22.6} width={8} height={2.4} rx={0.6} />
        <rect y={36.6} width={60} height={1.1} />
      </g>
      <path
        d="M-3 24.4H45Q49.4 24.4 51 28L53 33Q53.6 35 51.5 35H-3Z"
        fill="#fff"
        stroke={dark}
        strokeWidth={1}
      />
      <path d="M-3 31.6H52L52.8 33.4H-3Z" fill={card === "white" ? "#8b99a8" : fill} />
      <path d="M43.4 26.4H45.4Q47.9 26.4 49 28.8L49.7 30.4H43.4Z" fill={dark} />
      {[1, 7.4, 19, 25.4, 31.8].map((x) => (
        <rect key={x} x={x} y={26.6} width={4.8} height={3.6} rx={0.7} fill={dark} />
      ))}
      <rect x={14.6} y={24.4} width={1.4} height={10.6} fill={dark} />
      <rect x={38.6} y={26.4} width={2.8} height={8.4} rx={0.5} fill="none" stroke={dark} strokeWidth={0.7} />
    </g>
  );
}

interface Scene {
  sky: string;
  ground: string;
  /** Which side to keep when there is no room for the whole place. */
  crop?: "xMin" | "xMid" | "xMax";
  art: ReactNode;
}

const SCENES: Record<Card, Scene> = {
  // Kota Tua: the old town hall.
  red: {
    sky: ROUTE_PAINT.red.fill,
    ground: "#8f1116",
    art: (
      <g>
        <rect y={24.5} width={60} height={14} fill="#bf2328" />
        <path d="M39 .8V4" stroke="#8f1116" strokeWidth={0.9} />
        <path d="M35.6 6.2Q39 .8 42.4 6.2Z" fill="#8f1116" />
        <rect x={36.6} y={6} width={4.8} height={4} fill="#ffd3c7" />
        <path d="M20 15 24 9H54.5L59.5 15Z" fill="#8f1116" />
        <rect x={21.8} y={14.6} width={35.6} height={12} fill="#ffd3c7" />
        <path d="M32 15 39 9.8 46 15Z" fill="#ffd3c7" />
        <g fill="#a8161c">
          {[23.6, 28, 32.4, 43.2, 47.8, 52.4].map((x) => (
            <rect key={x} x={x} y={17} width={2.6} height={4.4} />
          ))}
          <path d="M37 24V18.6Q39 16 41 18.6V24Z" />
        </g>
      </g>
    ),
  },
  // Ancol: sunset over the bay.
  orange: {
    sky: ROUTE_PAINT.orange.fill,
    ground: "#8a3f00",
    crop: "xMax",
    art: (
      <g>
        <circle cx={37} cy={16} r={11.5} fill="#ffd45e" />
        <rect y={18.5} width={60} height={22} fill="#c95c08" />
        <g stroke="#ffd45e" strokeWidth={1.1} strokeLinecap="round">
          <path d="M29 20.6H45M32.5 22.8H41.5" />
        </g>
        <g fill="#5e2700">
          <path d="M49.4 5V17H43.6Q48 12 49.4 5Z" />
          <path d="M50.6 7.4Q54.8 11.4 55.4 17H50.6Z" />
          <path d="M43.5 18H56.5L54.4 21.4H45.8Z" />
        </g>
      </g>
    ),
  },
  // Setu Babakan: a Betawi house and an ondel-ondel.
  yellow: {
    sky: ROUTE_PAINT.yellow.fill,
    ground: "#8a6400",
    crop: "xMin",
    art: (
      <g>
        <rect y={24.5} width={60} height={14} fill="#e0b200" />
        <rect x={22} y={15} width={19} height={11} fill="#fff3bf" />
        <g fill="#8a6400">
          <path d="M18.8 15.6 24.8 7H38.2L44.2 15.6Z" />
          <rect x={28.9} y={18.4} width={4.6} height={8} />
          <rect x={23.6} y={18.4} width={3.4} height={3.8} />
          <rect x={35.4} y={18.4} width={3.4} height={3.8} />
        </g>
        <path
          d="M20.5 15.6l1.375 2 1.375-2 1.375 2 1.375-2 1.375 2 1.375-2 1.375 2 1.375-2 1.375 2 1.375-2 1.375 2 1.375-2 1.375 2 1.375-2 1.375 2 1.375-2Z"
          fill="#fff"
        />
        <g stroke="#1d7a3a" strokeWidth={1} strokeLinecap="round">
          <path d="M52 11 46.6 7.6M52 11 48.6 4.6M52 11V3.4M52 11 55.4 4.6M52 11 57.4 7.6" />
        </g>
        <path d="M46.4 27 48 16.6H56L57.6 27Z" fill="#1f4fa3" />
        <path d="M48 16.6 55.4 27H52L47.4 20.4Z" fill="#fff" />
        <circle cx={52} cy={12.6} r={4} fill="#c62828" />
        <g fill="#fff">
          <circle cx={50.5} cy={12} r={0.9} />
          <circle cx={53.5} cy={12} r={0.9} />
          <rect x={50.4} y={14} width={3.2} height={0.9} />
        </g>
      </g>
    ),
  },
  // Ragunan: a giraffe between the trees.
  green: {
    sky: ROUTE_PAINT.green.fill,
    ground: "#0f5223",
    crop: "xMax",
    art: (
      <g>
        <g fill="#176a2f">
          <circle cx={24} cy={17} r={6.5} />
          <circle cx={31} cy={13} r={6.5} />
          <circle cx={33} cy={20} r={6} />
          <circle cx={58.5} cy={15} r={6} />
          <rect y={22} width={60} height={18} />
        </g>
        <g stroke="#ffdc7d" strokeLinecap="round" fill="none">
          <path d="M46.4 18.6 42.2 6.4" strokeWidth={3.2} />
          <path d="M41.6 5.6 38.4 6.8" strokeWidth={2.8} />
          <path d="M46 19V27M48.6 19V27M52.6 19V27M55 19V27" strokeWidth={1.6} />
          <path d="M42.4 5V2.6M43.6 5.2 44.2 3" strokeWidth={0.9} />
        </g>
        <rect x={44.6} y={15.4} width={11.6} height={6.4} rx={3} fill="#ffdc7d" />
        <g fill="#b0701a">
          <circle cx={43.4} cy={9.6} r={0.9} />
          <circle cx={45} cy={13.2} r={1} />
          <circle cx={47.4} cy={18} r={1.1} />
          <circle cx={50.6} cy={17.6} r={1.2} />
          <circle cx={53.6} cy={18.8} r={1} />
        </g>
      </g>
    ),
  },
  // Tanjung Priok: a harbour crane.
  blue: {
    sky: ROUTE_PAINT.blue.fill,
    ground: "#0b3866",
    art: (
      <g>
        <rect y={20.5} width={60} height={20} fill="#1a66b3" />
        <g stroke="#0b3866" strokeLinejoin="round" fill="none">
          <path d="M38 27 40 9H48L50 27M39.2 17H48.8" strokeWidth={1.8} />
          <path d="M20.5 9H59.5" strokeWidth={2.2} />
          <path d="M22 8.6 43 2 58.5 8.6M43 2V9" strokeWidth={1} />
          <path d="M28.4 9V14M32.4 9V14" strokeWidth={0.8} />
        </g>
        <rect x={25} y={13.6} width={10.8} height={5} fill="#ffd45e" />
        <g stroke="#0b3866" strokeWidth={0.6}>
          <path d="M27.7 13.6V18.6M30.4 13.6V18.6M33.1 13.6V18.6" />
        </g>
        <rect x={51.5} y={14.4} width={9} height={4.4} fill="#cfe7fc" />
        <rect x={51.5} y={19} width={9} height={5} fill="#7dbcf5" />
      </g>
    ),
  },
  // Senayan: the stadium under its floodlights.
  purple: {
    sky: ROUTE_PAINT.purple.fill,
    ground: "#43186f",
    art: (
      <g>
        <rect y={24.5} width={60} height={14} fill="#6f35ab" />
        <path d="M23 5 30 17H46L25 3.4Z" fill="#fff" fillOpacity={0.28} />
        <path d="M56 5 49 17H33L54 3.4Z" fill="#fff" fillOpacity={0.28} />
        <path d="M22.5 5V20M56.5 5V20" stroke="#43186f" strokeWidth={1.3} />
        <g fill="#fff">
          <rect x={19.8} y={2.4} width={5.6} height={3.2} rx={0.6} />
          <rect x={53.6} y={2.4} width={5.6} height={3.2} rx={0.6} />
        </g>
        <path d="M18.5 17H60.5L58.5 27H20.5Z" fill="#54228a" />
        <g stroke="#b98be6" strokeWidth={1}>
          <path d="M24 19V26M29 20V26M34 21V26M39.5 21V26M45 21V26M50 20V26M55 19V26" />
        </g>
        <ellipse cx={39.5} cy={16.4} rx={21} ry={5} fill="#e3cdf8" />
        <ellipse cx={39.5} cy={16.6} rx={13.5} ry={2.7} fill="#43186f" />
      </g>
    ),
  },
  // Kuningan: office towers at night.
  black: {
    sky: ROUTE_PAINT.black.fill,
    ground: "#0a0d11",
    crop: "xMin",
    art: (
      <g>
        <rect y={25} width={60} height={14} fill="#1a1f26" />
        <circle cx={54} cy={6.5} r={3.6} fill="#ffe9a8" />
        <g fill="#56616f">
          <rect x={19.5} y={13} width={8} height={14} />
          <rect x={33.5} y={9} width={6} height={18} />
          <rect x={48} y={13.5} width={7} height={14} />
        </g>
        <g fill="#0f1318">
          <path d="M25 27V10L33 7V27Z" />
          <path d="M39 27V5L42.4 2.4 46.6 5V27Z" />
          <rect x={53.4} y={16.5} width={7} height={11} />
        </g>
        <path d="M42.6 0V4" stroke="#0f1318" strokeWidth={0.9} />
        <g fill="#ffd45e">
          <path d="M26.8 12.4h1.8v1.8h-1.8zM29.8 12.4h1.8v1.8h-1.8zM26.8 16h1.8v1.8h-1.8zM29.8 19.6h1.8v1.8h-1.8z" />
          <path d="M40.6 7.4h1.8v1.8h-1.8zM43.4 11h1.8v1.8h-1.8zM40.6 14.6h1.8v1.8h-1.8zM43.4 14.6h1.8v1.8h-1.8zM40.6 18.2h1.8v1.8h-1.8z" />
          <path d="M55 18.6h1.8v1.8h-1.8zM21.4 15.4h1.8v1.8h-1.8zM50.4 16h1.8v1.8h-1.8z" />
        </g>
      </g>
    ),
  },
  // Monas.
  white: {
    sky: "#f6f9fb",
    ground: "#aab6c2",
    art: (
      <g>
        <g fill="#d5dfe8">
          <path d="M20 15a3 3 0 0 1 3-3a4 4 0 0 1 7.4 0a3 3 0 0 1 1.6 3Z" />
          <path d="M46 11a2.8 2.8 0 0 1 2.8-2.8a3.8 3.8 0 0 1 7 0a2.8 2.8 0 0 1 2.7 2.8Z" />
          <rect y={23.5} width={60} height={14} />
        </g>
        <path d="M36.4 18.4 37.9 7.6H41.1L42.6 18.4Z" fill="#74828f" />
        <path d="M30 18H49L44.6 23H34.4Z" fill="#55626f" />
        <rect x={35.6} y={22.6} width={7.8} height={4} fill="#74828f" />
        <rect x={36.4} y={6} width={6.2} height={1.9} rx={0.5} fill="#55626f" />
        <path d="M39.6 .4Q43.2 3.6 41.4 6.2H37.6Q35.6 3.6 39.6 .4Z" fill="#f2a500" />
      </g>
    ),
  },
  // Halim: the high-speed train, with a line in every colour.
  loco: {
    sky: cardPaint("loco").fill,
    ground: "#081733",
    art: (
      <g fill="none" strokeWidth={2.15}>
        {COLORS.map((color, i) => (
          <path
            key={color}
            d={`M62 ${2.6 + i * 2.1}H${41 + i * 0.87}L${41 + i * 0.87 - (26 - i * 2.1)} ${28.6}`}
            stroke={color === "black" ? "#6b7889" : ROUTE_PAINT[color].fill}
          />
        ))}
      </g>
    ),
  },
};
