import type { Suit } from "@kj/game/jengges";

/*
 * The court cards and the jokers, in the classic style with two heads: a few full colours within firm black lines.
 * Everything is drawn in the 60 x 84 of a card.
 */

const RED = "#d3202c";
const YELLOW = "#ffc62e";
const BLUE = "#1c4fa6";
const BLACK = "#15151d";
const WHITE = "#fffdf6";

/** The robe, what goes with it, and the trimmings. */
const ROBES: Record<Suit, { robe: string; second: string }> = {
  spade: { robe: BLUE, second: RED },
  heart: { robe: RED, second: BLUE },
  club: { robe: BLACK, second: RED },
  diamond: { robe: RED, second: BLACK },
};
type Robe = (typeof ROBES)[Suit];

const LINES = { stroke: BLACK, strokeWidth: 0.9, strokeLinejoin: "round", strokeLinecap: "round" } as const;
/** Leaves room for the rank in two corners. */
const FRAME = "M16.5 4.5H55.5V53H43.5V79.5H4.5V31H16.5Z";
const HALVES = { 11: Jack, 12: Queen, 13: King } as const;

export type CourtRank = keyof typeof HALVES;
export const isCourt = (rank: number): rank is CourtRank => rank in HALVES;

export function Court({ rank, suit }: { rank: CourtRank; suit: Suit }) {
  const Half = HALVES[rank];
  const half = <Half {...ROBES[suit]} />;
  return (
    <g {...LINES} fill="none">
      <path d={FRAME} fill={WHITE} stroke="none" />
      {half}
      <g transform="rotate(180 30 42)">{half}</g>
      {/* The sash hides where the two halves meet. */}
      <path d="M4.5 34.3 55.5 46.6V49.7L4.5 37.4Z" fill={YELLOW} />
      {[9, 16, 23, 30, 37, 44, 51].map((x) => (
        <path key={x} d="M-2 0 0-1.5 2 0 0 1.5Z" transform={`translate(${x} ${42 + (x - 30) * 0.241}) rotate(13.5)`} fill={x % 2 ? RED : BLUE} stroke="none" />
      ))}
      <path d={FRAME} stroke={BLUE} strokeWidth={1} strokeLinejoin="miter" />
    </g>
  );
}

const BODY = "M4.5 36V34.8C12 31.8 20 29.5 28 28H42C47.5 28.8 52 31 55.5 34V48Z";

/** Eyes, nose and brows, for a face with its middle at 35. */
function Features({ brows = 0 }: { brows?: number }) {
  return (
    <>
      <path d={`M30.4 ${15.4 - brows}Q32 ${14.1 - brows} 33.6 ${15.2 - brows}M36.6 ${15.2 - brows}Q38.2 ${14.1 - brows} 39.7 ${15.4 - brows}`} strokeWidth={0.8 + brows / 2} />
      <path d="M30.6 17.5Q32.1 16 33.6 17.5M36.6 17.5Q38.1 16 39.5 17.5" strokeWidth={0.7} />
      <circle cx={32.2} cy={17.5} r={0.85} fill={BLACK} stroke="none" />
      <circle cx={38.1} cy={17.5} r={0.85} fill={BLACK} stroke="none" />
      <path d="M35.3 16.6 36.3 20.2H34.5" strokeWidth={0.7} />
    </>
  );
}

function Hand({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-3-2.2C-1-3.4 2-3.2 3-2V2C2 3.4-1.6 3.4-3 2.2Z" fill={WHITE} />
      <path d="M-3-.8H.6M-3 .7H.6" strokeWidth={0.6} />
    </g>
  );
}

