import { COLORS, type Card } from "@kj/game/train";
import { cardPaint, ROUTE_PAINT } from "../palette";
import type { CardArt } from "./jakarta";

export const BANTEN_CARDS: Record<Card, CardArt> = {
  // The child of Krakatau erupts.
  red: {
    sky: ROUTE_PAINT.red.fill,
    ground: "#8f1116",
    art: (
      <g>
        <g transform="translate(4.6 3.6) scale(.88)">
          <circle cx={38} cy={9} r={13} fill="#ff8a5c" opacity={0.55} />
          <path d="M33 9Q26 8 27 3.5Q28 -1 34 0Q38 -4 43 -.5Q50 -1 50 4Q50 8.5 43 9Z" fill="#5c0a0e" />
          <path d="M36.5 10Q34 4 31 2M38 9.5Q38 3 38.5 0M39.5 10Q42 4.5 45.5 3" fill="none" stroke="#ffd45e" strokeWidth={1.5} strokeLinecap="round" />
          <path d="M29.5 3.5h.1M47.5 5.5h.1M42 1.5h.1M34 -.5h.1" stroke="#ffd45e" strokeWidth={2.2} strokeLinecap="round" />
          <path d="M12 26Q27 21 34 9.5L38 11.5 42 9.5Q49 21 66 26V28H12Z" fill="#5c0a0e" />
          <path d="M34 9.5 38 11.5 42 9.5 43.5 12.5 41 15 42.5 19 39 17 37.5 23 35.5 16 32.5 18.5 33.5 13Z" fill="#ff8a5c" />
          <path d="M36 10.5 38 11.5 40 10.5 39.5 14 37.6 18 36.7 14Z" fill="#ffd45e" />
        </g>
        <rect y={24} width={60} height={16} fill="#8f1116" />
        <path d="M12 26q2.4 -2 4.8 0t4.8 0t4.8 0t4.8 0t4.8 0t4.8 0t4.8 0t4.8 0t4.8 0t4.8 0" fill="none" stroke="#ffb59a" strokeWidth={1.2} strokeLinecap="round" />
      </g>
    ),
  },
  // The lighthouse of Anyer at sunset.
  orange: {
    sky: ROUTE_PAINT.orange.fill,
    ground: "#8a3f00",
    art: (
      <g>
        <circle cx={27} cy={15} r={8} fill="#ffe08a" />
        <rect y={18} width={60} height={22} fill="#c95c08" />
        <path d="M19 20.5H35M22 22.6H32M24 24.6H30" stroke="#ffe08a" strokeWidth={1.2} strokeLinecap="round" />
        <path d="M36 27Q38 20.5 48 20Q57 20 66 23V30H36Z" fill="#6b2f00" />
        <g transform="translate(11.3 5.2) scale(.77)">
          <path d="M44.5 20.5 46.3 4.5H51.7L53.5 20.5Z" fill="#fff" />
          <path d="M45.9 8.5H52.2L52.7 12.5H45.4ZM44.9 16.5H53.1L53.5 20.5H44.5Z" fill="#c9401c" />
          <path d="M49.5 4.5H51.7L53.5 20.5H50Z" fill="#6b2f00" opacity={0.2} />
          <path d="M45 4.5H53V3H45Z" fill="#6b2f00" />
          <path d="M46.8 3V-.6H51.2V3Z" fill="#ffe08a" />
          <path d="M46 -.6H52L49 -3.5Z" fill="#6b2f00" />
          <path d="M45 1 34 -2V4.5Z" fill="#fff3cf" opacity={0.7} />
        </g>
        <path d="M57 23Q56.5 17 58 13" fill="none" stroke="#6b2f00" strokeWidth={1.3} strokeLinecap="round" />
        <path d="M58 13Q54.8 11.5 53.6 14.5M58 13Q61 11 63 14M58 13Q58 10 60.5 9.5M58 13Q56 13.8 56 16.5" fill="none" stroke="#6b2f00" strokeWidth={1.6} strokeLinecap="round" />
      </g>
    ),
  },
  // A village of the Baduy, with a bamboo bridge.
  yellow: {
    sky: ROUTE_PAINT.yellow.fill,
    ground: "#8a6400",
    art: (
      <g>
        <circle cx={51} cy={7} r={5} fill="#fff7da" />
        <path d="M10 18Q22 7 34 11Q48 3 66 12V28H10Z" fill="#e0a400" />
        <path d="M10 23Q26 15 40 18Q54 14 66 18V30H10Z" fill="#b98200" />
        <g>
          <path d="M23 22V19.5M29 22V19.5M35 22V19.5" stroke="#5c4300" strokeWidth={1.3} />
          <path d="M21.5 20V14H36.5V20Z" fill="#fff0b8" />
          <path d="M21.5 16H36.5M21.5 18H36.5" stroke="#c9a040" strokeWidth={0.6} />
          <path d="M27.2 20V15H30.8V20Z" fill="#5c4300" />
          <path d="M17.5 15.5Q24 12.5 26 5.5H32Q34 12.5 40.5 15.5Z" fill="#5c4300" />
          <path d="M26 5.5 24.2 3M32 5.5 33.8 3" stroke="#5c4300" strokeWidth={1.3} strokeLinecap="round" />
          <path d="M22 14.2Q26.5 11.5 28 7M36 14.2Q31.5 11.5 30 7" fill="none" stroke="#8a6400" strokeWidth={0.9} />
        </g>
        <path d="M41 24.5Q50 11.5 60 24.5" fill="none" stroke="#fff7da" strokeWidth={1.7} strokeLinecap="round" />
        <path d="M40 24.5H61M44.5 24.5V20.5M50.5 24.5V18M56.5 24.5V20.5" stroke="#fff7da" strokeWidth={1.2} strokeLinecap="round" />
      </g>
    ),
  },
  // A Javan rhino in the forest of Ujung Kulon.
  green: {
    sky: ROUTE_PAINT.green.fill,
    ground: "#0f5223",
    art: (
      <g>
        <path d="M14 14Q17 5 24 7Q28 0 36 3Q43 -2 49 3Q57 1 60 8L66 9V28H14Z" fill="#1f8a40" />
        <path d="M22 26V10M53.5 26V7" stroke="#0f5223" strokeWidth={2} />
        <path d="M10 26Q24 20.5 38 22.5Q54 20 66 23V34H10Z" fill="#6cc77c" />
        <path d="M27 18V25.5M32 19V25.5M43 19V25.5M47.5 18V25.5" stroke="#7e8a92" strokeWidth={3.6} />
        <path
          d="M23.5 17Q22.5 8.5 30 7.6Q36 5.6 42 7.6L44 4.8 46.2 8.4Q51.5 9 53.2 12.5L56.3 7.6Q57.5 13 55.6 16.5Q52 18.5 48.5 17Q46.5 21 40.5 21H29Q24 21 23.5 17Z"
          fill="#b4bec5"
        />
        <path d="M31 8Q28 14 31 20.5M40 7.4Q37 14 40 20.5M45 9.5Q43.5 13.5 46.5 17.5" fill="none" stroke="#7e8a92" strokeWidth={1.3} strokeLinecap="round" />
        <path d="M23.6 13.5Q21.4 16 22.4 18.5" fill="none" stroke="#7e8a92" strokeWidth={1.2} strokeLinecap="round" />
        <circle cx={49.8} cy={12.2} r={0.9} fill="#10141a" />
        <path d="M18 26q-1 -5 -4 -7M19.5 26q0 -5 2 -8M58 26q-1 -5 -3 -7M59.5 26q0 -6 3 -8" fill="none" stroke="#0f5223" strokeWidth={1.5} strokeLinecap="round" />
      </g>
    ),
  },
  // The reef of Peucang.
  blue: {
    sky: ROUTE_PAINT.blue.fill,
    ground: "#0b3866",
    art: (
      <g>
        <path d="M28 6.5Q34 1.5 42 3Q50 -.5 58 4L66 6.5Z" fill="#3f9e5a" />
        <path d="M24 7.5Q34 4.5 66 5.5V8.5H24Z" fill="#f3e3b4" />
        <rect y={7.5} width={60} height={33} fill="#37b3d6" />
        <path d="M0 12Q30 9 60 12V40H0Z" fill="#1577bd" />
        <path d="M18 8.3q2.4 -1.6 4.8 0t4.8 0t4.8 0t4.8 0t4.8 0t4.8 0t4.8 0t4.8 0" fill="none" stroke="#fff" strokeWidth={1.1} strokeLinecap="round" />
        <path d="M12 28Q14 21 20 23Q23 19 28 23.5Q34 21 38 24.5Q44 20.5 50 23.5Q56 20 62 24V32H12Z" fill="#0b4f8a" />
        <path d="M17 26V20.5M17 23.5 14.5 21M17 22.5 19.5 19.5M56 26V18.5M56 23 53 20M56 21.5 58.5 18.5" stroke="#ff8a7a" strokeWidth={1.9} strokeLinecap="round" />
        <path d="M48 26Q46.5 22.5 48 20M50.5 26Q52 22.5 50.5 19.5" fill="none" stroke="#7fe0b0" strokeWidth={1.6} strokeLinecap="round" />
        <path d="M36.5 15.5Q41 11.5 46 15.5L49.5 13V18.5L46 16.5Q41 20 36.5 15.5Z" fill="#ffd400" />
        <path d="M41 13.6Q40 15.7 41 17.7M43.8 13.9Q43 15.7 43.8 17.4" fill="none" stroke="#1a1f26" strokeWidth={1.1} />
        <circle cx={38.9} cy={15.3} r={0.7} fill="#10141a" />
        <path d="M22 16.5Q25 14 28.5 16.5L31 15V18.5L28.5 17Q25 19.3 22 16.5Z" fill="#ff9a5c" />
        <path d="M25.3 15.2V18.3" stroke="#fff" strokeWidth={1.2} />
        <path d="M33 12h.1M34.5 10.5h.1M51.5 11.5h.1" stroke="#dcebf8" strokeWidth={1.5} strokeLinecap="round" />
      </g>
    ),
  },
  // Sunrise above the clouds near Citorek.
  purple: {
    sky: ROUTE_PAINT.purple.fill,
    ground: "#43186f",
    art: (
      <g>
        <circle cx={42} cy={9.5} r={7} fill="#ffcf8a" />
        <path d="M42 -1V-3M50.5 2.5 52 1M33.5 2.5 32 1" stroke="#ffcf8a" strokeWidth={1.3} strokeLinecap="round" />
        <path d="M10 20 22 9.5 28 13.5 36 7.5 44 14 53 6.5 66 16V24H10Z" fill="#7b3fb8" />
        <path d="M12 19a4 4 0 0 1 4 -4.5a5.5 5.5 0 0 1 9.5 -.8a5 5 0 0 1 8.5 .8a6 6 0 0 1 10.5 -.6a5 5 0 0 1 8.5 .6a5 5 0 0 1 8 1.5V24H12Z" fill="#e6d3f7" opacity={0.75} />
        <path d="M12 23.5a4.5 4.5 0 0 1 6 -4.5a6 6 0 0 1 10.5 .4a5.5 5.5 0 0 1 9 -.2a6 6 0 0 1 10.5 .2a5.5 5.5 0 0 1 9.5 -.2a4 4 0 0 1 4 2V30H12Z" fill="#fff" opacity={0.92} />
        <path d="M16 28Q26 23.5 34 26.5V32H16Z" fill="#2a0d49" />
        <path d="M22 26V18.5M18.6 14.2 22 18.6 25.4 14.2" fill="none" stroke="#2a0d49" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={22} cy={14.6} r={1.7} fill="#2a0d49" />
      </g>
    ),
  },
  // The steelworks of Cilegon at night.
  black: {
    sky: ROUTE_PAINT.black.fill,
    ground: "#0a0d11",
    art: (
      <g>
        <circle cx={40} cy={22} r={15} fill="#ff8a3c" opacity={0.18} />
        <path d="M24.5 1.5Q20 .5 21 -3M31.5 4Q28 2.5 29.5 -2" fill="none" stroke="#6b7889" strokeWidth={3} strokeLinecap="round" />
        <path d="M22 26 23 3H26.5L27.5 26ZM29 26 30 6H33.5L34.5 26Z" fill="#56616f" />
        <path d="M22.8 6.5H26.7M29.8 9.5H33.7" stroke="#ff6a5c" strokeWidth={1.7} />
        <path d="M35 26V13L42 9V13L49 9V13L56 9V26Z" fill="#3a4450" />
        <path d="M56 26V16H64V26Z" fill="#2b333d" />
        <path d="M37 16.5h3v2.5h-3zM42.5 16.5h3v2.5h-3zM48 16.5h3v2.5h-3z" fill="#ffd45e" />
        <g transform="translate(1.5 -3)">
          <path d="M36 27Q36.5 21.5 42 21.5H50Q54 21.5 54 27Z" fill="#10141a" />
          <path d="M38 27Q38.5 23.5 42.5 23.5H49.5Q52 23.5 52 27Z" fill="#ff8a3c" />
          <path d="M41 27Q41.5 25 44 25H48Q49.5 25 49.5 27Z" fill="#ffe08a" />
        </g>
        <path d="M36.5 21h.1M34 19h.1M55.5 20.5h.1M58 18.5h.1M54 18h.1" stroke="#ffd45e" strokeWidth={1.3} strokeLinecap="round" />
        <g fill="#fff">
          <circle cx={40} cy={3} r={0.6} />
          <circle cx={48} cy={1.5} r={0.7} />
          <circle cx={55} cy={5} r={0.6} />
        </g>
      </g>
    ),
  },
  // The tower of the great mosque of Banten.
  white: {
    sky: "#f6f9fb",
    ground: "#aab6c2",
    art: (
      <g>
        <path d="M10 24Q24 15 38 19Q52 14 66 19V32H10Z" fill="#d5dfe8" />
        <g transform="translate(5.2 5.2) scale(.8)">
          <g stroke="#8b99a8" strokeWidth={0.8} strokeLinejoin="round">
            <path d="M20.5 26 22.5 7H29.5L31.5 26Z" fill="#fff" />
            <path d="M21 7H31V4.8H21ZM22.6 4.8V1.5H29.4V4.8ZM21.6 1.5H30.4L28.4 -1H23.6ZM24 -1Q24.2 -3.6 26 -4.6Q27.8 -3.6 28 -1Z" fill="#fff" />
          </g>
          <path d="M26.5 7H29.5L31.5 26H27Z" fill="#c0ccd8" opacity={0.55} />
          <path d="M24.9 10h2.2v2.8h-2.2zM24.9 17h2.2v2.8h-2.2z" fill="#56616f" />
          <path d="M22 11.5H30M21.5 16H30.5M21 21H31" stroke="#8b99a8" strokeWidth={0.6} />
        </g>
        <path d="M37 26V19.5H60V26Z" fill="#fff" stroke="#8b99a8" strokeWidth={0.8} />
        <path d="M34 19.5H63L57.5 15H39.5ZM39.5 15H57.5L54 11.3H43ZM43.5 11.3H53.5L51 8H46ZM46.3 8H50.7L48.5 4Z" fill="#b5533c" />
        <path d="M34 19.5H63M39.5 15H57.5M43.5 11.3H53.5" stroke="#8c3a28" strokeWidth={0.8} />
        <path d="M40 26v-3.5a1.3 1.3 0 0 1 2.6 0V26zM46.9 26v-4a1.6 1.6 0 0 1 3.2 0V26zM54.4 26v-3.5a1.3 1.3 0 0 1 2.6 0V26z" fill="#56616f" />
      </g>
    ),
  },
  // The train to the airport, below a plane that has just taken off.
  loco: {
    sky: cardPaint("loco").fill,
    ground: "#081733",
    art: (
      <g>
        <path d="M8 27V21H16V18H21V22H27V17H31V21H38V18.5H43V22.5H50V17H54V21H68V28H8Z" fill="#24437c" />
        <path d="M29 19.5h.1M18.5 20h.1M40.5 20.5h.1M52 19h.1" stroke="#ffd45e" strokeWidth={1.3} strokeLinecap="round" />
        <g fill="none" strokeWidth={1.7}>
          {COLORS.map((color, i) => (
            <path
              key={color}
              d={`M${17 + i * 0.8} ${10.5 + i * 1.35}Q${30 + i * 0.6} ${11 + i * 1.2} ${43 + i * 0.5} ${4.4 + i * 0.75}`}
              stroke={color === "black" ? "#6b7889" : ROUTE_PAINT[color].fill}
              strokeLinecap="round"
            />
          ))}
        </g>
        <g transform="translate(46.5 6.6) rotate(-18)">
          <path d="M-9.5 -5.6H-6.6L-3.6 -1H-8Z" fill="#ff8a5c" />
          <path d="M-9.5 -1.6H6.5Q11 -1 11.4 .6Q10 2.3 6 2.3H-6Q-9.5 1.6 -9.5 -1.6Z" fill="#fff" />
          <path d="M-1.5 .8H3.5L-2.5 6.2H-5.2Z" fill="#c0ccd8" />
          <path d="M-5 -.2h.1M-2.5 -.2h.1M0 -.2h.1M2.5 -.2h.1M5 -.2h.1" stroke="#24437c" strokeWidth={1.1} strokeLinecap="round" />
          <path d="M7.6 -1.3 10 -.3H7.6Z" fill="#24437c" />
        </g>
      </g>
    ),
    train: (
      <g>
        <rect y={36.6} width={60} height={1.1} fill="#7f93b8" />
        <path d="M14 22 17.5 19.5 14 17M11 17H18" fill="none" stroke="#c0ccd8" strokeWidth={0.9} />
        <path d="M-2 34.8V22H41Q48.5 22 52.5 28.5L54.6 32Q55.6 34.8 52.5 34.8Z" fill="#fff" />
        <path d="M-2 22H41Q43.8 22 46.2 23H-2Z" fill="#c0ccd8" />
        <path d="M-2 30.8H54L54.6 32Q55.6 34.8 52.5 34.8H-2Z" fill="#0f9aa8" />
        <path d="M-2 30.8H54L53.2 29.5H-2Z" fill="#ffb03b" />
        <path d="M43.5 24H46.5Q49.5 25.6 51.3 28.7H45.5Q43.5 28.7 43.5 26.7Z" fill="#10254f" />
        <path d="M2 24.2H8.5V28H2ZM10.5 24.2H17V28H10.5ZM25.5 24.2H32V28H25.5ZM34 24.2H40.5V28H34Z" fill="#10254f" />
        <path d="M19 24.2H23.5V34H19Z" fill="#e3ecf5" stroke="#8fa3b5" strokeWidth={0.6} />
        <path d="M21.25 24.2V34" stroke="#8fa3b5" strokeWidth={0.6} />
        <path d="M51.5 32.2H53.6" stroke="#ffe9b0" strokeWidth={1.5} strokeLinecap="round" />
        <path d="M2 34.8H49V36H2Z" fill="#10254f" />
      </g>
    ),
  },
};
