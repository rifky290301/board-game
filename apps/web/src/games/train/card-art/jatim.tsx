import { COLORS, type Card } from "@kj/game/train";
import { cardPaint, ROUTE_PAINT } from "../palette";
import type { CardArt } from "./jakarta";

const STAR = "l.5 1.1 1.2 .1-.9 .8 .3 1.2-1.1-.6-1.1 .6 .3-1.2-.9-.8 1.2-.1Z";

export const JATIM_CARDS: Record<Card, CardArt> = {
  // Pulau Merah: the red island at sunset, and a surfer.
  red: {
    sky: ROUTE_PAINT.red.fill,
    ground: "#8f1116",
    art: (
      <g>
        <circle cx={27} cy={11} r={7} fill="#ffb35c" />
        <rect y={16} width={60} height={24} fill="#a8161c" />
        <path d="M34 18Q38 3.5 47 2.6Q56 3.5 61 18Q48 20.5 34 18Z" fill="#7a0d12" />
        <path d="M38 9.5Q41.5 3.2 47 2.6Q53 3 57 9.5Q48 13 38 9.5Z" fill="#4e070b" />
        <path d="M20 18.4H33M23 20.6H30" stroke="#ffb35c" strokeWidth={1.2} strokeLinecap="round" />
        <path d="M14 26Q22 17 30 21.5Q26 21 26.5 24.5Q40 20 64 24V30H14Z" fill="#ffd3c7" />
        <path d="M30.5 22.6 41 20.6" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" />
        <path d="M34 21.4 35 17.8 38.4 20.6M35 17.8 36.4 14.4M31.8 15.4 35.8 15.6 39.6 13.8" fill="none" stroke="#4e070b" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={36.9} cy={12.4} r={1.4} fill="#4e070b" />
      </g>
    ),
  },
  // Bromo: the smoking crater beside Batok, in the morning mist.
  orange: {
    sky: ROUTE_PAINT.orange.fill,
    ground: "#8a3f00",
    art: (
      <g>
        <circle cx={52} cy={8} r={6.5} fill="#ffe08a" />
        <path d="M27 9.5q-3 -3 1 -5q4 -2 2 -5" fill="none" stroke="#fff0d6" strokeWidth={3.4} strokeLinecap="round" />
        <path d="M34 20Q46 15 50 8.6Q54 6 58 10L66 20Z" fill="#c95c08" />
        <path d="M11 26 21.5 11Q27 13 33 10.5L43 26Z" fill="#8a3f00" />
        <path d="M21.5 11Q27 13 33 10.5L31 14.5Q27 15.6 23 14.4Z" fill="#5e2700" />
        <path d="M34 26 44 12.6Q46.5 11.4 49 12.6L59 26Z" fill="#a34c04" />
        <path
          d="M44 13.4 40 25M46.5 12.4V25M49 13.4 53 25M24 16 20.5 25M28.5 16.4 29 25"
          stroke="#5e2700"
          strokeWidth={1.1}
          strokeLinecap="round"
        />
        <path d="M10 26Q18 20.5 27 23.5Q36 19.5 45 23Q54 20 64 24V31H10Z" fill="#ffe3bd" />
      </g>
    ),
  },
  // Madura: the bull race.
  yellow: {
    sky: ROUTE_PAINT.yellow.fill,
    ground: "#8a6400",
    art: (
      <g>
        <path d="M14 15Q20 9 27 13Q35 7 44 12Q52 8 64 13V22H14Z" fill="#e9bd00" />
        <rect y={19.5} width={60} height={20} fill="#d9a900" />
        <path d="M20.5 5V13M26.5 3.5V12" stroke="#8a6400" strokeWidth={0.9} />
        <path d="M20.5 5H25.5L24 6.8 25.5 8.6H20.5Z" fill="#d22f2f" />
        <path d="M26.5 3.5H31.5L30 5.3 31.5 7.1H26.5Z" fill="#1f4fa3" />
        <g fill="none" stroke="#5c3a10" strokeWidth={1.9} strokeLinecap="round">
          <path d="M39 17 35 21.5M41 17.5 40.5 22M50 17 54.5 21M48.5 17.5 50.5 22" />
        </g>
        <path d="M37 13Q37 9.6 41 10.2Q46 8.6 50.5 10L54 7.4 58 9.6Q58.6 12.4 55.4 13L52 15.4Q49.5 18.6 45 18H40.5Q37 17.6 37 13Z" fill="#7a4a16" />
        <path d="M53.4 8.2Q52 4.4 55.2 3.4M55.8 8.4Q56.4 4.8 59 4.8" fill="none" stroke="#fff" strokeWidth={1.3} strokeLinecap="round" />
        <path d="M48.6 10 50.6 16.4" stroke="#d22f2f" strokeWidth={1.6} />
        <path d="M46 14.6 24 21.4" stroke="#5c3a10" strokeWidth={1.5} strokeLinecap="round" />
        <path d="M27 20.6 30.6 17 28.6 12" fill="none" stroke="#1f4fa3" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M28.8 12.6 37 12.4" stroke="#5c3a10" strokeWidth={1.4} strokeLinecap="round" />
        <circle cx={28.4} cy={9.2} r={1.9} fill="#5c3a10" />
        <path d="M26.2 8.8Q28.4 5.8 30.6 8.8Z" fill="#d22f2f" />
      </g>
    ),
  },
  // Batu: apples in the orchards below the mountain.
  green: {
    sky: ROUTE_PAINT.green.fill,
    ground: "#0f5223",
    art: (
      <g>
        <path d="M10 26 24 9Q28 6 32 10L40 18 48 10Q52 7 56 11L66 22V28H10Z" fill="#1f8a40" />
        <path d="M12 28Q26 17.5 40 21Q52 18 64 22V28Z" fill="#0f5223" />
        <path d="M22 24V19M58 25V20" stroke="#0a3a18" strokeWidth={1.8} />
        <circle cx={22} cy={17} r={4.4} fill="#0a3a18" />
        <circle cx={58} cy={18.4} r={4} fill="#0a3a18" />
        <path d="M20.4 16h.1M23.6 18h.1M22.6 14.6h.1M56.8 17.4h.1M59.6 19h.1" stroke="#ff6b5e" strokeWidth={1.7} strokeLinecap="round" />
        <g transform="translate(4 2) scale(.9)">
          <path d="M41 8.4Q35 4.6 31.4 9Q28.4 13.6 32 19.4Q35.4 24.4 41 22Q46.6 24.4 50 19.4Q53.6 13.6 50.6 9Q47 4.6 41 8.4Z" fill="#f04a3c" />
          <path d="M34.4 10.4Q32 13 33.6 16.8" fill="none" stroke="#ffc2b8" strokeWidth={1.8} strokeLinecap="round" />
          <path d="M41 9.4Q40.4 5 42.4 1.8" fill="none" stroke="#5c3a10" strokeWidth={1.6} strokeLinecap="round" />
          <path d="M42 5.2Q46 -.4 52 2.4Q48 7.4 42 5.2Z" fill="#8fe0a3" />
        </g>
      </g>
    ),
  },
  // Surabaya: the shark and the crocodile that gave the city its name.
  blue: {
    sky: ROUTE_PAINT.blue.fill,
    ground: "#0b3866",
    art: (
      <g>
        <path d="M18 24V13H23V9H28V24ZM51 24V11H56V15H62V24Z" fill="#1a66b3" />
        <rect y={22} width={60} height={18} fill="#0b3866" />
        <g transform="translate(4.6 3.4) scale(.88)">
          <path d="M30 26V22H50V26Z" fill="#b9d9f5" />
          <path
            d="M43.4 22.4Q50 18 48 11.4Q47.4 8 49 4.6L51.4 .6 48 -.6 44.4 4Q41.4 8.4 42 12.4Q42 17 37 22.4Z"
            fill="#7fd6a0"
          />
          <path d="M48.8 13.6 51.8 12.4 49 10.4 51.4 8.6 48.4 7M47.6 18 50.8 17.8 48.6 14.8" fill="#7fd6a0" />
          <path d="M37 22.4Q29.4 18.4 31.4 10.4Q32.6 4 38.6 1.2Q40.4 5 38.8 7.8Q37.4 12 39.8 15.6Q42.4 19 42.6 22.4Z" fill="#fff" />
          <path d="M31.2 10.6 25.8 9.4 30.8 16.4ZM35 21.8 28.4 25H38Z" fill="#dcebf8" />
          <path d="M35.6 18.6Q33.6 12.4 37.4 6" fill="none" stroke="#9cc4e8" strokeWidth={1.5} strokeLinecap="round" />
          <path d="M36.8 4.6h.1M48.2 2.8h.1" stroke="#0b3866" strokeWidth={1.7} strokeLinecap="round" />
        </g>
      </g>
    ),
  },
  // Ponorogo: the tiger mask with its fan of peacock feathers.
  purple: {
    sky: ROUTE_PAINT.purple.fill,
    ground: "#43186f",
    art: (
      <g>
        <path d="M40 22 18.4 15A22.6 22.6 0 0 1 61.6 15Z" fill="#167a78" />
        {[-68, -45, -22, 0, 22, 45, 68].map((turn) => (
          <g key={turn} transform={`translate(40 20) rotate(${turn})`}>
            <path d="M0 0V-15" stroke="#5fd0b4" strokeWidth={1.1} />
            <circle cy={-16.4} r={2.9} fill="#ffd45e" />
            <circle cy={-16.4} r={1.6} fill="#1f4fa3" />
          </g>
        ))}
        <path d="M31.8 15 33 9.4 36.6 11.8H43.4L47 9.4 48.2 15Q49 23 40 24.6Q31 23 31.8 15Z" fill="#ff9a3c" />
        <path
          d="M40 11.8V15M37.6 12.2V14M42.4 12.2V14M32 17.4 35 18M48 17.4 45 18M32.4 20.2 35 20M47.6 20.2 45 20"
          stroke="#43186f"
          strokeWidth={1.1}
          strokeLinecap="round"
        />
        <path d="M35.2 14.8h3v2.6h-3zM41.8 14.8h3v2.6h-3z" fill="#fff" />
        <path d="M36.8 16.2h.1M43.2 16.2h.1" stroke="#43186f" strokeWidth={1.5} strokeLinecap="round" />
        <path d="M36 19.4H44Q43.4 23 40 23Q36.6 23 36 19.4Z" fill="#a8161c" />
        <path d="M37 19.4 37.8 21 38.6 19.4ZM41.4 19.4 42.2 21 43 19.4Z" fill="#fff" />
      </g>
    ),
  },
  // Ijen: the blue fire, and a miner with two baskets of sulphur.
  black: {
    sky: ROUTE_PAINT.black.fill,
    ground: "#0a0d11",
    art: (
      <g>
        <path d="M12 27 24 8 30 12.5 38 7 46 11.5 54 6 66 24V28H12Z" fill="#56616f" />
        <path d="M12 28Q28 19.5 40 21.5Q54 18.5 64 23V28Z" fill="#1a1f26" />
        <path d="M49 21.6Q42.6 17 46.4 11.6Q47.4 14.4 48.8 14.4Q47.6 8.4 52.4 3.8Q52.2 8.6 54.6 10.6Q56.4 9.4 56 6.6Q60.6 13 57.2 18.8Q55.6 21.6 49 21.6Z" fill="#2f86ff" />
        <path d="M50.6 21Q47.8 18 50.4 15Q51.2 16.4 52 16Q51.8 12.8 53.6 11Q54 14 55.6 15.4Q57 18.8 54 21Z" fill="#a9dcff" />
        <g transform="translate(-1 .6)">
          <path d="M24.6 12.4Q32 9.4 39.4 12.4" fill="none" stroke="#c9a15e" strokeWidth={1.4} strokeLinecap="round" />
          <path d="M24.6 12.4 22.8 17M24.6 12.4 26.4 17M39.4 12.4 37.6 17M39.4 12.4 41.2 17" stroke="#c9a15e" strokeWidth={0.7} />
          <path d="M21.6 17Q24.6 13.4 27.6 17ZM36.4 17Q39.4 13.4 42.4 17Z" fill="#ffd400" />
          <path d="M21.6 17H27.6L26.8 20.6H22.4ZM36.4 17H42.4L41.6 20.6H37.2Z" fill="#c9a15e" />
          <path d="M30.2 22.4V11.8Q32 10.2 33.8 11.8V22.4H32.5V17.6H31.5V22.4Z" fill="#dbe2ea" />
          <circle cx={32} cy={8.6} r={1.9} fill="#dbe2ea" />
          <path d="M29.8 8.2Q32 4.8 34.2 8.2Z" fill="#ffd400" />
        </g>
        <g fill="#ffd45e">
          <path d={`M22 3.4${STAR}`} />
          <circle cx={43} cy={3.4} r={0.7} />
          <circle cx={31} cy={2.8} r={0.6} />
        </g>
      </g>
    ),
  },
  // The Suramadu bridge.
  white: {
    sky: "#f6f9fb",
    ground: "#aab6c2",
    art: (
      <g>
        <path d="M46.5 5.4a2.2 2.2 0 0 1 2.2 -2.2a3 3 0 0 1 5.6 0a2.2 2.2 0 0 1 2.1 2.2Z" fill="#d5dfe8" />
        <rect y={21} width={60} height={18} fill="#c5dbe8" />
        <path d="M10 21Q18 18.6 26 21M44 21Q54 18.4 64 21" fill="#aab6c2" />
        <g fill="none" stroke="#8b99a8" strokeWidth={0.8}>
          <path d="M28 1.6 14 17.6M28 3.6 18.4 17.6M28 6.6 22.8 17.6M28 1.6 40.4 17.6M28 3.6 36.8 17.6M28 6.6 32.8 17.6" />
          <path d="M52 1.6 39.6 17.6M52 3.6 43.2 17.6M52 6.6 47.2 17.6M52 1.6 66 17.6M52 3.6 61.6 17.6M52 6.6 57.2 17.6" />
        </g>
        <path d="M26.6 24V.4H29.4V24ZM50.6 24V.4H53.4V24Z" fill="#d22f2f" />
        <path d="M0 17.4H60V19.8H0Z" fill="#55626f" />
        <path d="M36 17.4V15.4H41V17.4ZM43 17.4V14.6H46.6L48.4 17.4Z" fill="#1f73be" />
        <path d="M33 22.4H41M44 24H49M18 23H23" stroke="#fff" strokeWidth={1} strokeLinecap="round" />
      </g>
    ),
  },
  // An old diesel engine that draws a line in every colour.
  loco: {
    sky: cardPaint("loco").fill,
    ground: "#081733",
    art: (
      <g>
        <path d="M8 29 22 17.5 29 22 40 8 45 12 49 9.5 64 24V29Z" fill="#24437c" />
        <g fill="none" strokeWidth={1.9}>
          {COLORS.map((color, i) => (
            <path
              key={color}
              d={`M${20 + (i % 2) * 3} ${2 + i * 1.75}H${46 - i * 1.6}Q${54 - i} ${2 + i * 1.75} 62 ${8.5 + i * 1.75}`}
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
        <g fill="#081733" stroke="#8fa3c2" strokeWidth={0.9}>
          {[2.5, 8, 13.5, 38, 43.5, 49].map((x) => (
            <circle key={x} cx={x} cy={34.4} r={2.1} />
          ))}
        </g>
        <path d="M-2 33V23.6H31V33Z" fill={ROUTE_PAINT.blue.fill} />
        <path d="M-2 23.8V22H29V23.8Z" fill="#8fa3c2" />
        <path d="M3 22V20.4H9V22ZM14 22V20.4H20V22Z" fill="#8fa3c2" />
        <path d="M44 33V25Q44 23.8 45.2 23.8H52.4Q54 23.8 54.2 25.4L55 33Z" fill={ROUTE_PAINT.red.fill} />
        <path d="M30 33V19.6H45.4V33Z" fill={ROUTE_PAINT.red.fill} />
        <path d="M28.8 19.8Q29 17.8 31 17.8H44.4Q46.4 17.8 46.6 19.8Z" fill="#fff" />
        <path d="M32 21.4H37V25.6H32ZM39 21.4H44V25.6H39Z" fill="#10254f" />
        <path d="M-2 28H55" stroke="#fff" strokeWidth={1.5} />
        <path d="M1 25.2V27M4 25.2V27M7 25.2V27M10 25.2V27M13 25.2V27M16 25.2V27M19 25.2V27M22 25.2V27M25 25.2V27" stroke="#0b3866" strokeWidth={1.1} />
        <path d="M-2 32H56.4V34H-2Z" fill="#fff" />
        <path d="M55 32H57.4V35.4H54Z" fill="#8fa3c2" />
        <circle cx={52.6} cy={25.8} r={1.3} fill={ROUTE_PAINT.yellow.fill} />
      </g>
    ),
  },
};