function King({ robe, second }: Robe) {
  return (
    <>
      <path d={BODY} fill={robe} />
      <path d="M8 34.2 12 36.6M12.5 32.5 17.5 37.6M17.5 31 23.5 38.8" stroke={YELLOW} strokeWidth={1.5} />
      <path d="M31.5 36H38.5V44L31.5 42.3Z" fill={second} />
      <path d="M35 37 36.8 39 35 41 33.2 39Z" fill={YELLOW} strokeWidth={0.5} />
      {/* The fur around the shoulders. */}
      <path d="M26 28.3 21.8 30C24 36 29 38.3 35 38.3S46 36 48.2 30.2L44 28.3Z" fill={WHITE} />
      <path d="M25 31.2 26.2 32.4M28 34.2 28.9 35.6M32.2 35.4 32.5 37M37.6 35.4 37.3 37M41.9 34.2 41 35.6M45 31.2 43.8 32.4" strokeWidth={1.1} />
      {/* The sword. */}
      <path d="M49.4 8.2 51 5.6 52.6 8.2V33H49.4Z" fill={WHITE} />
      <path d="M51 8.5V32" strokeWidth={0.5} />
      <path d="M46.8 31.6H55.2V34H46.8Z" fill={YELLOW} />
      <path d="M50 34H52V43H50Z" fill={second} />
      <Hand x={51} y={38.4} />
      {/* Hair, face and beard. */}
      <path d="M29.5 12C25.8 15.5 27 21 23.8 25.2 24.6 28.6 29 28.8 30.5 25.5ZM40.5 12C44.2 15.5 43 21 46.2 25.2 45.4 28.6 41 28.8 39.5 25.5Z" fill={YELLOW} />
      <path d="M28.6 15.5C27.4 19 28 22.5 26 25.8M41.4 15.5C42.6 19 42 22.5 44 25.8" strokeWidth={0.6} />
      <path d="M29.3 12H40.7V21C40.7 25.5 38.5 28 35 28S29.3 25.5 29.3 21Z" fill={WHITE} />
      <path d="M29.3 19.5C28.8 26.5 30.4 32 33.4 34.2L35 32 36.6 34.2C39.6 32 41.2 26.5 40.7 19.5 39.6 22.4 37.4 21.4 35 22.2 32.6 21.4 30.4 22.4 29.3 19.5Z" fill={YELLOW} />
      <path d="M31 24.5C31.2 27.5 32 29.8 33.2 31.4M39 24.5C38.8 27.5 38 29.8 36.8 31.4M35 27V30.5" strokeWidth={0.6} />
      <path d="M33.2 24.3Q35 23.4 36.8 24.3 35 26 33.2 24.3Z" fill={RED} strokeWidth={0.5} />
      <Features brows={0.5} />
      {/* The crown. */}
      <path d="M28.3 10.5 26 5.8 30.6 8 35 5.2 39.4 8 44 5.8 41.7 10.5Z" fill={second} />
      <path d="M28.2 13.4 27 9.2Q35 6.8 43 9.2L41.8 13.4Q35 11.4 28.2 13.4Z" fill={YELLOW} />
      <path d="M35 8.6 36.5 10.1 35 11.6 33.5 10.1Z" fill={RED} strokeWidth={0.5} />
      <path d="M30.6 10.8H30.7M39.3 10.8H39.4" stroke={BLUE} strokeWidth={1.9} />
    </>
  );
}

