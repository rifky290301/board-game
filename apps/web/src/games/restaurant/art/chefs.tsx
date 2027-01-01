import type { Chef } from "@kj/game/restaurant";
import type { ReactNode, SVGProps } from "react";

const INK = "#2b1a12";

interface Look {
  wall: string;
  skin: string;
  shade: string;
  /** Behind the head. */
  back?: ReactNode;
  body: ReactNode;
  /** On top of the head, with the face. */
  front: ReactNode;
  /** In front of everything, held up into the portrait. */
  prop?: ReactNode;
}

const shoulders = "M6 64Q7 51 22 48L32 52 42 48Q57 51 58 64Z";

function Eyes({ y = 30, r = 1.5 }: { y?: number; r?: number }) {
  return (
    <g fill={INK}>
      <circle cx={27} cy={y} r={r} />
      <circle cx={37} cy={y} r={r} />
    </g>
  );
}

/** Lines of the face: brows, mouth and the like. */
function Line({ d, width = 1.6, color = INK }: { d: string; width?: number; color?: string }) {
  return (
    <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
  );
}

/** Everyone wears something that gives away what they do. */
export const LOOKS: Record<Chef, Look> = {
  // An angry look, a bun and a spatula to point at the door with.
  evict: {
    wall: "#f4c9a8",
    skin: "#b97a4b",
    shade: "#9a6138",
    back: (
      <g fill="#4a4340">
        <circle cx={32} cy={10} r={7} />
        <ellipse cx={32} cy={26} rx={15.5} ry={15} />
      </g>
    ),
    body: (
      <g>
        <path d={shoulders} fill="#a3243b" />
        <path d="M24 48 32 58 40 48 32 52Z" fill="#f6d9a0" />
        <g fill="#f4b731">
          <circle cx={32} cy={61} r={1.3} />
          <circle cx={16} cy={57} r={1.3} />
          <circle cx={48} cy={57} r={1.3} />
        </g>
      </g>
    ),
    front: (
      <g>
        <path d="M18.5 27Q19 13 32 13T45.5 27Q40 18.5 32 18.5T18.5 27Z" fill="#4a4340" />
        <path d="M26 9 38 11" stroke="#f4b731" strokeWidth={1.8} strokeLinecap="round" />
        <Eyes y={31} />
        <Line d="M22.5 25.5 29 28.3M41.5 25.5 35 28.3" width={2.2} />
        <Line d="M27 40Q32 36 37 40" width={1.9} />
        <Line d="M31 27 31.6 24.5M33 27 32.4 24.5" width={0.9} color="#8a5230" />
      </g>
    ),
    prop: (
      <g transform="rotate(14 54 44)">
        <rect x={52.8} y={40} width={2.6} height={24} rx={1.3} fill="#6b4426" />
        <rect x={49.5} y={26} width={9.2} height={15} rx={2.5} fill="#b9c2cc" />
        <path d="M52 29V38M54.1 29V38M56.2 29V38" stroke="#7d8894" strokeWidth={1} />
      </g>
    ),
  },
  // Big hair, big glasses and pearls.
  surcharge: {
    wall: "#e9c6ee",
    skin: "#e6b38a",
    shade: "#cf966a",
    back: <path d="M32 3Q52 3 52 24Q56 36 48 42H16Q8 36 12 24Q12 3 32 3Z" fill="#3a1f2e" />,
    body: (
      <g>
        <path d={shoulders} fill="#6d2a7c" />
        <path d="M20 48.5 32 62 44 48.5 50 50 34 64H30L14 50Z" fill="#f6e6fa" />
        <g fill="#fff" stroke="#cdbad3" strokeWidth={0.5}>
          {[[23, 48], [26, 51], [29.3, 53], [32.7, 53.5], [36, 52.3], [39, 50], [41.3, 47.5]].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r={2} />
          ))}
        </g>
      </g>
    ),
    front: (
      <g>
        <path d="M18.5 27Q20 12 34 12Q46 14 45.5 27Q42 19 34 18Q24 18 18.5 27Z" fill="#3a1f2e" />
        <path d="M19 9Q28 2 38 6" fill="none" stroke="#7c4a63" strokeWidth={1.8} strokeLinecap="round" />
        <rect x={19.5} y={26.5} width={11.5} height={8.5} rx={4} fill="#1f1420" />
        <rect x={33} y={26.5} width={11.5} height={8.5} rx={4} fill="#1f1420" />
        <path d="M30.5 29H33.5M22 29.5 24.5 28M35.5 29.5 38 28" stroke="#d6b7df" strokeWidth={1.1} strokeLinecap="round" />
        <path d="M27.5 39.5Q30 37.5 32 38.7Q34 37.5 36.5 39.5Q32 43.5 27.5 39.5Z" fill="#c2184b" />
        <g fill="#fff" stroke="#cdbad3" strokeWidth={0.5}>
          <circle cx={18.8} cy={38} r={2.1} />
          <circle cx={45.2} cy={38} r={2.1} />
        </g>
        <circle cx={39.5} cy={37.5} r={0.8} fill={INK} />
      </g>
    ),
  },
  // More neck than head.
  meatForVegetables: {
    wall: "#b9dcef",
    skin: "#a86a3e",
    shade: "#8a522c",
    back: <path d="M22 34H42L46 52H18Z" fill="#a86a3e" />,
    body: (
      <g>
        <path d="M2 64Q2 48 20 46L32 50 44 46Q62 48 62 64Z" fill="#a86a3e" />
        <path d="M17 47 23 46 25 64H13Q13 54 17 47ZM47 47 41 46 39 64H51Q51 54 47 47Z" fill="#fff" />
        <path d="M22 54Q32 60 42 54L43 64H21Z" fill="#fff" />
        <Line d="M7 58Q10 54 14 54M57 58Q54 54 50 54M25 48.5 31 51M39 48.5 33 51" width={1.3} color="#8a522c" />
      </g>
    ),
    front: (
      <g>
        <path d="M19 25Q18 13 32 13T45 25L43 21H21Z" fill="#211713" />
        <path d="M18.8 20.5Q32 16.5 45.2 20.5V25Q32 21 18.8 25Z" fill="#dd2c22" />
        <path d="M45 21 52 18 50.5 22.5 53 26 45 24.5Z" fill="#aa1a15" />
        <Eyes />
        <Line d="M23 27.3 29 27.3M35 27.3 41 27.3" width={2.4} />
        <path d="M24.5 37.5Q27.5 33.5 32 35.5Q36.5 33.5 39.5 37.5Q36 38.3 32 37.5Q28 38.3 24.5 37.5Z" fill="#211713" />
        <Line d="M28.5 41Q32 42.8 35.5 41" />
      </g>
    ),
  },
  // Always about to cry.
  swap: {
    wall: "#f9c5d1",
    skin: "#dca477",
    shade: "#c48857",
    back: <path d="M32 6Q51 7 50 28Q50 46 55 58H9Q14 46 14 28Q13 7 32 6Z" fill="#5a2f1c" />,
    body: (
      <g>
        <path d={shoulders} fill="#ef5d86" />
        <path d="M22 48Q32 60 42 48L46 49.5Q32 68 18 49.5Z" fill="#ffd9e2" />
      </g>
    ),
    front: (
      <g>
        <path d="M18 30Q16 12 33 12Q48 13 46 30Q44 21 36 17Q28 25 18 30Z" fill="#5a2f1c" />
        <g fill="#fff">
          <ellipse cx={26.5} cy={31} rx={3.4} ry={3.9} />
          <ellipse cx={37.5} cy={31} rx={3.4} ry={3.9} />
        </g>
        <g fill={INK}>
          <circle cx={26.8} cy={30.3} r={2.1} />
          <circle cx={37.2} cy={30.3} r={2.1} />
        </g>
        <g fill="#fff">
          <circle cx={27.5} cy={29.5} r={0.7} />
          <circle cx={37.9} cy={29.5} r={0.7} />
        </g>
        <Line d="M22.5 26.5 28 24.3M41.5 26.5 36 24.3" />
        <ellipse cx={32} cy={41} rx={2.6} ry={3} fill="#8f1f3a" />
        <path d="M41.5 34.5Q44.5 39 41.5 40.7Q38.5 39 41.5 34.5Z" fill="#4fb3e8" />
        <g transform="translate(17.5 17.5)">
          {[0, 72, 144, 216, 288].map((turn) => (
            <ellipse key={turn} cy={-3.3} rx={2.2} ry={3} transform={`rotate(${turn})`} fill="#fff" />
          ))}
          <circle r={1.7} fill="#f4b731" />
        </g>
      </g>
    ),
  },
  // Grows a leaf out of the hair.
  vegetablesForMeat: {
    wall: "#cfe8b4",
    skin: "#c98d5c",
    shade: "#ad7344",
    back: (
      <g>
        <ellipse cx={32} cy={27} rx={16.5} ry={17} fill="#3a2a20" />
        <circle cx={15.5} cy={36} r={5.5} fill="#3a2a20" />
        <circle cx={48.5} cy={36} r={5.5} fill="#3a2a20" />
      </g>
    ),
    body: (
      <g>
        <path d={shoulders} fill="#f3ead2" />
        <path d="M20 49 22.5 48 25 64H17ZM44 49 41.5 48 39 64H47Z" fill="#3b8f3f" />
        <path d="M21 56H43V64H21Z" fill="#3b8f3f" />
      </g>
    ),
    front: (
      <g>
        <path d="M18.5 29Q18 13 32 13T45.5 29Q43 22 38 20.5H26Q21 22 18.5 29Z" fill="#3a2a20" />
        <path d="M32 13.5Q31.5 7 33.5 4" fill="none" stroke="#2f7a34" strokeWidth={1.7} strokeLinecap="round" />
        <path d="M33 7Q36 .5 44.5 2.5Q43 10 33 7ZM32.5 9.5Q28 3.5 21 6Q23.5 12.5 32.5 9.5Z" fill="#4caf50" />
        <Eyes y={31} />
        <g fill="none" stroke="#7a4a1d" strokeWidth={1.4}>
          <circle cx={26.5} cy={31} r={4.6} />
          <circle cx={37.5} cy={31} r={4.6} />
          <path d="M31.1 30.5Q32 29.8 32.9 30.5" />
        </g>
        <Line d="M28 39Q32 42.5 36 39" />
      </g>
    ),
  },
  // A cap with a badge, and a moustache to match.
  requisition: {
    wall: "#d9d9b8",
    skin: "#bb8051",
    shade: "#9d663a",
    body: (
      <g>
        <path d={shoulders} fill="#55683a" />
        <path d="M22 48 32 56 42 48 46 50 36 62 32 57 28 62 18 50Z" fill="#3f4f2a" />
        <path d="M31 57H33L34.5 64H29.5Z" fill="#2c2f1f" />
        <path d="M8 54 17 51 18.5 54 9 57.5ZM56 54 47 51 45.5 54 55 57.5Z" fill="#f4b731" />
      </g>
    ),
    front: (
      <g>
        <path d="M19.5 24V31L22 24ZM44.5 24V31L42 24Z" fill="#33302c" />
        <path d="M14 15Q17 5 32 5T50 15Q49 20 45.5 20.5H18.5Q15 20 14 15Z" fill="#55683a" />
        <path d="M17.5 18.5H46.5V23H17.5Z" fill="#2f3b20" />
        <path d="M17 22.5Q32 19.5 47 22.5Q43 28.5 32 27.5T17 22.5Z" fill="#1f2616" />
        <path d="M32 7.5 33.5 11 37.3 11.3 34.4 13.7 35.3 17.4 32 15.4 28.7 17.4 29.6 13.7 26.7 11.3 30.5 11Z" fill="#f4b731" />
        <Eyes y={32} />
        <path d="M22.5 39.5Q24 35.5 32 36Q40 35.5 41.5 39.5Q36 41 32 38.7Q28 41 22.5 39.5Z" fill="#33302c" />
        <Line d="M29.5 42.5H34.5" />
      </g>
    ),
  },
  // A wide hat against the sun of every market in town.
  shelfAnywhere: {
    wall: "#fbe3a2",
    skin: "#a5683d",
    shade: "#87502a",
    body: (
      <g>
        <path d={shoulders} fill="#35618e" />
        <path d="M19 49Q25 46.5 27 48L30 64H22ZM45 49Q39 46.5 37 48L34 64H42Z" fill="#fff" />
        <path d="M21.5 57.5 29 56.5M35 56.5 42.5 57.5" stroke="#d6402f" strokeWidth={1.5} />
      </g>
    ),
    front: (
      <g>
        <path d="M21 41Q24 45.5 32 46T43 41Q43 49 32 50T21 41Z" fill="#dcd6cc" />
        <Eyes y={31.5} />
        <Line d="M24 27.7 29 27.2M40 27.7 35 27.2" color="#dcd6cc" width={2} />
        <path d="M26 38.5Q29 36 32 37.5Q35 36 38 38.5Q35 40 32 39Q29 40 26 38.5Z" fill="#dcd6cc" />
        <Line d="M29 41.5Q32 43.5 35 41.5" />
        <Line d="M22 33.5 20.5 32.5M22 35.3 20.5 35.5M42 33.5 43.5 32.5M42 35.3 43.5 35.5" width={0.9} color="#87502a" />
        <path d="M32 3 59 23Q46 28.5 32 28.5T5 23Z" fill="#dba94c" />
        <path d="M32 3 59 23Q50 26.8 39 28Z" fill="#bb8630" />
        <path d="M32 3 20 27.5M32 3 44 27.5M23.5 9.5Q32 13 40.5 9.5M15 16Q32 22.5 49 16" fill="none" stroke="#96671d" strokeWidth={1} />
      </g>
    ),
  },
  // Leaves nothing for the next customer.
  blockCounters: {
    wall: "#bfe3dd",
    skin: "#d39c6c",
    shade: "#b98050",
    back: <path d="M32 7Q53 8 51 31Q50 44 57 56H7Q14 44 13 31Q11 8 32 7Z" fill="#0f8376" />,
    body: (
      <g>
        <path d={shoulders} fill="#f08a24" />
        <path d="M13 50Q22 46 32 54Q42 46 51 50Q46 62 32 62T13 50Z" fill="#0f8376" />
        <path d="M20 50Q28 58 40 58" fill="none" stroke="#0a6157" strokeWidth={1.3} strokeLinecap="round" />
      </g>
    ),
    front: (
      <g>
        <path
          fillRule="evenodd"
          fill="#0f8376"
          d="M32 9Q49 10 48 31Q47 47 32 51Q17 47 16 31Q15 10 32 9ZM32 17Q21.5 17.5 21.5 31Q22 44 32 45.5Q42 44 42.5 31Q42.5 17.5 32 17Z"
        />
        <path d="M22.5 23Q32 13 41.5 23Q37 18.5 32 18.5T22.5 23Z" fill="#0a6157" />
        <Line d="M24.5 31Q27 28 29.5 31M34.5 31Q37 28 39.5 31" width={1.9} />
        <path d="M26.5 36.5H37.5Q37 42.5 32 42.5T26.5 36.5Z" fill="#7a1f2b" />
        <path d="M27.3 36.5H36.7L36.3 38.7H27.7Z" fill="#fff" />
        <g fill="#e97c62" opacity={0.6}>
          <circle cx={24.5} cy={36} r={2} />
          <circle cx={39.5} cy={36} r={2} />
        </g>
      </g>
    ),
  },
  // A red scarf and a cleaver.
  butcher: {
    wall: "#f5b7a9",
    skin: "#c08656",
    shade: "#a26c3f",
    back: <path d="M17 27Q14 40 20 46H44Q50 40 47 27Z" fill="#2a1c16" />,
    body: (
      <g>
        <path d={shoulders} fill="#4a5a68" />
        <path d="M21 48.5 24 48 25.5 54H38.5L40 48 43 48.5 46 64H18Z" fill="#fff" />
        <path d="M24 59Q27 56.5 28.5 60T25 62ZM37 57Q39.5 57 39 60T36 60Z" fill="#d6402f" />
      </g>
    ),
    front: (
      <g>
        <path d="M17.5 25Q17 10 32 10T46.5 25Q40 19.5 32 19.5T17.5 25Z" fill="#cf2e28" />
        <path d="M17.5 25Q24 19.5 32 19.5T46.5 25L46.8 21Q39 16 32 16T17.2 21Z" fill="#9c1c18" />
        <g fill="#fff">
          {[[24, 14.5], [32, 12.5], [40, 14.5], [28, 11.8], [36.3, 11.8]].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r={0.9} />
          ))}
        </g>
        <path d="M46 21 53 17 52 22 55 26 46.5 24.5Z" fill="#9c1c18" />
        <Eyes />
        <Line d="M23.5 27 29 26M40.5 27 35 26" width={2} />
        <Line d="M27.5 38.5Q33 41 37 37" width={1.8} />
      </g>
    ),
    prop: (
      <g transform="rotate(-16 10 44)">
        <rect x={8} y={41} width={3.4} height={17} rx={1.7} fill="#54331b" />
        <path d="M3.5 24Q3.5 22.5 5 22.5H15.5V41H6.5Q3.5 40 3.5 36Z" fill="#c9d1d9" />
        <path d="M3.5 24Q3.5 22.5 5 22.5H6.5V41Q3.5 40 3.5 36Z" fill="#f2f5f8" />
        <circle cx={12.8} cy={25.5} r={1.2} fill="#f5b7a9" />
      </g>
    ),
  },
  // The fly is an old friend.
  giveGarbage: {
    wall: "#d8d3b4",
    skin: "#bd8455",
    shade: "#9f6a3e",
    back: (
      <path
        d="M14 28 9 22 15.5 20 12 12 20 13 20 5 27 9.5 32 2.5 37 9.5 44.5 5 44 13 52 12 48.5 20 55 22 50 28Z"
        fill="#3d3128"
      />
    ),
    body: (
      <g>
        <path d={shoulders} fill="#e8e2cf" />
        <path d="M22 48Q32 57 42 48L44 49Q32 62 20 49Z" fill="#c9c0a5" />
        <g fill="#a9843c">
          <path d="M14 57Q18 54.5 20 58T15.5 61.5Q12 60 14 57Z" />
          <circle cx={43} cy={58} r={2.2} />
          <circle cx={47.5} cy={61} r={1.2} />
        </g>
      </g>
    ),
    front: (
      <g>
        <path d="M18.5 27 21 17 26 21 29 15 33 20.5 37.5 15.5 40 21 43.5 18 45.5 27Q40 20.5 32 21.5T18.5 27Z" fill="#3d3128" />
        <path d="M22.5 36Q24 45.5 32 46.3T41.5 36Q38 38.5 32 38T22.5 36Z" fill="#8c6748" />
        <circle cx={27} cy={30} r={1.5} fill={INK} />
        <Line d="M35 30.5Q37 29 39 30.5" />
        <path d="M26.5 38Q32 37 38.5 36.5Q37 43 31.5 42.5Q27.5 42 26.5 38Z" fill="#6b1f22" />
        <path d="M28 38 31.3 37.8V40H28.7ZM33.3 37.6 36.5 37.3 36 39.5 33.3 39.9Z" fill="#f7f0d8" />
        <g>
          <ellipse cx={52} cy={33.5} rx={2.4} ry={1.3} transform="rotate(-35 52 33.5)" fill="#fff" opacity={0.85} />
          <ellipse cx={55.5} cy={33.5} rx={2.4} ry={1.3} transform="rotate(35 55.5 33.5)" fill="#fff" opacity={0.85} />
          <ellipse cx={53.8} cy={35.5} rx={1.5} ry={2} fill={INK} />
          <path d="M51 41Q46 43 48 47" fill="none" stroke="#8d8566" strokeWidth={0.9} strokeDasharray="1.5 1.5" strokeLinecap="round" />
        </g>
      </g>
    ),
  },
  // Nobody has ever seen the eyes.
  blackMarket: {
    wall: "#8f95b5",
    skin: "#b57c50",
    shade: "#96623a",
    body: (
      <g>
        <path d={shoulders} fill="#23263a" />
        <path d="M20 42 32 56 26 64H10Q12 50 20 42ZM44 42 32 56 38 64H54Q52 50 44 42Z" fill="#33374f" />
        <path d="M20 42 32 56 30 58.5 17.5 46ZM44 42 32 56 34 58.5 46.5 46Z" fill="#484d6b" />
        <path d="M29.5 57 32 54.5 34.5 57 33.5 64H30.5Z" fill="#a3243b" />
      </g>
    ),
    front: (
      <g>
        <path d="M19 19Q19 6 25 6Q29 6 32 8.5Q35 6 39 6Q45 6 45 19Z" fill="#23263a" />
        <path d="M19 15H45V20H19Z" fill="#a3243b" />
        <path d="M8 21Q20 17.5 32 17.5T56 21Q50 26 32 26T8 21Z" fill="#181a29" />
        <path d="M21 28.5H31.5Q31.5 34.5 26.3 34.5T21 28.5ZM32.5 28.5H43Q43 34.5 37.7 34.5T32.5 28.5Z" fill="#11121c" />
        <path d="M30.5 29H33.5" stroke="#11121c" strokeWidth={1.6} />
        <path d="M23.5 30 26 29.5M35 30 37.5 29.5" stroke="#8f95b5" strokeWidth={1} strokeLinecap="round" />
        <Line d="M28 40.5Q33 40.5 36.5 38" />
        <path d="M36.5 38.2 43 40" stroke="#dba94c" strokeWidth={1.5} strokeLinecap="round" />
      </g>
    ),
  },
  // Shows up as soon as you want to leave.
  toll: {
    wall: "#c9dbe8",
    skin: "#a2673e",
    shade: "#844f2b",
    body: (
      <g>
        <path d={shoulders} fill="#3c4450" />
        <path d="M14 50.5 24 47.5 32 57 40 47.5 50 50.5 52 64H12Z" fill="#f47b20" />
        <path d="M16.5 50 20.5 48.7 25 64H19.5ZM47.5 50 43.5 48.7 39 64H44.5Z" fill="#f5f08a" />
        <path d="M25 47Q28 57 35 57.5" fill="none" stroke="#dd2c22" strokeWidth={1.3} />
      </g>
    ),
    front: (
      <g>
        <path d="M19 26V32L21.5 26ZM45 26V32L42.5 26Z" fill="#211713" />
        <path d="M17.5 23Q17 8 32 8T46.5 23Q40 20.5 32 20.5T17.5 23Z" fill="#1f5fae" />
        <path d="M17.5 23Q24 18.5 33 19Q20 22 9 27.5Q7 24.5 17.5 23Z" fill="#153f77" />
        <path d="M32 11.5Q36 11.5 36 15.3Q36 18 32 18T28 15.3Q28 11.5 32 11.5Z" fill="#fff" />
        <path d="M30.8 17V13H32.5Q34 13 34 14.3T32.5 15.6H30.8" fill="none" stroke="#1f5fae" strokeWidth={1.1} />
        <Eyes y={30.5} />
        <Line d="M24 27 29 26.7M40 27 35 26.7" width={1.9} />
        <circle cx={32} cy={39.5} r={2} fill="#8f4a24" />
        <path d="M32 37.8H40.5V41.5H36Q35.5 43.5 33.5 43.5Q31 43.5 31 40.5Z" fill="#f4c33a" />
        <path d="M44 36 47.5 34M44.5 39.5H48.5M44 43 47.5 45" stroke="#fff" strokeWidth={1.5} strokeLinecap="round" />
      </g>
    ),
  },
};

