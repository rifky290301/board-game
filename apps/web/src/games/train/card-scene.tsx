import { DEFAULT_MAP_ID, type Card, type MapId } from "@kj/game/train";
import { createContext, use, type SVGProps } from "react";
import { cardPaint, ROUTE_PAINT } from "./palette";
import { BALI_CARDS } from "./card-art/bali";
import { BANTEN_CARDS } from "./card-art/banten";
import { JABAR_CARDS } from "./card-art/jabar";
import { JAKARTA_CARDS } from "./card-art/jakarta";
import { JATENG_CARDS } from "./card-art/jateng";
import { JATIM_CARDS } from "./card-art/jatim";

const CARD_ART = {
  jakarta: JAKARTA_CARDS,
  jabar: JABAR_CARDS,
  jateng: JATENG_CARDS,
  jatim: JATIM_CARDS,
  bali: BALI_CARDS,
  banten: BANTEN_CARDS,
};

/** The map in play, since every map has its own pictures on the cards. */
export const CardMapContext = createContext<MapId>(DEFAULT_MAP_ID);

/**
 * The picture on a card: a place on the map with a train in front of it.
 * Drawn in a 60 x 40 box. The top left corner stays empty for the symbol.
 * Each scene uses few, large shapes, because cards are under 50 pixels wide on phones.
 */
export function CardScene({ card, ...position }: { card: Card } & SVGProps<SVGSVGElement>) {
  const { sky, ground, art, train } = CARD_ART[use(CardMapContext)][card];
  return (
    <svg viewBox="0 0 60 40" preserveAspectRatio="xMaxYMax slice" {...position}>
      <rect width={60} height={40} fill={sky} />
      {art}
      <rect y={36} width={60} height={4} fill={ground} />
      {train ?? <Train card={card} />}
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