function Queen({ robe, second }: Robe) {
  return (
    <>
      <path d={BODY} fill={robe} />
      <path d="M8 34.8H8.1M12.5 33.6H12.6M12 36.4H12.1M17 32.4H17.1M17 36H17.1M21.5 37.8H21.6M48 36H48.1M47.5 41H47.6M44 38H44.1" stroke={YELLOW} strokeWidth={1.9} />
      {/* The veil falls over the shoulders. */}
      <path d="M35 8.5C27 8.5 25.6 15 25.2 21 24.9 26 23.4 29.6 20.8 32.6 24.6 34.8 28.4 34.4 31 32H39C41.6 34.4 45.4 34.8 49.2 32.6 46.6 29.6 45.1 26 44.8 21 44.4 15 43 8.5 35 8.5Z" fill={second} />
      <path d="M26.9 21C26.6 26.4 25.4 29.8 23.6 32.4M43.1 21C43.4 26.4 44.6 29.8 46.4 32.4" stroke={YELLOW} strokeWidth={1.1} />
      {/* Hair, neck and face. */}
      <path d="M35 10C28.6 10 27.3 15 28.2 19.5 27 22.5 28 26.4 31 26.6H39C42 26.4 43 22.5 41.8 19.5 42.7 15 41.4 10 35 10Z" fill={YELLOW} />
      <path d="M32.6 24V30.5L35 34 37.4 30.5V24Z" fill={WHITE} />
      <path d="M35 12.4C31.6 12.6 30 15 30 18.6 30 23.4 32.3 26.6 35 26.6S40 23.4 40 18.6C40 15 38.4 12.6 35 12.4Z" fill={WHITE} />
      <path d="M29.3 15.5C29 19 29.8 22 29.4 24.8M40.7 15.5C41 19 40.2 22 40.6 24.8" strokeWidth={0.6} />
      <Features />
      <path d="M33.3 22.9Q34.3 22 35 22.5 35.7 22 36.7 22.9 35 24.8 33.3 22.9Z" fill={RED} strokeWidth={0.5} />
      {/* The neckline, with a jewel. */}
      <path d="M28.5 31.4 35 38.6 41.5 31.4 44 33 35 42.9 26 33Z" fill={YELLOW} />
      <circle cx={35} cy={40} r={1.5} fill={RED} strokeWidth={0.6} />
      <path d="M31 34.2H31.1M39 34.2H39.1" stroke={BLUE} strokeWidth={1.6} />
      {/* The crown. */}
      <path d="M30.2 11.6 28.4 6.2 32.3 8.4 35 5.2 37.7 8.4 41.6 6.2 39.8 11.6Q35 10.2 30.2 11.6Z" fill={YELLOW} />
      <path d="M35 8.2H35.1M32 9.7H32.1M38 9.7H38.1" stroke={RED} strokeWidth={1.5} />
      {/* The flower. */}
      <path d="M50 24V43" stroke={BLACK} strokeWidth={1.3} />
      <path d="M50 30.5Q46.4 30 46 26.8 49.4 27 50 30.5ZM50 32.5Q53.6 32 54 28.8 50.6 29 50 32.5Z" fill={BLUE} strokeWidth={0.6} />
      {[0, 72, 144, 216, 288].map((turn) => (
        <circle key={turn} cx={50} cy={16.5} r={2.2} transform={`rotate(${turn} 50 19.4)`} fill={RED} strokeWidth={0.7} />
      ))}
      <circle cx={50} cy={19.4} r={1.7} fill={YELLOW} strokeWidth={0.7} />
      <Hand x={50} y={38.4} />
    </>
  );
}

function Jack({ robe, second }: Robe) {
  return (
    <>
      <path d={BODY} fill={robe} />
      <path d="M9 33 8 36.5M14 31.4 12.6 37.6M19 29.9 17.2 38.8M24 28.9 22.4 40" stroke={YELLOW} strokeWidth={1.5} />
      <path d="M27 28.2 35 43.2 43 28.2Z" fill={second} />
      <path d="M31 32H39M32.8 35.6H37.2M34.2 39H35.8" stroke={YELLOW} strokeWidth={1.5} />
      {/* The halberd. */}
      <path d="M49.9 12H51.9V47.2L49.9 46.7Z" fill={YELLOW} />
      <path d="M50.9 5.4 52.6 9.5V11L54.8 13.4 52.6 16V18.5H49.2V16.2C47.6 17.2 46.5 18.4 45.9 20 44.6 16 44.6 12.4 45.9 8.6 46.5 10 47.6 11 49.2 11.6V9.5Z" fill={WHITE} />
      <Hand x={50.9} y={38.4} />
      {/* The feather, hair, face and cap. */}
      <path d="M29.5 12C26.4 15 27.8 20 25 23.6 24.2 27.4 29 28.8 31 25.5ZM40.5 12C43.6 15 42.2 20 45 23.6 45.8 27.4 41 28.8 39 25.5Z" fill={YELLOW} />
      <path d="M28.6 15C27.6 18.6 28.6 22 27.2 25.4M41.4 15C42.4 18.6 41.4 22 42.8 25.4" strokeWidth={0.6} />
      <path d="M32.6 24V29L35 31.6 37.4 29V24Z" fill={WHITE} />
      <path d="M29.6 12H40.4V19.5C40.4 24 38 26.8 35 26.8S29.6 24 29.6 19.5Z" fill={WHITE} />
      <Features />
      <path d="M33.3 23.2Q35 22.3 36.7 23.2 35 24.7 33.3 23.2Z" fill={RED} strokeWidth={0.5} />
      <path d="M26.4 11.8C24.6 7.4 29 5.2 35 5.2S45.4 7.4 43.6 11.8Q35 9 26.4 11.8Z" fill={second} />
      <path d="M26.2 14 26 11.2Q35 8 44 11.2L43.8 14Q35 11 26.2 14Z" fill={YELLOW} />
      <path d="M30 11.7H30.1M35 10.9H35.1M40 11.7H40.1" stroke={RED} strokeWidth={1.6} />
    </>
  );
}

