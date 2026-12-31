import { COLORS, type Card } from "@kj/game/train";
import { cardPaint, ROUTE_PAINT } from "../palette";
import type { CardArt } from "./jakarta";

const STAR = "l.5 1.1 1.2 .1-.9 .8 .3 1.2-1.1-.6-1.1 .6 .3-1.2-.9-.8 1.2-.1Z";

export const JABAR_CARDS: Record<Card, CardArt> = {
  // Cirebon: the split gate of the palace, below the clouds of its batik.
  red: {
    sky: ROUTE_PAINT.red.fill,
    ground: "#8f1116",
    art: (
      <g>
        <rect y={24.5} width={60} height={14} fill="#bf2328" />
        <g fill="none" stroke="#ff9d94" strokeWidth={1.3} strokeLinecap="round">
          <path d="M20 11.5q-3 0 -3 -2.5t3 -2.5q.8 -3 4.2 -2.4q3 -1 3.8 1.9M20.5 9q.6 -2.6 3.6 -2" />
          <path d="M60 9.5q1.5 -4.5 -3.5 -4.5q-1.5 -3.5 -5 -2.2" />
        </g>
        <g fill="#ffd3c7">
          <path d="M23.5 27V19H27V13.5H30.5V8.5H33.5V4.5H37.5V27Z" />
          <path d="M56.5 27V19H53V13.5H49.5V8.5H46.5V4.5H42.5V27Z" />
        </g>
        <path
          d="M23.5 19.6H37.5M27 14.1H37.5M30.5 9.1H37.5M56.5 19.6H42.5M53 14.1H42.5M49.5 9.1H42.5"
          stroke="#8f1116"
          strokeWidth={1.5}
        />
        <path d="M33 4.9H38L37.5 3H34.5ZM47 4.9H42L42.5 3H45.5Z" fill="#8f1116" />
      </g>
    ),
  },
  // Pangandaran: palms against the setting sun.
  orange: {
    sky: ROUTE_PAINT.orange.fill,
    ground: "#8a3f00",
    art: (
      <g>
        <circle cx={31} cy={15.5} r={9} fill="#ffd45e" />
        <rect y={17.5} width={60} height={22} fill="#c95c08" />
        <path d="M24 19.6H38M27 21.6H35" stroke="#ffd45e" strokeWidth={1.1} strokeLinecap="round" />
        <path d="M37 28Q50 18.5 62 21V28Z" fill="#8a3f00" />
        <g stroke="#5e2700" fill="none" strokeLinecap="round">
          <path d="M51 23Q50 14 46.5 7.5M56 23.5Q57 17 55.5 12.5" strokeWidth={1.5} />
          <path
            d="M46.5 7.5Q42 4.2 38.5 7.5M46.5 7.5Q41.5 7.5 40.5 12M46.5 7.5Q47 2.5 42.5 1.8M46.5 7.5Q50.5 2.8 54 5.5M46.5 7.5Q51.5 7.5 52 11.5"
            strokeWidth={1.9}
          />
          <path d="M55.5 12.5Q52.5 11 50.8 14M55.5 12.5Q56 9 59.5 9.5M55.5 12.5Q59 12.5 59.6 16" strokeWidth={1.6} />
        </g>
      </g>
    ),
  },
  // Karawang: a farmer in the ripe rice.
  yellow: {
    sky: ROUTE_PAINT.yellow.fill,
    ground: "#8a6400",
    art: (
      <g>
        <path d="M14 20 27 10.5 36 16.5 46 9 62 19V26H14Z" fill="#e9bd00" />
        <rect y={19.5} width={60} height={20} fill="#d9a900" />
        <path d="M41.5 27 43.5 14H52.5L54.5 27Z" fill="#1f4fa3" />
        <path d="M43.6 11H52.4V13Q48 17.5 43.6 13Z" fill="#c98a4b" />
        <path d="M37.5 12 48 3.5 58.5 12Q48 14 37.5 12Z" fill="#fff3bf" stroke="#8a6400" strokeWidth={0.9} />
        <g stroke="#8a6400" fill="none" strokeLinecap="round">
          <path d="M23 27Q23.5 18 19.5 14.5M28 27Q28.5 16 33 12.5M34 27Q34 20 37.5 17.5M58 27Q58.5 20 56 17" strokeWidth={1.1} />
          <path
            d="M21.5 16.2 18.6 15.2M22.6 18.5 19.8 18M30 15 33 15.6M29 17.5 32 18.6M35 19.4 37.8 20.2M57.5 19 55 19.8"
            strokeWidth={1.9}
          />
        </g>
      </g>
    ),
  },
  // Puncak: rows of tea below Mount Gede.
  green: {
    sky: ROUTE_PAINT.green.fill,
    ground: "#0f5223",
    art: (
      <g>
        <path d="M14 21 31 5.5 35 7.5 39 3 60 20V26H14Z" fill="#1f8a40" />
        <path d="M35 7.5 39 3 60 20V26H43Z" fill="#176a2f" />
        <path d="M12 28Q28 14.5 46 17Q56 18.5 62 23V28Z" fill="#0f5223" />
        <g fill="none" stroke="#8fe0a3" strokeWidth={1.5} strokeLinecap="round" strokeDasharray="2.2 1.9">
          <path d="M22 22Q34 16.5 47 18.8Q55 20.3 60 23.5" />
          <path d="M20 25.5Q34 19.8 47 22Q54 23.3 58 26" />
        </g>
        <path d="M46 17.5V12.5H55V19Z" fill="#fff" />
        <path d="M44 13 50.5 8 57 13Z" fill="#ffd45e" />
        <rect x={49} y={14} width={2.8} height={3.9} fill="#0f5223" />
      </g>
    ),
  },
  // Kawah Putih: the pale lake in its crater.
  blue: {
    sky: ROUTE_PAINT.blue.fill,
    ground: "#0b3866",
    art: (
      <g>
        <path d="M14 18 22.5 8.5 29 12 37 3.5 45 11 53 5.5 62 13V26H14Z" fill="#1a66b3" />
        <path d="M37 3.5 45 11 53 5.5 62 13V19H33Z" fill="#12518f" />
        <path d="M12 26Q18 16 40 15.5Q58 15.5 64 21V28H12Z" fill="#eefcfa" />
        <path d="M17 26Q22 18.5 40 18Q55 18 62 23V28H17Z" fill="#9fe6de" />
        <path d="M27 21.5H35M40 20.5H50M45 23H54" stroke="#eefcfa" strokeWidth={1} strokeLinecap="round" />
        <g fill="none" stroke="#0b3866" strokeWidth={1.3} strokeLinecap="round">
          <path d="M23.5 22V10.5M23.5 16 20.6 12.8M23.5 14.5 26.5 11.5" />
          <path d="M55.5 21V8M55.5 14 59 10.5M55.5 12 52.5 9" />
        </g>
      </g>
    ),
  },
  // Lembang: the Bosscha observatory under the stars.
  purple: {
    sky: ROUTE_PAINT.purple.fill,
    ground: "#43186f",
    art: (
      <g>
        <path d="M12 26Q24 16.5 40 18.5Q54 17 62 22V28H12Z" fill="#54228a" />
        <path d="M39.5 7 22.5 -1H33Z" fill="#fff" fillOpacity={0.25} />
        <rect x={30} y={14} width={20} height={12} fill="#e3cdf8" />
        <path d="M29 14.5a11 11 0 0 1 22 0Z" fill="#fff" />
        <path d="M34.5 5.1 38.7 3.6 42 14.5H37.6Z" fill="#43186f" />
        <path d="M28.5 13.6H51.5V15.6H28.5Z" fill="#b98be6" />
        <path d="M33 18h2.6v3.6h-2.6zM38.7 18h2.6v3.6h-2.6zM44.4 18h2.6v3.6h-2.6z" fill="#54228a" />
        <path d="M56.5 2.5a4 4 0 1 0 2.8 6.4a4.6 4.6 0 0 1 -2.8 -6.4Z" fill="#ffe9a8" />
        <g fill="#fff">
          <path d={`M23 9${STAR}`} />
          <path d={`M54 12.5${STAR}`} />
          <circle cx={28} cy={5.5} r={0.7} />
          <circle cx={49} cy={3} r={0.7} />
        </g>
      </g>
    ),
  },
  // Tangkuban Perahu, shaped like a boat turned over, at night.
  black: {
    sky: ROUTE_PAINT.black.fill,
    ground: "#0a0d11",
    art: (
      <g>
        <circle cx={26} cy={6.5} r={3.6} fill="#ffe9a8" />
        <g fill="none" stroke="#8b96a3" strokeLinecap="round">
          <path d="M42 10q-3.5 -2 -.5 -4.5q3 -2 .5 -4.5" strokeWidth={2.6} />
          <path d="M47.5 10q-2 -1.5 0 -3.5q1.8 -1.8 .5 -3.5" strokeWidth={1.7} />
        </g>
        <path d="M10 27 26 13.5Q29 10.5 33 10.5H37.5L40 12.5H49L51.5 10.5Q55 10.5 57 13L66 21V27Z" fill="#6a7685" />
        <path d="M40 12.5H49L46.5 17 43 15.5 41 19Z" fill="#2a313a" />
        <path d="M10 27 26 13.5Q28 11.5 30.5 11L34 17 30 20 36 27Z" fill="#56616f" />
        <rect y={23} width={60} height={16} fill="#1a1f26" />
        <g fill="#ffd45e">
          <path d="M20 21h1.8v1.8h-1.8zM25 21.5h1.8v1.8h-1.8zM33 21h1.8v1.8h-1.8zM52 21h1.8v1.8h-1.8zM56.5 21.5h1.8v1.8h-1.8z" />
        </g>
      </g>
    ),
  },
  // Bandung: Gedung Sate, with the skewer on its roof.
  white: {
    sky: "#f6f9fb",
    ground: "#aab6c2",
    art: (
      <g>
        <path d="M44 6a2.8 2.8 0 0 1 2.8 -2.8a3.8 3.8 0 0 1 7 0a2.8 2.8 0 0 1 2.7 2.8Z" fill="#d5dfe8" />
        <rect y={23.5} width={60} height={14} fill="#d5dfe8" />
        <g transform="translate(0 1.6)">
          <rect x={18.5} y={15} width={43} height={11} fill="#b9c5d0" />
          <path d="M16.5 15.6 20.5 10.6H34V15.6ZM62.5 15.6 59 10.6H46V15.6Z" fill="#55626f" />
          <rect x={32} y={11} width={16} height={15} fill="#dde5ec" />
          <path d="M29.5 12 34.5 7.2H45.5L50.5 12ZM36 7.4 38.3 4H41.7L44 7.4Z" fill="#55626f" />
          <path d="M40 4.2V0" stroke="#55626f" strokeWidth={0.9} />
          <path d="M38.6 3.3h2.8M38.8 1.7h2.4" stroke="#f2a500" strokeWidth={1.2} strokeLinecap="round" />
          <g fill="#74828f">
            <path d="M20.5 17.2h2.6v4.4h-2.6zM24.6 17.2h2.6v4.4h-2.6zM28.3 17.2h2.4v4.4h-2.4zM49.5 17.2h2.4v4.4h-2.4zM53.2 17.2h2.6v4.4h-2.6zM57.3 17.2h2.6v4.4h-2.6z" />
            <path d="M34 13.8h2.6v3.4h-2.6zM43.4 13.8h2.6v3.4h-2.6z" />
            <path d="M37.5 24V17.5a2.5 2.5 0 0 1 5 0V24Z" />
          </g>
        </g>
      </g>
    ),
  },
  // Whoosh between the mountains, with a line in every colour.
  loco: {
    sky: cardPaint("loco").fill,
    ground: "#081733",
    art: (
      <g>
        <g fill="none" strokeWidth={2.15}>
          {COLORS.map((color, i) => (
            <path
              key={color}
              d={`M${26 + i * 2.1} 27a${24 - i * 2.1} ${24 - i * 2.1} 0 0 1 ${48 - i * 4.2} 0`}
              stroke={color === "black" ? "#6b7889" : ROUTE_PAINT[color].fill}
            />
          ))}
        </g>
        <path d="M12 28 24 17.5 31 22 41 13.5 50 20 56 15.5 64 21V28Z" fill="#24437c" />
        <path d="M41 13.5 50 20 47 28H36ZM24 17.5 31 22 28 28H20ZM56 15.5 64 21V28H54Z" fill="#1a3364" />
      </g>
    ),
  },
};
