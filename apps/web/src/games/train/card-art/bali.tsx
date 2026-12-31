import { COLORS, type Card } from "@kj/game/train";
import { cardPaint, ROUTE_PAINT } from "../palette";
import type { CardArt } from "./jakarta";

const STAR = "l.5 1.1 1.2 .1-.9 .8 .3 1.2-1.1-.6-1.1 .6 .3-1.2-.9-.8 1.2-.1Z";

/** Roofs of a meru from the bottom to the top, around x = 0. */
function Tiers({ count, wide, fill }: { count: number; wide: number; fill: string }) {
  return Array.from({ length: count }, (_, i) => {
    const half = wide * (1 - (i * 0.62) / count);
    const y = -i * 3;
    return <path key={i} d={`M${-half} ${y}L${-half * 0.4} ${y - 2.6}H${half * 0.4}L${half} ${y}Z`} fill={fill} />;
  });
}

export const BALI_CARDS: Record<Card, CardArt> = {
  // Uluwatu: the kecak dance around the fire.
  red: {
    sky: ROUTE_PAINT.red.fill,
    ground: "#8f1116",
    art: (
      <g>
        <circle cx={38} cy={12} r={11} fill="#ff8a5c" />
        <path d="M10 25Q20 18 38 18Q56 18 66 25V40H10Z" fill="#8f1116" />
        <path d="M38 3Q43.6 9 42.4 13.6Q41.6 17.4 38 17.4Q34.4 17.4 33.6 13.6Q33.2 10.6 35.6 8.4Q36 10.4 37 10.4Q38.8 7 38 3Z" fill="#ffd45e" />
        <path d="M38.4 10Q41 13 40.2 15.2Q39.4 16.8 38 16.8Q36.2 16.8 36 14.8Q36.4 12.6 38.4 10Z" fill="#fff3cf" />
        {[20, 27, 49, 56].map((x, i) => (
          <g key={x} transform={`translate(${x} ${i === 0 || i === 3 ? 22.6 : 21})`}>
            <path d="M-2.6 0V-5Q0 -7 2.6 -5V0Z" fill="#4e070b" />
            <path d="M-2.2 -4.6-4 -9.6M2.2 -4.6 4 -9.6" stroke="#4e070b" strokeWidth={1.6} strokeLinecap="round" />
            <circle cy={-8} r={1.9} fill="#4e070b" />
            <path d="M-2.6 0V-2H2.6V0Z" fill="#fff" />
            <path d="M-2.6 0h1.3v-1h1.3v1h1.3v-1h1.3v-1h-1.3v1h-1.3v-1h-1.3v1h-1.3z" fill="#1a1f26" />
          </g>
        ))}
      </g>
    ),
  },
  // Tanah Lot: the temple on its rock at sunset.
  orange: {
    sky: ROUTE_PAINT.orange.fill,
    ground: "#8a3f00",
    art: (
      <g>
        <circle cx={27} cy={13} r={8} fill="#ffe08a" />
        <rect y={17.5} width={60} height={22} fill="#c95c08" />
        <path d="M19 19.6H35M22 21.8H32" stroke="#ffe08a" strokeWidth={1.2} strokeLinecap="round" />
        <path d="M31 22Q30 15.6 35 13.4Q41 11.4 50 11.8Q57 12.4 60 16.4Q62 20 61 23.6H31Z" fill="#6b2f00" />
        <path d="M33 14.8Q40 10.6 49 11Q56.6 11.4 60 16Q54 14 46 14.2Q38 14.2 33 14.8Z" fill="#8a5a10" />
        <g transform="translate(43 11.8)">
          <path d="M-1.4 0V-9H1.4V0Z" fill="#6b2f00" />
          <g transform="translate(0 -1)">
            <Tiers count={3} wide={5.2} fill="#4a2000" />
          </g>
        </g>
        <g transform="translate(52.6 12.4)">
          <Tiers count={2} wide={3.8} fill="#4a2000" />
        </g>
        <path d="M36 11.8Q35 8.6 37.6 7.4Q40 8.4 39 11.4Z" fill="#8a5a10" />
        <path d="M26 24q2.4 -2 4.8 0t4.8 0t4.8 0t4.8 0t4.8 0t4.8 0t4.8 0" fill="none" stroke="#fff0d6" strokeWidth={1.2} strokeLinecap="round" />
      </g>
    ),
  },
  // The barong mask.
  yellow: {
    sky: ROUTE_PAINT.yellow.fill,
    ground: "#8a6400",
    art: (
      <g>
        <path d="M20 25Q18 12 28 6.5Q38 1.5 49 6.5Q59 12 57 25Z" fill="#fff7da" />
        <path d="M22.5 24 25 12M26.5 24 28 9M50.5 24 49 9M54.5 24 52 12" stroke="#e3cf90" strokeWidth={1.2} strokeLinecap="round" />
        <path d="M26.5 9.5 28.5 3.5 32 5.6 34 1.5 38.5 -.5 43 1.5 45 5.6 48.5 3.5 50.5 9.5 46 11.5H31Z" fill="#e0a400" />
        <path d="M33 6.5 34.6 4.7 36.2 6.5 34.6 8.3ZM36.7 4.5 38.5 2.3 40.3 4.5 38.5 6.7ZM40.8 6.5 42.4 4.7 44 6.5 42.4 8.3Z" fill="#d22f2f" />
        <path d="M27.5 12.5 22.5 9.5Q21.5 14.5 27.5 17ZM49.5 12.5 54.5 9.5Q55.5 14.5 49.5 17Z" fill="#e0a400" />
        <path d="M28 11Q38.5 7.5 49 11Q50.5 18 47 24H30Q26.5 18 28 11Z" fill="#c4242a" />
        <path d="M30 12.5Q33.5 9.8 37 12.5M40 12.5Q43.5 9.8 47 12.5" fill="none" stroke="#ffd400" strokeWidth={1.3} strokeLinecap="round" />
        <circle cx={33.5} cy={14.5} r={2.7} fill="#fff" />
        <circle cx={43.5} cy={14.5} r={2.7} fill="#fff" />
        <circle cx={33.9} cy={14.7} r={1.3} fill="#1a1f26" />
        <circle cx={43.1} cy={14.7} r={1.3} fill="#1a1f26" />
        <path d="M36.5 17.5Q38.5 15.5 40.5 17.5Z" fill="#7a0d12" />
        <path d="M30.5 18.8H46.5V22.6H30.5Z" fill="#fff" />
        <path d="M33.7 18.8V22.6M36.9 18.8V22.6M40.1 18.8V22.6M43.3 18.8V22.6M30.5 20.7H46.5" stroke="#7a0d12" strokeWidth={0.7} />
      </g>
    ),
  },
  // Jatiluwih: the rice terraces.
  green: {
    sky: ROUTE_PAINT.green.fill,
    ground: "#0f5223",
    art: (
      <g>
        <path d="M14 16 30 4.5Q33 3 36 5L44 10 51 6Q54 5 57 7.5L66 14V26H14Z" fill="#1f8a40" />
        <path d="M8 20Q22 9.5 38 12.5Q52 9.5 66 13V40H8Z" fill="#6cc77c" />
        <path d="M8 23Q24 13 39 16Q52 13 66 17V40H8Z" fill="#2f9e4e" />
        <path d="M8 26.5Q26 16.5 40 19.5Q53 16.5 66 20.5V40H8Z" fill="#8fdc98" />
        <path d="M8 30Q28 20 42 23Q54 20 66 24V40H8Z" fill="#1f8a40" />
        <path d="M14 19.5Q25 12 38 14.2Q52 11.5 62 14.5M16 24Q28 16 40 17.8Q52 15.2 62 18.6" fill="none" stroke="#dff5e2" strokeWidth={0.9} />
        <path d="M22 17Q21 11 22.6 7.5" fill="none" stroke="#0a3a18" strokeWidth={1.3} strokeLinecap="round" />
        <path d="M22.6 7.5Q18.6 5 16.4 8M22.6 7.5Q19.6 8.6 19.4 11M22.6 7.5Q26.4 4.8 28.8 7.6M22.6 7.5Q25.8 8.4 26 10.8M22.6 7.5Q22.2 4.4 24.4 3" fill="none" stroke="#0a3a18" strokeWidth={1.7} strokeLinecap="round" />
        <path d="M45 18.5V15.5H52V18.5Z" fill="#8a5a20" />
        <path d="M43.4 15.8 46.6 12H50.4L53.6 15.8Z" fill="#ffe3a0" />
      </g>
    ),
  },
  // Nusa Penida: the cliff of Kelingking and a manta ray.
  blue: {
    sky: ROUTE_PAINT.blue.fill,
    ground: "#0b3866",
    art: (
      <g>
        <path d="M42 7.4a2.2 2.2 0 0 1 2.2 -2.2a3 3 0 0 1 5.6 0a2.2 2.2 0 0 1 2.1 2.2Z" fill="#dcebf8" transform="translate(-25 -3)" />
        <rect y={9} width={60} height={31} fill="#37b3d6" />
        <path d="M8 19Q30 14 66 19V40H8Z" fill="#1577bd" />
        <path d="M66 1Q55 2 50 6Q44 3.4 39 6.4Q35.6 9 37 12.6L41.4 12Q40 15 42.6 17L46 14.6Q50 20.6 66 20Z" fill="#3f9e5a" />
        <path d="M66 10Q58 12.5 52 10.5Q46 8.5 41.4 12Q40 15 42.6 17L46 14.6Q50 20.6 66 20Z" fill="#e8dcc0" />
        <path d="M66 14Q58 16.5 50 14.5" fill="none" stroke="#c4b28c" strokeWidth={1.2} />
        <path d="M48 19.5Q56 22.5 66 21" fill="none" stroke="#fff" strokeWidth={1.6} strokeLinecap="round" />
        <g transform="translate(-2 -4.6)">
          <path d="M27 15.5Q32.5 16.5 40 22.6Q33 22 30 25.5H24Q21 22 14 22.6Q21.5 16.5 27 15.5Z" fill="#0b2c52" />
          <path d="M25 16 24.2 13.4M29 16 29.8 13.4" stroke="#0b2c52" strokeWidth={1.5} strokeLinecap="round" />
          <path d="M21.5 20.5Q24 19.4 24.6 22.4M32.5 20.5Q30 19.4 29.4 22.4" fill="none" stroke="#dcebf8" strokeWidth={1.2} strokeLinecap="round" />
        </g>
      </g>
    ),
  },
  // Bedugul: the temple in the misty lake.
  purple: {
    sky: ROUTE_PAINT.purple.fill,
    ground: "#43186f",
    art: (
      <g>
        <path d="M10 19 24 7.5Q27 5.6 30 8L38 13.5 50 5.5Q53 4 56 6.5L68 15V24H10Z" fill="#7b3fb8" />
        <path d="M10 15.5Q22 12 34 14.5Q48 11.5 64 14.5V20H10Z" fill="#e6d3f7" opacity={0.85} />
        <rect y={18.5} width={60} height={22} fill="#5a2594" />
        <g transform="translate(35 19.4) scale(.84)">
          <path d="M-7 1Q0 -1.6 7 1V2.6H-7Z" fill="#c9b3e0" />
          <path d="M-2.6 0V-3H2.6V0ZM-.9 -3V-18.5H.9V-3Z" fill="#fff" />
          <g transform="translate(0 -2.4)">
            <Tiers count={5} wide={6.2} fill="#2a0d49" />
          </g>
          <path d="M0 -17V-19" stroke="#ffd45e" strokeWidth={1.2} strokeLinecap="round" />
        </g>
        <g transform="translate(47.5 19.8) scale(.84)">
          <path d="M-4.5 1Q0 -1 4.5 1V2.2H-4.5Z" fill="#c9b3e0" />
          <path d="M-1.8 0V-2.6H1.8V0Z" fill="#fff" />
          <g transform="translate(0 -2)">
            <Tiers count={3} wide={4.6} fill="#2a0d49" />
          </g>
        </g>
        <path d="M18 21.5H26M40 23H46M53 22H58M27 23.6H33" stroke="#c9a5ec" strokeWidth={1.1} strokeLinecap="round" />
      </g>
    ),
  },
  // The gate of Lempuyang, with Agung behind it at night.
  black: {
    sky: ROUTE_PAINT.black.fill,
    ground: "#0a0d11",
    art: (
      <g>
        <circle cx={52} cy={6} r={3.6} fill="#ffe9b0" />
        <circle cx={50.4} cy={5} r={3} fill={ROUTE_PAINT.black.fill} />
        <path d="M12 25 31 10Q34.5 5.6 36.5 5.2L38 6.4 39.8 5.2Q42 5.6 45 10L64 25Z" fill="#56616f" />
        <path d="M33 8.2Q35 5.6 36.5 5.2L38 6.4 39.8 5.2Q41.2 5.6 43 8.2L40.4 10.2 38 8.6 35.4 10.4Z" fill="#dbe2ea" />
        {[-1, 1].map((side) => (
          <path
            key={side}
            d="M4.6 25V4.5L7 6 7.6 9.5 10 10.2 10.6 14 13.2 15 13.8 19 16.4 20V25Z"
            transform={`translate(38 0) scale(${side} 1)`}
            fill={side < 0 ? "#1a1f26" : "#10141a"}
            stroke="#8b99a8"
            strokeWidth={0.7}
          />
        ))}
        <path d="M33.4 25H42.6L41.6 21H34.4Z" fill="#8b99a8" />
        <g fill="#ffd45e">
          <path d={`M22 3.4${STAR}`} />
          <circle cx={29} cy={4.6} r={0.6} />
          <circle cx={45} cy={2.8} r={0.7} />
          <circle cx={57} cy={13} r={0.6} />
        </g>
      </g>
    ),
  },
  // The Bali starling.
  white: {
    sky: "#f6f9fb",
    ground: "#aab6c2",
    art: (
      <g>
        <path d="M10 27Q22 17 34 20.5Q50 15 66 21V34H10Z" fill="#d5dfe8" />
        <path d="M16 20.5Q34 17.5 62 20.5" fill="none" stroke="#8a6a4c" strokeWidth={2} strokeLinecap="round" />
        <path d="M54 20 60 15.5" stroke="#8a6a4c" strokeWidth={1.3} strokeLinecap="round" />
        <path d="M59 15.8Q59.4 12 63 11.6Q63.4 15 59 15.8Z" fill="#5fb072" />
        <path
          d="M19 21.5 25.5 12.5Q28 7 34 6Q31 4.2 28.6 4.6Q30.6 1.8 34.6 2.4Q38 .2 42 1.6Q46.4 3.2 46.2 7.4Q46.6 13.4 41 16.6Q36 19.4 29.6 18.8Q24 19 19 21.5Z"
          fill="#fff"
          stroke="#8b99a8"
          strokeWidth={0.9}
        />
        <path d="M19 21.5 24.8 13.8 28.4 16.6Q24 18.6 19 21.5Z" fill="#2b333d" />
        <path d="M28 11.5Q33 10 37.5 12Q34 16.5 28.5 16.2" fill="none" stroke="#c0ccd8" strokeWidth={1.2} strokeLinecap="round" />
        <path d="M38.8 5.4Q42 3.2 46.2 5.8Q43.2 8.2 39.4 7.4Z" fill="#1f73be" />
        <circle cx={42.4} cy={5.7} r={0.9} fill="#10141a" />
        <path d="M46 5.4 50.6 7 46.2 8.2Z" fill="#e0a400" />
        <path d="M34 18.8V20.6M37.4 18.2V20.6" stroke="#8b99a8" strokeWidth={1.2} strokeLinecap="round" />
      </g>
    ),
  },
  // An engine that does not exist: carved, dressed in poleng cloth, below a ceremonial umbrella.
  loco: {
    sky: cardPaint("loco").fill,
    ground: "#081733",
    art: (
      <g>
        <path d="M8 27 24 12Q27 9.5 30 12L36 17 48 7Q51 5 54 8L68 20V28H8Z" fill="#24437c" />
        <g fill="none" strokeWidth={1.9}>
          {COLORS.map((color, i) => (
            <path
              key={color}
              d={`M${19 + (i % 2) * 2.5} ${2 + i * 1.5}Q${40 - i} ${-3 + i * 1.7} ${63} ${5 + i * 1.5}`}
              stroke={color === "black" ? "#6b7889" : ROUTE_PAINT[color].fill}
              strokeLinecap="round"
            />
          ))}
        </g>
      </g>
    ),
    train: (
      <g>
        <rect y={36.6} width={60} height={1.1} fill="#7f93b8" />
        <g fill="#5e2700" stroke="#ffcf4a" strokeWidth={1}>
          {[3, 9.5, 25, 33, 41].map((x) => (
            <circle key={x} cx={x} cy={33.9} r={2.6} />
          ))}
        </g>
        <path d="M-2 32.5V20.5H14V32.5Z" fill={ROUTE_PAINT.red.fill} />
        <path d="M-3 21 1 16.5H11L16 21Z" fill="#ffcf4a" />
        <path d="M2 16.5 4 13.5H8.5L10.5 16.5Z" fill="#e0a400" />
        <path d="M2 23H6V27H2ZM8 23H12V27H8Z" fill="#10254f" />
        <path d="M15 32V23.5H44Q47.5 23.5 47.5 27V32Z" fill={ROUTE_PAINT.red.fill} />
        <path d="M18 27.5H42V31.5H18Z" fill="#fff" />
        <path d="M18 27.5h3v2h-3zM24 27.5h3v2h-3zM30 27.5h3v2h-3zM36 27.5h3v2h-3zM21 29.5h3v2h-3zM27 29.5h3v2h-3zM33 29.5h3v2h-3zM39 29.5h3v2h-3z" fill="#10141a" />
        <path d="M15 24.5q2 -2.4 4 0t4 0t4 0t4 0t4 0t4 0t4 0" fill="none" stroke="#ffcf4a" strokeWidth={1.3} />
        <path d="M43.5 24Q40.5 21 43 18Q44 20 46 19.5Q44.5 16.5 47.5 14.5Q48 17 50 17.5L49 22Z" fill="#d22f2f" />
        <path d="M43.5 32.5Q42.5 25.5 45.5 21.5Q47.5 19 51 19.5Q54 20 55 22Q58.5 22.5 58.5 25Q58.5 26.5 57 26.7H50V29.5H57Q58 32.5 54 32.5Z" fill="#ffcf4a" />
        <path d="M46.5 20.5 47.5 15.5 49.8 18 51.5 14.5 53 18.5 55 17.5 54.5 21.5Z" fill="#ffe9b0" />
        <path d="M50 26.7h1.6l.8 1.6 .8 -1.6h1.2l.8 1.6 .8 -1.6h1.5V29.5H50Z" fill="#fff" />
        <circle cx={51.5} cy={22.9} r={1.5} fill="#fff" />
        <circle cx={51.9} cy={23} r={0.8} fill="#10141a" />
        <path d="M46 24.5q2 1.5 1 3.5t1 3.5" fill="none" stroke="#c98a10" strokeWidth={1} strokeLinecap="round" />
        <path d="M34 23.5V12.5" stroke="#c9a15e" strokeWidth={1.2} />
        <path d="M25 16.5Q26.5 10.5 34 9.5Q41.5 10.5 43 16.5Z" fill="#fff" />
        <path d="M25 16.5Q26.5 10.5 34 9.5Q30 12 30 16.5ZM34 9.5Q38 12 38 16.5H43Q41.5 10.5 34 9.5Z" fill="#ffcf4a" />
        <path d="M25.5 16.5V18.5M28.3 16.5V19M31.2 16.5V18.5M34 16.5V19M36.8 16.5V18.5M39.7 16.5V19M42.5 16.5V18.5" stroke="#ff8a5c" strokeWidth={1.2} strokeLinecap="round" />
        <path d="M-2 32H56V33.2H-2Z" fill="#ffcf4a" />
      </g>
    ),
  },
};