const JESTER = { red: { first: RED, second: BLUE, trim: YELLOW, lips: RED }, black: { first: BLACK, second: "#8b8f9c", trim: WHITE, lips: BLACK } };
export type JesterColor = keyof typeof JESTER;

/** The head of the joker with its cap and bells, around 36, 30. */
export function JesterHead({ color }: { color: JesterColor }) {
  const { first, second, trim, lips } = JESTER[color];
  return (
    <g {...LINES} fill="none">
      <path d="M28 26C25 15 18 13 17.4 24 14 15 20 7 27.5 9.5 31 10.7 33 14 34 19Z" fill={first} />
      <path d="M44 26C47 15 54 13 54.6 24 58 15 52 7 44.5 9.5 41 10.7 39 14 38 19Z" fill={second} />
      <path d="M28 26C28 17 31 13 34.5 8.5 38 7 41 8 42.5 11 40.5 10.8 39.6 11.6 39.8 13.4 42.6 16.6 44 20.6 44 26Z" fill={trim} />
      {[[17.2, 25.6], [54.8, 25.6], [43, 12.6]].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <circle r={2.4} fill={color === "red" ? YELLOW : WHITE} />
          <path d="M-1.2.6H1.2M0 .6V2" strokeWidth={0.6} />
        </g>
      ))}
      <path d="M28 25H44V33C44 39 40.5 43 36 43S28 39 28 33Z" fill={WHITE} />
      <path d="M27 26.6V23.4Q36 19.8 45 23.4V26.6Q36 23 27 26.6Z" fill={second} />
      <path d="M30 28.6 33.6 27.9M42 28.6 38.4 27.9" strokeWidth={1.1} />
      <path d="M30.2 31.4Q32 29.4 33.8 31.4ZM38.2 31.4Q40 29.4 41.8 31.4Z" strokeWidth={0.7} />
      <circle cx={32.3} cy={31} r={0.9} fill={BLACK} stroke="none" />
      <circle cx={39.7} cy={31} r={0.9} fill={BLACK} stroke="none" />
      <path d="M36 30.6 37.6 34.4H35" strokeWidth={0.8} />
      <path d="M30.2 35.6Q36 38.4 41.8 35.6 40.4 40.8 36 40.8T30.2 35.6Z" fill={WHITE} />
      <path d="M31.6 38.4Q36 40 40.4 38.4 39 40.8 36 40.8T31.6 38.4Z" fill={lips} strokeWidth={0.5} />
    </g>
  );
}

/** The joker of a card: the head, a ruff and a suit of diamonds. */
export function Jester({ color }: { color: JesterColor }) {
  const { first, second, trim } = JESTER[color];
  return (
    <>
      <g {...LINES} fill="none">
        <path d="M13 80C13 62 19 52 28 49H44C52 52 56.5 60 56.5 72V80Z" fill={first} />
        <path d="M36 50 44.5 65 36 80 27.5 65Z" fill={trim} />
        <path d="M36 57 40 65 36 73 32 65Z" fill={second} />
        <path d="M19 62 27.5 65 21 80H13C13.2 72 15 66.5 19 62ZM53 62 44.5 65 51 80H56.5V72C56.5 68 55 65 53 62Z" fill={second} />
        <path d="M36 47 24 45 20.5 52 26 51.5 27.5 57 32 53 36 58.5 40 53 44.5 57 46 51.5 51.5 52 48 45Z" fill={color === "red" ? YELLOW : WHITE} />
        <path d="M29 41.5 21.5 46 27 47.5 30 52 34 48.5 38 52 42 48.5 45 47.5 50.5 46 43 41.5Z" fill={WHITE} />
      </g>
      <JesterHead color={color} />
    </>
  );
}
