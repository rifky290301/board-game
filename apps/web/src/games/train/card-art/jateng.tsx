import { COLORS, type Card } from "@kj/game/train";
import { cardPaint, ROUTE_PAINT } from "../palette";
import type { CardArt } from "./jakarta";

const STAR = "l.5 1.1 1.2 .1-.9 .8 .3 1.2-1.1-.6-1.1 .6 .3-1.2-.9-.8 1.2-.1Z";

export const JATENG_CARDS: Record<Card, CardArt> = {
  // Kudus: the brick minaret of the old mosque.
  red: {
    sky: ROUTE_PAINT.red.fill,
    ground: "#8f1116",
    art: (
      <g>
        <rect y={24.5} width={60} height={14} fill="#bf2328" />
        <path d="M18 27V19H27V27ZM53 27V19H62V27Z" fill="#a8161c" />
        <path d="M17 19.4 22.5 15.6 28 19.4ZM52 19.4 57.5 15.6 63 19.4Z" fill="#8f1116" />
        <g transform="translate(0 2.2)">
          <g fill="#ffd3c7">
            <path d="M29 27V20.5H51V27ZM31.5 20.5V17H48.5V20.5ZM34.5 17V9.5H45.5V17ZM32 9.5V7H48V9.5Z" />
            <path d="M35 7V4.5H45V7Z" fill="#a8161c" />
          </g>
          <path d="M29 20.5H51M31.5 17H48.5M32 9.5H48" stroke="#8f1116" strokeWidth={1.2} />
          <path d="M30.5 5 36 1.8H44L49.5 5ZM36 1.5 40 -1.6 44 1.5Z" fill="#8f1116" />
          <path d="M37.5 11.8h.1M42.5 11.8h.1M37.5 14.6h.1M42.5 14.6h.1" stroke="#a8161c" strokeWidth={1.7} strokeLinecap="round" />
        </g>
      </g>
    ),
  },
  // Borobudur: stupas against the rising sun.
  orange: {
    sky: ROUTE_PAINT.orange.fill,
    ground: "#8a3f00",
    art: (
      <g>
        <circle cx={29} cy={10.5} r={8.5} fill="#ffd45e" />
        <path d="M10 24Q20 14.5 29 18Q38 9.5 48 15Q55 10.5 62 14V30H10Z" fill="#c95c08" />
        <path d="M14 27V22.5H62V27Z" fill="#8a3f00" />
        <g fill="#5e2700">
          <path d="M33.5 23Q33 10.5 43 9.5Q53 10.5 52.5 23ZM41.4 10V2.5H44.6V10Z" />
          <path d="M20.5 23Q20.5 17 25 16.4Q29.5 17 29.5 23ZM24.2 16.8V13H25.8V16.8Z" />
          <path d="M55 23Q55 17 59.5 16.4Q64 17 64 23ZM58.7 16.8V13H60.3V16.8Z" />
        </g>
        <path
          d="M38 15.2l1.2 1.5-1.2 1.5-1.2-1.5ZM43 13.2l1.2 1.5-1.2 1.5-1.2-1.5ZM48 15.2l1.2 1.5-1.2 1.5-1.2-1.5ZM43 18l1.2 1.5-1.2 1.5-1.2-1.5Z"
          fill="#f58220"
        />
      </g>
    ),
  },
  // Yogyakarta: the Tugu monument and a pedicab.
  yellow: {
    sky: ROUTE_PAINT.yellow.fill,
    ground: "#8a6400",
    art: (
      <g>
        <path d="M14 21V14H19V17H24V21ZM38 21V12H44V21Z" fill="#e9bd00" />
        <rect y={20.5} width={60} height={20} fill="#d9a900" />
        <path d="M22 27V21H38V27ZM25 21V14.5H35V21Z" fill="#fff" />
        <path d="M27.8 14.5 28.8 5H31.2L32.2 14.5Z" fill="#fff" />
        <path d="M28.8 5 30 .4 31.2 5ZM24.4 15.4V13.6H35.6V15.4ZM21.4 21.6V19.8H38.6V21.6Z" fill="#8a6400" />
        <g transform="translate(-2.6 0)">
          <path d="M43 13.5Q43 6.5 51 7L55.5 13.5Z" fill="#1f4fa3" />
          <path d="M44 13.5H53.5L52 20H45Z" fill="#d22f2f" />
          <path d="M53 17.5 58.5 10.5M56.5 10.2H60" stroke="#5c4300" strokeWidth={1.2} strokeLinecap="round" />
          <g fill="none" stroke="#5c4300" strokeWidth={1.3}>
            <circle cx={47} cy={20.5} r={3} />
            <circle cx={57} cy={20.5} r={3} />
          </g>
        </g>
      </g>
    ),
  },
  // Dieng: a small temple between terraced hills.
  green: {
    sky: ROUTE_PAINT.green.fill,
    ground: "#0f5223",
    art: (
      <g>
        <path d="M14 25 27 8Q31 4.5 35 9L41 17 50 6Q54 3 58 7L64 14V28H14Z" fill="#1f8a40" />
        <path d="M12 28Q26 15.5 40 19.5Q52 16.5 64 21V28Z" fill="#0f5223" />
        <path
          d="M23.5 14.5H37M20.5 18.5H33M49 11H61M46 15H62"
          stroke="#8fe0a3"
          strokeWidth={1.4}
          strokeLinecap="round"
        />
        <g fill="#eafbe9">
          <path d="M36.5 24V14.5H48.5V24ZM38.5 14.5V11H46.5V14.5ZM40.3 11V8H44.7V11ZM41.6 8V5.6H43.4V8Z" />
        </g>
        <path d="M35.7 14.8H49.3M37.8 11.2H47.2" stroke="#0f5223" strokeWidth={1.1} />
        <path d="M40.8 24V18.5a1.7 1.7 0 0 1 3.4 0V24Z" fill="#0f5223" />
      </g>
    ),
  },
  // Karimunjawa: palms on a white beach, and a sailing boat.
  blue: {
    sky: ROUTE_PAINT.blue.fill,
    ground: "#0b3866",
    art: (
      <g>
        <rect y={15.5} width={60} height={24} fill="#1a66b3" />
        <path d="M22 27Q28 17.5 46 17Q58 17 64 20V28H22Z" fill="#7fd6e2" />
        <path d="M33 19.5Q42 13 52 13.5Q60 14 64 17V22Q48 23 33 19.5Z" fill="#fff3cf" />
        <g fill="none" stroke="#0b3866" strokeLinecap="round">
          <path d="M46.5 17Q46.5 10.5 43.5 6M53.5 17Q55 12 54 8.5" strokeWidth={1.5} />
          <path
            d="M43.5 6Q39.5 3.5 36.5 6.5M43.5 6Q39 6.5 38.5 10.5M43.5 6Q43.5 1.8 39.5 1M43.5 6Q46.5 1.8 49.8 4M43.5 6Q48 6 48.5 9.5M54 8.5Q51.5 7 49.8 9.5M54 8.5Q54 5 57.5 5M54 8.5Q57.5 8.5 58.5 12"
            strokeWidth={1.7}
          />
        </g>
        <path d="M24 6V16.5H18.8Q22.8 12 24 6ZM25 8.5Q28.5 12 29 16.5H25Z" fill="#fff" />
        <path d="M18.5 17.5H30.5L28.5 20.5H20.5Z" fill="#fff" />
        <path d="M22 23.5H29M34 22.5H40" stroke="#eefcfa" strokeWidth={1} strokeLinecap="round" />
      </g>
    ),
  },
  // Prambanan: three towers in the last light.
  purple: {
    sky: ROUTE_PAINT.purple.fill,
    ground: "#43186f",
    art: (
      <g>
        <path d="M10 28Q24 17 40 19Q54 17 64 22V28Z" fill="#54228a" />
        <g transform="translate(0 2.4)">
          <g fill="#e3cdf8">
            <path d="M33 26V16.5L34.5 15V10L36 8.5V4.5L40 -1.5 44 4.5V8.5L45.5 10V15L47 16.5V26Z" />
            <path d="M21 26V19.5L22.3 18.3V15L23.5 14V11.5L26 7.5 28.5 11.5V14L29.7 15V18.3L31 19.5V26ZM49 26V19.5L50.3 18.3V15L51.5 14V11.5L54 7.5 56.5 11.5V14L57.7 15V18.3L59 19.5V26Z" />
          </g>
          <path d="M33 16.5H47M34.5 10H45.5M36 4.5H44M21 19.5H31M22.3 15H29.7M49 19.5H59M50.3 15H57.7" stroke="#8a4fc4" strokeWidth={1.2} />
          <path d="M38 24V19.5a2 2 0 0 1 4 0V24Z" fill="#43186f" />
        </g>
        <path d="M50.5 1.2a3 3 0 1 0 2.1 4.8a3.5 3.5 0 0 1 -2.1 -4.8Z" fill="#ffe9a8" />
        <g fill="#fff">
          <path d={`M21.5 4${STAR}`} />
          <circle cx={30} cy={3.5} r={0.7} />
          <circle cx={57} cy={4} r={0.7} />
        </g>
      </g>
    ),
  },
  // Merapi at night, with glowing lava.
  black: {
    sky: ROUTE_PAINT.black.fill,
    ground: "#0a0d11",
    art: (
      <g>
        <g fill="none" stroke="#8b96a3" strokeLinecap="round">
          <path d="M39 5q-3 -2.5 1 -4.5q3 -1.5 7 -1" strokeWidth={3.2} />
        </g>
        <path d="M12 27Q28 21 35.5 6.5L38 8 41 6.5Q48 21 64 27Z" fill="#6a7685" />
        <path d="M12 27Q28 21 35.5 6.5L38 8 36 14 38 18 34 27Z" fill="#56616f" />
        <path d="M35.5 6.5 38 8 41 6.5 41.6 7.8 39.8 11 41.5 14.5 39.6 18.5 40.5 22 38.4 18.8 39 14.8 37.5 11.5 36 14 35.2 12.5 36 9.5 34.9 7.7Z" fill="#ff7a2d" />
        <rect y={23} width={60} height={16} fill="#1a1f26" />
        <g fill="#ffd45e">
          <path d="M19 21h1.8v1.8h-1.8zM24 21.5h1.8v1.8h-1.8zM52 21h1.8v1.8h-1.8zM56.5 21.5h1.8v1.8h-1.8z" />
          <path d={`M24 6${STAR}`} />
          <path d={`M54 9${STAR}`} />
          <circle cx={29} cy={12} r={0.7} />
          <circle cx={57} cy={3.5} r={0.7} />
        </g>
      </g>
    ),
  },
  // Semarang: the arches and domes of Lawang Sewu.
  white: {
    sky: "#f6f9fb",
    ground: "#aab6c2",
    art: (
      <g>
        <path d="M48 5a2.5 2.5 0 0 1 2.5 -2.5a3.4 3.4 0 0 1 6.3 0a2.5 2.5 0 0 1 2.4 2.5Z" fill="#d5dfe8" />
        <rect y={23.5} width={60} height={14} fill="#d5dfe8" />
        <rect x={18.5} y={15.5} width={43} height={11} fill="#b9c5d0" />
        <path d="M16.5 16 21 10.5H59L63.5 16Z" fill="#55626f" />
        <path d="M28 27V8.5H35.5V27ZM44.5 27V8.5H52V27Z" fill="#dde5ec" />
        <path d="M27 9Q27.5 3.8 31.75 1.5Q36 3.8 36.5 9ZM43.5 9Q44 3.8 48.25 1.5Q52.5 3.8 53 9Z" fill="#55626f" />
        <path d="M31.75 2V-.5M48.25 2V-.5" stroke="#55626f" strokeWidth={0.9} />
        <path
          d="M30 14.5V12a1.75 1.75 0 0 1 3.5 0V14.5ZM46.5 14.5V12a1.75 1.75 0 0 1 3.5 0V14.5ZM30 22.5V18.5a1.75 1.75 0 0 1 3.5 0V22.5ZM46.5 22.5V18.5a1.75 1.75 0 0 1 3.5 0V22.5ZM20 22.5V19.5a1.3 1.3 0 0 1 2.6 0V22.5ZM24 22.5V19.5a1.3 1.3 0 0 1 2.6 0V22.5ZM37.2 22.5V19.5a1.3 1.3 0 0 1 2.6 0V22.5ZM40.7 22.5V19.5a1.3 1.3 0 0 1 2.6 0V22.5ZM53.7 22.5V19.5a1.3 1.3 0 0 1 2.6 0V22.5ZM57.3 22.5V19.5a1.3 1.3 0 0 1 2.6 0V22.5Z"
          fill="#74828f"
        />
      </g>
    ),
  },
  // Ambarawa: a steam engine that puffs a line in every colour.
  loco: {
    sky: cardPaint("loco").fill,
    ground: "#081733",
    art: (
      <g>
        <path d="M8 29 22 19.5 31 24 44 15 53 21 64 16.5V29Z" fill="#24437c" />
        <g fill="none" strokeWidth={1.9}>
          {COLORS.map((color, i) => (
            <path
              key={color}
              d={`M${42 + i * 0.4} 15C${42 + i * 0.7} ${10.5 - i} ${38 + i} ${10.8 - i * 1.75} ${22 + (i % 2) * 3} ${10.8 - i * 1.75}`}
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
        <path d="M-2 33V24.5H13V33Z" fill="#b9c8de" />
        <path d="M-2 26.5Q2 21.5 6 23Q10 21.5 13 25V26.5Z" fill="#081733" />
        <path d="M27 32V21.5H45.5Q49.5 21.5 49.5 26.7Q49.5 32 45.5 32Z" fill="#fff" />
        <path d="M44 21.5H45.5Q49.5 21.5 49.5 26.7Q49.5 32 45.5 32H44Z" fill="#8fa3c2" />
        <path d="M41.3 21.5V17H39.8L40.8 14H47L48 17H46.5V21.5ZM31.5 21.5Q31.5 17.8 34.5 17.8Q37.5 17.8 37.5 21.5Z" fill="#b9c8de" />
        <path d="M15.5 33V17.5H27.5V33Z" fill="#fff" />
        <path d="M13.8 18V15.5H29.2V18Z" fill={ROUTE_PAINT.red.fill} />
        <path d="M18.2 20H24.8V25H18.2Z" fill="#10254f" />
        <path d="M30.5 21.5V32M39 21.5V32" stroke={ROUTE_PAINT.yellow.fill} strokeWidth={1.2} />
        <circle cx={49.8} cy={23.6} r={1.6} fill={ROUTE_PAINT.yellow.fill} />
        <path d="M-2 31.5H49V33.5H-2Z" fill={ROUTE_PAINT.red.fill} />
        <path d="M48 32.5 56.5 36.3H47Z" fill={ROUTE_PAINT.red.fill} />
        <g fill={ROUTE_PAINT.red.fill} stroke="#fff" strokeWidth={1}>
          <circle cx={3} cy={34.2} r={2} />
          <circle cx={9.5} cy={34.2} r={2} />
          <circle cx={21} cy={33} r={3.3} />
          <circle cx={29.5} cy={33} r={3.3} />
          <circle cx={38} cy={33} r={3.3} />
          <circle cx={45.5} cy={34.2} r={2} />
        </g>
        <path d="M21 33H38" stroke="#10254f" strokeWidth={1.2} strokeLinecap="round" />
      </g>
    ),
  },
};