/** The head of a chef, in the clothes that are given. */
export function Dressed({ chef, children }: { chef: Chef; children: ReactNode }) {
  const { skin, shade, back, front } = LOOKS[chef];
  return (
    <>
      {back}
      <path d="M26 38H38V49L32 54 26 49Z" fill={shade} />
      {children}
      <g fill={skin}>
        <ellipse cx={19.3} cy={32} rx={2.5} ry={3.5} />
        <ellipse cx={44.7} cy={32} rx={2.5} ry={3.5} />
        <path d="M32 15Q45 15.5 45 29.5Q44 45.5 32 46.5Q20 45.5 19 29.5Q19 15.5 32 15Z" />
      </g>
      <path d="M31.3 32 30.3 35.5Q32 36.8 33.7 35.5" fill="none" stroke={shade} strokeWidth={1.3} strokeLinecap="round" />
      {front}
    </>
  );
}

/** Without the wall, the chef can stand in another picture. */
export function ChefPortrait({
  chef,
  wall = true,
  viewBox = "0 0 64 64",
  ...position
}: { chef: Chef; wall?: boolean } & SVGProps<SVGSVGElement>) {
  const { wall: paint, body, prop } = LOOKS[chef];
  return (
    <svg viewBox={viewBox} aria-hidden {...position}>
      {wall && <rect width={64} height={64} fill={paint} />}
      <Dressed chef={chef}>{body}</Dressed>
      {prop}
    </svg>
  );
}
