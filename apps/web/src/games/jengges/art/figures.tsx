import type { ReactNode } from "react";

/**
 * The people of a night watch, from the chest up, in a box of 44 x 50: a watchman with his
 * torch for the jack, the lady of the coffee stall for the queen, the village head for the
 * king, and a thief with a sarong over his head for the joker.
 */
export type Person = "watchman" | "stallKeeper" | "villageHead" | "thief";

const SKIN = "#c98d5e";
const SKIN_DARK = "#a86f45";

export function Figure({ person, accent }: { person: Person; accent: string }) {
  const Drawing = { watchman: Watchman, stallKeeper: StallKeeper, villageHead: VillageHead, thief: Thief }[person];
  return <Drawing accent={accent} />;
}

function Head({ children }: { children?: ReactNode }) {
  return (
    <>
      <path d="M18.5 26h7v7h-7z" fill={SKIN_DARK} />
      <ellipse cx={22} cy={20} rx={8} ry={9.2} fill={SKIN} />
      <circle cx={18.8} cy={20} r={1.1} fill="#2a1a12" />
      <circle cx={25.2} cy={20} r={1.1} fill="#2a1a12" />
      {children}
    </>
  );
}

function Watchman({ accent }: { accent: string }) {
  return (
    <>
      <path d="M5 50c0-10 6-17 12-18.5h10C33 33 39 40 39 50Z" fill="#3f6b4f" />
      {/* A sarong worn over one shoulder. */}
      <path d="M8 38 30 31.5 36 36 15 50H7Z" fill={accent} />
      <path d="M12 37l9 9M18 35l8 8M24 33.5l6 6M10 44 33 34.5" stroke="#fff" strokeOpacity={0.55} strokeWidth={1.1} />
      <Head>
        <path d="M18.5 24.7q3.5 2.2 7 0" stroke="#6d3b22" strokeWidth={1.2} fill="none" strokeLinecap="round" />
      </Head>
      <path d="M13 16.5C13 9 16.5 6.5 22 6.5S31 9 31 16.5c-5.5-2-12.5-2-18 0Z" fill="#22262f" />
      {/* The torch and its light. */}
      <path d="M35.5 33 30 15 43.5 13Z" fill="#ffe08a" opacity={0.75} />
      <path d="M34 33h5l-.8 9h-3.4Z" fill="#8c949f" />
      <circle cx={36.5} cy={42.5} r={2.8} fill={SKIN} />
    </>
  );
}

function StallKeeper({ accent }: { accent: string }) {
  return (
    <>
      <circle cx={29.5} cy={11} r={5} fill="#22181a" />
      <path d="M6 50c0-10 5.5-16.5 11.5-18.5h9C32.5 33.5 38 40 38 50Z" fill={accent} />
      <path d="M17.5 31.5 22 42l4.5-10.5" fill={SKIN} stroke="#f7e3b0" strokeWidth={1.3} />
      <path d="M12.5 21C11 11 16 7.5 22 7.5S33 11 31.5 21L30 27H14Z" fill="#22181a" />
      <Head>
        <path d="M14 18c1-6 5-7.5 8-7.5S29 12 30 18c-3-.5-6-2-8-5-2 3-5 4.5-8 5Z" fill="#22181a" />
        <path d="M19 24.5q3 2.6 6 0Z" fill="#b8323c" />
        <circle cx={14} cy={23.5} r={1.2} fill="#f2c14e" />
        <circle cx={30} cy={23.5} r={1.2} fill="#f2c14e" />
      </Head>
      <path d="M32 6.5q2 1.5 1 4M34.5 8q1 2-.5 4" stroke="#f2c14e" strokeWidth={1.2} fill="none" strokeLinecap="round" />
      {/* A glass of coffee. */}
      <path d="M8 36h8l-1 9H9Z" fill="#f4efe6" opacity={0.95} />
      <path d="M8.4 39h7.2l-.6 6H9Z" fill="#4b2a17" />
      <path d="M10.5 33.5q-1-1.5 0-3M13.5 33.5q-1-1.5 0-3" stroke="#9aa3b5" strokeWidth={1} fill="none" strokeLinecap="round" />
    </>
  );
}

function VillageHead({ accent }: { accent: string }) {
  return (
    <>
      <path d="M5 50c0-10 6-17 12-18.5h10C33 33 39 40 39 50Z" fill="#33261f" />
      <path d="M17 31.5h10L24 50h-4Z" fill="#f4ead2" />
      <path d="M22 35v.1M22 40v.1M22 45v.1" stroke="#c79a3b" strokeWidth={2} strokeLinecap="round" />
      <Head>
        <path d="M22 23.5c-2-1.5-5-.8-6 1.5 2 .8 4.5.5 6-.5 1.5 1 4 1.3 6 .5-1-2.3-4-3-6-1.5Z" fill="#2a1a12" />
      </Head>
      {/* A blangkon of batik. */}
      <path d="M13 17C12.5 9.5 16.5 6.5 22 6.5S31.5 9.5 31 17c-3-2.5-6-3.5-9-3.5S16 14.5 13 17Z" fill={accent} />
      <path d="M13 17c3-2.5 6-3.5 9-3.5s6 1 9 3.5M22 6.5v7" stroke="#f2d9a0" strokeWidth={1.1} fill="none" />
      {[[17, 10.5], [27, 10.5]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r={1.2} fill="#f2d9a0" />
      ))}
      <path d="M33 30v20" stroke="#8a5a2c" strokeWidth={2.2} strokeLinecap="round" />
      <circle cx={33} cy={30} r={2.2} fill="#e0b04a" />
    </>
  );
}

function Thief({ accent }: { accent: string }) {
  return (
    <>
      <path d="M4 50c0-12 5-18 11-21h14c6 3 11 9 11 21Z" fill="#2c3148" />
      {/* Only the eyes show between the folds of the sarong. */}
      <path d="M9.5 24C9 11.5 14 5 22 5s13 6.5 12.5 19c-.3 6-5.5 10.5-12.5 10.5S9.8 30 9.5 24Z" fill={accent} />
      <path d="M14 7.5 12 32M22 5v29.5M30 7.5 32 32M10.5 13.5h23M9.8 28.5h24.4" stroke="#fff" strokeOpacity={0.5} strokeWidth={1.2} />
      <path d="M12.5 17.5h19c1 2.5 1 4.5 0 7h-19c-1-2.5-1-4.5 0-7Z" fill={SKIN} />
      <ellipse cx={17.5} cy={21} rx={2.7} ry={2.3} fill="#fff" />
      <ellipse cx={26.5} cy={21} rx={2.7} ry={2.3} fill="#fff" />
      <circle cx={18.7} cy={21} r={1.3} fill="#1b1420" />
      <circle cx={27.7} cy={21} r={1.3} fill="#1b1420" />
      <path d="M14.5 17.8l5 1M29.5 17.8l-5 1" stroke="#2a1a12" strokeWidth={1.2} strokeLinecap="round" />
      {/* What he came for. */}
      <path d="M29 50c-3-7 1-11 4-12 4 .5 9 5 7 12Z" fill="#d8b06a" />
      <path d="M30.5 38.5q3-3.5 5.5 0" stroke="#8a5a2c" strokeWidth={1.6} fill="none" strokeLinecap="round" />
    </>
  );
}
