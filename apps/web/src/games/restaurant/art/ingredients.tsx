import type { Ingredient } from "@kj/game/restaurant";
import type { ReactNode, SVGProps } from "react";

/** Each on a field of 40 x 40, in flat shapes with one darker tone. */
const ART: Record<Ingredient, ReactNode> = {
  rice: (
    <g>
      <path d="M6.5 20Q8 9.5 20 8.5Q32 9.5 33.5 20Z" fill="#fffdf3" />
      <g fill="#dcd6bd">
        {[[13, 15], [18, 12], [23, 15.5], [27.5, 13.5], [17, 17.5], [29, 17.5], [22, 10.8]].map(([x, y]) => (
          <ellipse key={`${x}-${y}`} cx={x} cy={y} rx={1.5} ry={0.75} transform={`rotate(${(x! * 47) % 180} ${x} ${y})`} />
        ))}
      </g>
      <path d="M4 20H36Q35.5 29 27 32.5V35H13V32.5Q4.5 29 4 20Z" fill="#c4492f" />
      <path d="M4 20H36Q36 22 35.4 23.8H4.6Q4 22 4 20Z" fill="#8f2f1c" />
      <path d="M8 27.5 11 24.8 14 27.5 17 24.8 20 27.5 23 24.8 26 27.5 29 24.8 32 27.5" fill="none" stroke="#f6c86a" strokeWidth={1.3} />
    </g>
  ),
  noodles: (
    <g>
      <g fill="none" stroke="#f2b632" strokeWidth={2.6} strokeLinecap="round">
        <path d="M7 27Q5 14 20 13T33 27" />
        <path d="M11 29Q9 18 20 17.5T29 29" />
        <path d="M15 30Q14 22 20 22T25 30" />
      </g>
      <g fill="none" stroke="#c98510" strokeWidth={1} strokeLinecap="round">
        <path d="M9 27.5Q7.5 16 20 15.3T31 27.5" />
        <path d="M13 29.5Q12 20 20 19.8T27 29.5" />
      </g>
      <path d="M5.5 27.5Q20 24.5 34.5 27.5Q33 34.5 20 34.5T5.5 27.5Z" fill="#f2b632" />
      <path d="M8 30Q20 27.5 32 30M11.5 32.3Q20 30.5 28.5 32.3" fill="none" stroke="#c98510" strokeWidth={1} />
      <path d="M17 6 34.5 20M21.5 4.5 36.5 17.5" stroke="#7a3f1d" strokeWidth={1.7} strokeLinecap="round" />
    </g>
  ),
  flour: (
    <g>
      <path d="M9 11Q11 9 9.5 6H30.5Q29 9 31 11Q34 23 32 35H8Q6 23 9 11Z" fill="#f4ead2" />
      <path d="M9 11H31L31.4 13.5H8.6Z" fill="#cbb88a" />
      <path d="M26 11Q29 22 27.5 35H32Q34 23 31 11Z" fill="#dfd0a9" />
      <g stroke="#c98510" strokeWidth={1.3} strokeLinecap="round" fill="#eab02f">
        <path d="M18.5 31V19" fill="none" />
        {[19, 22.5, 26].map((y) => (
          <g key={y} strokeWidth={0.6}>
            <ellipse cx={15.7} cy={y} rx={1.5} ry={2.6} transform={`rotate(-35 15.7 ${y})`} />
            <ellipse cx={21.3} cy={y} rx={1.5} ry={2.6} transform={`rotate(35 21.3 ${y})`} />
          </g>
        ))}
        <ellipse cx={18.5} cy={16.8} rx={1.5} ry={2.6} strokeWidth={0.6} />
      </g>
    </g>
  ),
  cassava: (
    <g>
      <path d="M33.5 4.5Q30 11 31.5 18Q31 28 19 32.5Q10 35.5 5 35.5Q5.5 31 11 25Q14 21 17 14.5Q21 6.5 28 8Q31 7 33.5 4.5Z" fill="#8a5a33" />
      <path d="M29.5 9.5Q28 17 23 22.5Q16 30 7 34.5" fill="none" stroke="#6a4123" strokeWidth={1.4} strokeLinecap="round" />
      <path d="M20 12.5 23.5 14M17 18.5 20.5 20M25.5 20.5 28.5 22M14.5 24.5 17 27" stroke="#6a4123" strokeWidth={1.2} strokeLinecap="round" />
      <ellipse cx={29.5} cy={27.5} rx={7} ry={6} fill="#8a5a33" />
      <ellipse cx={29.5} cy={27.5} rx={5.7} ry={4.8} fill="#fff8e6" />
      <circle cx={29.5} cy={27.5} r={1} fill="#d9c69a" />
    </g>
  ),
  sago: (
    <g>
      <g fill="#fffaf0">
        {[[12, 15], [17, 11.5], [22.5, 11], [28, 14.5], [14.5, 18], [20, 15.5], [25.5, 17.5], [9, 19], [31, 19]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={3.3} stroke="#dccfb4" strokeWidth={0.8} />
        ))}
      </g>
      <path d="M5 19H35L31.5 34H8.5Z" fill="#c08a4a" />
      <g stroke="#8d5f2c" strokeWidth={1.1}>
        <path d="M6.3 24H33.7M7.5 29H32.5" />
        <path d="M11 19 13 34M17 19 18 34M23 19 22 34M29 19 27 34" />
      </g>
      <rect x={4} y={17.8} width={32} height={3.2} rx={1.6} fill="#8d5f2c" />
    </g>
  ),
  coconut: (
    <g>
      <circle cx={23.5} cy={16} r={11.5} fill="#6b4426" />
      <path d="M15 9Q20 5.5 26 5.5M13.5 13Q21 8 32 10" fill="none" stroke="#8d6239" strokeWidth={1.2} strokeLinecap="round" />
      <ellipse cx={16} cy={25} rx={12.5} ry={10.5} fill="#54331b" />
      <ellipse cx={16} cy={24} rx={11} ry={8.8} fill="#fff" />
      <ellipse cx={16} cy={24.6} rx={7.3} ry={5.4} fill="#dcebee" />
      <path d="M10.5 23Q13 20.5 17 20.6" fill="none" stroke="#fff" strokeWidth={1.4} strokeLinecap="round" />
    </g>
  ),
  peanut: (
    <g>
      <path d="M25 5Q33.5 4 35 11.5Q35.5 17 31 20Q28 22 27.5 25.5Q26 34.5 16.5 35.5Q6 35.5 5.5 26Q5.5 19 12.5 16.5Q16.5 15 17.5 11.5Q19.5 6 25 5Z" fill="#dda550" />
      <path d="M31 20Q28 22 27.5 25.5Q26 34.5 16.5 35.5Q22 31 22.5 25Q23 20 31 20Z" fill="#c0822f" />
      <g stroke="#a86d22" strokeWidth={1.1} strokeLinecap="round">
        <path d="M23 9.5 25.5 12M28 9 30.5 11.5M22.5 14.5 25 17M28 14 30 16M11 22 13.5 24.5M16.5 20.5 19 23M10 27.5 12.5 30M16 26.5 18.5 29" />
      </g>
    </g>
  ),
  tomato: (
    <g>
      <path d="M20 12Q28 8 33 14Q37 20 34 27Q30.5 35.5 20 35.5T6 27Q3 20 7 14Q12 8 20 12Z" fill="#e0392b" />
      <path d="M34 27Q30.5 35.5 20 35.5Q29.5 31 31 22Q31.7 16 29 11.3Q31.5 12 33 14Q37 20 34 27Z" fill="#b3241b" />
      <path d="M9.5 18Q10.5 15.5 13 15" fill="none" stroke="#ff9d8f" strokeWidth={2} strokeLinecap="round" />
      <path d="M20 13Q14 15.5 11.5 12Q15 9.5 18.5 10.5Q18 7 20.5 4.5L22.5 5.5Q21.5 8 22 10.5Q26 9 29 12Q25.5 15.5 20 13Z" fill="#2f8a3c" />
    </g>
  ),
  chilli: (
    <g>
      <path d="M28 10.5Q34 12 33 19Q30 31.5 6.5 34.5Q5 34.5 5.6 33.3Q17.5 28 20.5 17.5Q22.5 10.5 28 10.5Z" fill="#dd2c22" />
      <path d="M33 19Q30 31.5 6.5 34.5Q24 29 28.5 17Q30 13 29.5 10.8Q34 12 33 19Z" fill="#aa1a15" />
      <path d="M24.5 14.5Q23 19.5 20 23" fill="none" stroke="#ff9a8c" strokeWidth={1.6} strokeLinecap="round" />
      <path d="M22.8 12.8Q27 7.5 33.8 12.5Q32.5 14.5 30 13.6Q27.5 15.5 25.8 13.3Q24 14.2 22.8 12.8Z" fill="#2f8a3c" />
      <path d="M28.5 10.5Q28.5 6.5 32.5 4.5" fill="none" stroke="#2f8a3c" strokeWidth={2.2} strokeLinecap="round" />
    </g>
  ),
  jackfruit: (
    <g>
      <path d="M20 3.5V8" stroke="#6a4b25" strokeWidth={2.6} strokeLinecap="round" />
      <path d="M20 6.5Q32.5 7 33.5 21Q33 35.5 20 36Q7 35.5 6.5 21Q7.5 7 20 6.5Z" fill="#8fa336" />
      <g fill="#66791f">
        {[[13, 12], [18.5, 10.5], [10, 17.5], [15.5, 16.5], [10, 23.5], [14.5, 22.5], [12.5, 29], [17, 33]].map(([x, y]) => (
          <path key={`${x}-${y}`} d={`M${x! - 1.6} ${y! + 1.2}L${x} ${y! - 1.6}L${x! + 1.6} ${y! + 1.2}Z`} />
        ))}
      </g>
      <path d="M22.5 9Q32 12 32 21.5Q31.5 31 23 34Q17.5 22 22.5 9Z" fill="#fff0bd" />
      <g fill="#f4b51e">
        <ellipse cx={25.3} cy={15} rx={2.6} ry={3.5} />
        <ellipse cx={27.7} cy={21.8} rx={2.6} ry={3.5} />
        <ellipse cx={23.3} cy={22.5} rx={2} ry={3.2} />
        <ellipse cx={25.3} cy={28.8} rx={2.5} ry={3.2} />
      </g>
    </g>
  ),
  onion: (
    <g>
      <path d="M21 4.5Q19.5 9.5 20 12" fill="none" stroke="#b98a5e" strokeWidth={2.4} strokeLinecap="round" />
      <path d="M20 9.5Q22 14 29 17Q35.5 21 33 28Q29.5 35 20 35T7 28Q4.5 21 11 17Q18 14 20 9.5Z" fill="#a8326a" />
      <path d="M20 9.5Q22 14 29 17Q35.5 21 33 28Q29.5 35 20 35Q29 28.5 26 21Q23 15.5 20 9.5Z" fill="#7d1f4c" />
      <path d="M19 14Q11.5 21 14 33M16 16.5Q7.5 21.5 9.5 29.5" fill="none" stroke="#d986ad" strokeWidth={1.1} strokeLinecap="round" />
      <path d="M17 35 16 37.5M20 35V38M23 35 24 37.5" stroke="#b98a5e" strokeWidth={1.1} strokeLinecap="round" />
    </g>
  ),
  turmeric: (
    <g>
      <path d="M6 24Q5.5 19 11 18.5Q16 18 19 15Q17.5 8.5 21 6.5Q25.5 5 26 11Q26 13.5 25 15.5Q32 14 34.5 18Q36 22.5 31 24Q28.5 24.5 26 24.5Q29 29.5 26.5 33Q22.5 36 19.5 31.5Q18 28.5 17.5 26.5Q12 29.5 8.5 28Q6.3 26.5 6 24Z" fill="#dc8a1c" />
      <path d="M34.5 18Q36 22.5 31 24Q28.5 24.5 26 24.5Q29 29.5 26.5 33Q22.5 36 19.5 31.5Q24 32 23.5 26.5Q23 23 27 21.5Q32 20.5 34.5 18Z" fill="#b2660c" />
      <g fill="none" stroke="#9a540a" strokeWidth={1.1} strokeLinecap="round">
        <path d="M10 20.5Q11.5 23 10.5 26M14.5 19.7Q16 22 15 24.5M20.5 10.5Q22.5 11.5 25 10.3M29.5 16.5Q30.5 18.5 30 20.5" />
      </g>
      <ellipse cx={23.2} cy={7.9} rx={2.3} ry={1.5} fill="#ffc64a" />
    </g>
  ),
  lemongrass: (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 35Q9 22 7 5" fill="none" stroke="#7fae45" strokeWidth={4.6} />
      <path d="M27 35Q31 22 33 5" fill="none" stroke="#7fae45" strokeWidth={4.6} />
      <path d="M20 35V4" fill="none" stroke="#a4cb63" strokeWidth={5.2} />
      <path d="M12.5 34Q11 28 10 24M27.5 34Q29 28 30 24" fill="none" stroke="#e9efc4" strokeWidth={4.6} />
      <path d="M20 34.5V23" fill="none" stroke="#f6f8dc" strokeWidth={5.2} />
      <path d="M21 31V7M12 29Q10 19 8.5 9M28 29Q30 19 31.5 9" fill="none" stroke="#5b8a2b" strokeWidth={0.9} />
      <path d="M8.5 25.5Q20 29.5 31.5 25.5" fill="none" stroke="#b5462f" strokeWidth={2.4} />
    </g>
  ),
  greens: (
    <g>
      <g fill="#3f9b41">
        <path d="M20 26Q5 24 4.5 11.5Q7 7 12 9Q14.5 4.5 20 6.5Z" />
        <path d="M20 26Q35 24 35.5 11.5Q33 7 28 9Q25.5 4.5 20 6.5Z" fill="#2c7a31" />
        <path d="M20 27Q11.5 19 14.5 9.5Q17 4 20 3.5Q23 4 25.5 9.5Q28.5 19 20 27Z" fill="#58b852" />
      </g>
      <path d="M20 27V8M20 20 16.5 15.5M20 20 23.5 15.5M20 15 17.7 11.5M20 15 22.3 11.5M18.5 25 8 13M21.5 25 32 13" fill="none" stroke="#d8f0c0" strokeWidth={1.1} strokeLinecap="round" />
      <path d="M15.5 24H24.5L26 36H14Z" fill="#e6f2cf" />
      <path d="M17.5 26 17 36M20 26V36M22.5 26 23 36" stroke="#b4cf8c" strokeWidth={1} />
      <rect x={14} y={26} width={12} height={3.4} rx={1.7} fill="#c98a2b" />
    </g>
  ),
  sprouts: (
    <g fill="none" strokeLinecap="round">
      <g stroke="#cfd8c4" strokeWidth={3.8}>
        <path d="M10 34Q5 24 12 16Q15 12.5 13 8.5" />
        <path d="M18 35.5Q14 27 20 19.5Q23 15 21 10" />
        <path d="M27 34.5Q22.5 28 28 21.5Q32 17 29.5 12" />
      </g>
      <g stroke="#fdfdf6" strokeWidth={2.5}>
        <path d="M10 34Q5 24 12 16Q15 12.5 13 8.5" />
        <path d="M18 35.5Q14 27 20 19.5Q23 15 21 10" />
        <path d="M27 34.5Q22.5 28 28 21.5Q32 17 29.5 12" />
      </g>
      <g fill="#f0c93c" stroke="#c79b18" strokeWidth={0.8}>
        <ellipse cx={11.5} cy={7.5} rx={4} ry={2.7} transform="rotate(-25 11.5 7.5)" />
        <ellipse cx={20} cy={8.5} rx={4} ry={2.7} transform="rotate(-20 20 8.5)" />
        <ellipse cx={29} cy={10.5} rx={4} ry={2.7} transform="rotate(-20 29 10.5)" />
      </g>
    </g>
  ),
  beef: (
    <g>
      <path d="M8 13Q13 5 23 7.5Q34 9 35.5 18.5Q36 27 28.5 29.5Q23 31 19 34Q12 37.5 7.5 31Q3 22 8 13Z" fill="#8f1f22" />
      <path d="M8 11Q13 3.5 23 6Q34 7.5 35.5 16.5Q36 25 28.5 27.5Q23 29 19 32Q12 35.5 7.5 29Q3 20 8 11Z" fill="#fbe6da" />
      <path d="M10 12.8Q14 7 22.5 8.6Q32 10 33 17Q33.3 23 27.3 25Q21.5 26.5 17.5 29.3Q12.3 32 9.4 27Q6.3 19.7 10 12.8Z" fill="#cf3f3f" />
      <g fill="none" stroke="#f4b3a6" strokeWidth={1.3} strokeLinecap="round">
        <path d="M13 14Q17 15 18 19M25 12Q24 16 27 19M12 23Q15 22 16.5 25M21 20.5Q23 20 24.5 22" />
      </g>
      <circle cx={19.5} cy={13} r={2.6} fill="#fff6ee" />
      <circle cx={19.5} cy={13} r={1.1} fill="#e9b9a5" />
    </g>
  ),
  chicken: (
    <g>
      <path d="M13 25 7 31" stroke="#f6ecd9" strokeWidth={4.6} strokeLinecap="round" />
      <circle cx={5.5} cy={30} r={2.7} fill="#f6ecd9" />
      <circle cx={8.3} cy={33.3} r={2.7} fill="#f6ecd9" />
      <path d="M11.5 22Q10 10.5 21 6.5Q32 4 35 13Q37.5 24 27.5 29.5Q20 33 15.8 28.5Z" fill="#d98232" />
      <path d="M35 13Q37.5 24 27.5 29.5Q20 33 15.8 28.5Q27 28.5 31 19Q33 13 31 7.7Q34 9.5 35 13Z" fill="#ad5a17" />
      <path d="M16 15.5Q18 11.5 22.5 10.5" fill="none" stroke="#ffc98a" strokeWidth={2.2} strokeLinecap="round" />
      <path d="M22 19 23.5 20.5M27 15.5 28.5 17M19 23.5 20.5 25" stroke="#ad5a17" strokeWidth={1.3} strokeLinecap="round" />
    </g>
  ),
  goat: (
    <g>
      <path d="M14 11Q11 4 4.5 5.5Q8.5 7 10 13ZM26 11Q29 4 35.5 5.5Q31.5 7 30 13Z" fill="#7b6a55" />
      <path d="M11.5 14Q6 12.5 2.5 16.5Q6.5 20.5 12 18ZM28.5 14Q34 12.5 37.5 16.5Q33.5 20.5 28 18Z" fill="#b98757" />
      <path d="M11.5 12.5Q20 6.5 28.5 12.5Q29.5 20 26 27Q24 31.5 20 31.5T14 27Q10.5 20 11.5 12.5Z" fill="#d9ad7c" />
      <path d="M17.5 10Q20 8.5 22.5 10L22 20Q25.5 24.5 24.5 28Q23 31.5 20 31.5T15.5 28Q14.5 24.5 18 20Z" fill="#fff4e2" />
      <path d="M17 31Q20 32.5 23 31Q22.5 35.5 20 38Q17.5 35.5 17 31Z" fill="#fff4e2" />
      <g fill="#33261a">
        <circle cx={14.8} cy={18.3} r={1.5} />
        <circle cx={25.2} cy={18.3} r={1.5} />
        <path d="M18 26.5Q20 25.5 22 26.5L20 28.3Z" />
      </g>
    </g>
  ),
  fish: (
    <g>
      <path d="M27.5 20 37.5 11.5Q35.5 20 37.5 28.5Z" fill="#2f6f9f" />
      <path d="M14 11.5Q19 5.5 24.5 9.5L24 14ZM15 28Q18 34 23 31.5L22 26Z" fill="#2f6f9f" />
      <path d="M2.5 21Q9 9.5 20 10Q28 11.5 31.5 20Q28 29 19 30Q8.5 30 2.5 21Z" fill="#5ba3cf" />
      <path d="M2.5 21Q9 27 18 26.5Q27 25.5 31.5 20Q28 29 19 30Q8.5 30 2.5 21Z" fill="#d8ecf5" />
      <path d="M12 12.5Q15 20 11.5 28" fill="none" stroke="#2f6f9f" strokeWidth={1.4} />
      <g fill="none" stroke="#2f6f9f" strokeWidth={1.1} strokeLinecap="round">
        <path d="M17.5 15Q19.5 17 17.5 19M22 15.5Q24 17.5 22 19.5M19.8 20Q21.8 22 19.8 24" />
      </g>
      <circle cx={8.3} cy={18.3} r={1.9} fill="#fff" />
      <circle cx={8.1} cy={18.4} r={1} fill="#16324a" />
    </g>
  ),
  shrimp: (
    <g>
      <path d="M10 9.5Q5 5.5 3 7.5M11 8.5Q9 2.5 5.5 3" fill="none" stroke="#c44a22" strokeWidth={1.1} strokeLinecap="round" />
      <path d="M8 14Q8 7.5 16 7Q31 6.5 34 19.5Q35.5 31 24.5 33.5L18 34.5Q17 31 20.5 29Q26.5 27 25 21.5Q23 17 15.5 18Q9.5 18.5 8 14Z" fill="#f2794a" />
      <path d="M16 7Q31 6.5 34 19.5Q35.5 31 24.5 33.5Q31 28 29.5 20Q27 11.5 16 11Z" fill="#cf5527" />
      <g fill="none" stroke="#ffd2b8" strokeWidth={1.4} strokeLinecap="round">
        <path d="M19 8Q17.5 12.5 18.5 17.5M25 9.8Q22 13.5 22 18.5M30.5 14.5Q26.5 16.5 25 20.5M33.3 21.5Q29 21 25.5 23.5M31.5 28.5Q28.5 26 24.5 26.5" />
      </g>
      <path d="M19.5 29.5Q12.5 27.5 9.5 31Q14 32 14.5 33Q11.5 34.5 12.5 37.5Q17 37.5 20.5 33.8Z" fill="#cf5527" />
      <circle cx={12.3} cy={12} r={1.4} fill="#2b1a12" />
      <path d="M15 18.5 13.5 22.5M19 18 18.5 22.5" stroke="#cf5527" strokeWidth={1.3} strokeLinecap="round" />
    </g>
  ),
  egg: (
    <g>
      <path d="M25 5.5Q33.5 9 35 21Q34.5 31.5 26 31.5T17 21Q18 9 25 5.5Z" fill="#fff8ec" />
      <path d="M35 21Q34.5 31.5 26 31.5Q31.5 27 31.5 19.5Q31 11 27.5 7Q34 11 35 21Z" fill="#e5d8c0" />
      <path d="M14 11.5Q23 15.5 24 26.5Q23 36 14 36T4.5 26.5Q5.5 15.5 14 11.5Z" fill="#dd9a63" />
      <path d="M24 26.5Q23 36 14 36Q20.5 32 20 24.5Q19.3 17 16.5 13Q23.3 17.5 24 26.5Z" fill="#b8743d" />
      <path d="M9 23.5Q9.7 19.5 12 17.3" fill="none" stroke="#f8cba4" strokeWidth={2} strokeLinecap="round" />
    </g>
  ),
  tofu: (
    <g>
      <path d="M12 14 24 8.5 36 13.5V24L24 30.5 12 25Z" fill="#e7cf8f" />
      <path d="M12 14 24 8.5 36 13.5 24 19.5Z" fill="#fffbea" />
      <path d="M24 19.5 36 13.5V24L24 30.5Z" fill="#d3b56b" />
      <path d="M3.5 23 14 18 25.5 23V31.5L14.5 37 3.5 32Z" fill="#f0dca3" />
      <path d="M3.5 23 14 18 25.5 23 14.5 28.3Z" fill="#fffdf2" />
      <path d="M14.5 28.3 25.5 23V31.5L14.5 37Z" fill="#dcc07c" />
      <g fill="#cfae60">
        <circle cx={7} cy={28} r={0.8} />
        <circle cx={10.5} cy={31.5} r={0.8} />
        <circle cx={19.5} cy={30.5} r={0.8} />
        <circle cx={29.5} cy={20.5} r={0.8} />
      </g>
    </g>
  ),
  coconutMilk: (
    <g>
      <path d="M8.5 6H27L25.5 33.5Q25.3 35.5 23 35.5H12.5Q10.2 35.5 10 33.5Z" fill="#cfe6ee" />
      <path d="M9.3 13H26.2L25.3 31.5Q25 33.5 23 33.5H12.8Q10.7 33.5 10.4 31.5Z" fill="#fff" />
      <path d="M9.3 13Q13.5 15.5 17.7 13T26.2 13L26 16.5Q21.5 18.5 17.5 16T9.5 16.5Z" fill="#e3f1f5" />
      <path d="M26.5 11.5Q34 11 33.5 19Q33 26.5 25.8 26.5" fill="none" stroke="#9cc6d6" strokeWidth={2.6} />
      <path d="M8.5 6 5.5 9.5 9 11.5" fill="#cfe6ee" />
      <circle cx={28} cy={31} r={7} fill="#6b4426" />
      <circle cx={28} cy={30.7} r={5.5} fill="#fff" />
      <circle cx={28} cy={30.9} r={3.3} fill="#dcebee" />
    </g>
  ),
  sweetSoy: (
    <g>
      <rect x={16.5} y={2.5} width={7} height={5.5} rx={1.2} fill="#cf2e28" />
      <path d="M17 8H23V12.5Q29 15.5 29 21V34Q29 37 26 37H14Q11 37 11 34V21Q11 15.5 17 12.5Z" fill="#2c1710" />
      <path d="M24.5 14.5Q29 17 29 21V34Q29 37 26 37H24.5Z" fill="#170a06" />
      <rect x={11} y={20.5} width={18} height={11} fill="#f4bf2e" />
      <path d="M11 20.5H29V22.5H11ZM11 29.5H29V31.5H11Z" fill="#cf2e28" />
      <path d="M20 23.3Q23 26 21.8 28H18.2Q17 26 20 23.3Z" fill="#2c1710" />
      <path d="M14 17.5Q15 15.8 17 15" fill="none" stroke="#8c6656" strokeWidth={1.4} strokeLinecap="round" />
    </g>
  ),
  magicSpice: (
    <g>
      <path d="M14 15Q7 21 6.5 28.5Q7 36 20 36T33.5 28.5Q33 21 26 15Z" fill="#7a3fb0" />
      <path d="M26 15Q33 21 33.5 28.5Q33 36 20 36Q28.5 33 27.5 25Q26.5 19 22.5 15Z" fill="#572a84" />
      <path d="M12.5 9.5Q16 11.5 20 10.5T27.5 9.5L26 15H14Z" fill="#9a62cc" />
      <rect x={12.5} y={13.5} width={15} height={3.2} rx={1.6} fill="#f4c33a" />
      <path d="M19.5 19.5 21.3 24 26 24.3 22.4 27.4 23.6 32 19.5 29.4 15.4 32 16.6 27.4 13 24.3 17.7 24Z" fill="#ffe27a" />
      <g fill="#ffe27a">
        <path d="M6.5 7 7.4 9.6 10 10.5 7.4 11.4 6.5 14 5.6 11.4 3 10.5 5.6 9.6Z" />
        <path d="M32.5 3 33.4 5.6 36 6.5 33.4 7.4 32.5 10 31.6 7.4 29 6.5 31.6 5.6Z" />
      </g>
      <circle cx={20} cy={5} r={1.3} fill="#d9b0ff" />
    </g>
  ),
  nutmeg: (
    <g>
      <path d="M24 6.5Q35.5 9 36 20.5Q35 31.5 24 32Q13.5 31 13 20.5Q14 8.5 24 6.5Z" fill="#e9c25b" />
      <path d="M24 9Q33.3 11 33.5 20.5Q32.7 29 24 29.5Q15.7 28.7 15.5 20.5Q16.3 11 24 9Z" fill="#fff3cf" />
      <ellipse cx={24.3} cy={19.8} rx={6} ry={7} fill="#5b331b" />
      <g fill="none" stroke="#d62f2a" strokeWidth={1.9} strokeLinecap="round">
        <path d="M19 17Q24 11 29.5 17M18.7 22.5Q22 17.5 24.5 21.5T30 22M21 26Q24.5 23.5 28 25.5M24.3 13V19" />
      </g>
      <ellipse cx={10.5} cy={30} rx={7} ry={5.6} fill="#8a5530" transform="rotate(-18 10.5 30)" />
      <path d="M6 30.5Q10 26.5 15.5 28M7.5 33Q11.5 30 16 30.5" fill="none" stroke="#5b331b" strokeWidth={1.1} strokeLinecap="round" />
    </g>
  ),
  tempeh: (
    <g>
      <path d="M2.5 25Q18 14 38 21.5Q31 35 15 36.5Q6 35.5 2.5 25Z" fill="#3d8f42" />
      <path d="M4 25.5Q20 22 37 22" fill="none" stroke="#2a6b30" strokeWidth={1.3} />
      <path d="M7.5 15 22.5 8 34 13.5V21.5L19 29.5 7.5 23.5Z" fill="#e2cfa3" />
      <path d="M7.5 15 22.5 8 34 13.5 19 21Z" fill="#fbf3dd" />
      <path d="M19 21 34 13.5V21.5L19 29.5Z" fill="#c9b07a" />
      <g fill="#c98f3d">
        {[[14, 14.8], [19, 12.5], [24, 11.5], [18.5, 16.5], [23.5, 15], [28.5, 13.3], [11, 20], [15.5, 22.5], [23, 23.3], [28, 20.5]].map(([x, y]) => (
          <ellipse key={`${x}-${y}`} cx={x} cy={y} rx={1.5} ry={1} />
        ))}
      </g>
    </g>
  ),
  sambal: (
    <g>
      <path d="M35.5 3.5 23.5 19" stroke="#5c5f66" strokeWidth={5.2} strokeLinecap="round" />
      <path d="M36.2 4.3 26 17.5" stroke="#7f838c" strokeWidth={1.5} strokeLinecap="round" />
      <ellipse cx={18.5} cy={22} rx={16.5} ry={7} fill="#4a4d54" />
      <ellipse cx={18.5} cy={21.5} rx={13.7} ry={5} fill="#c8231b" />
      <path d="M8 21Q12 17.5 17 19.5T28.5 20Q24 24.5 18 23.5T8 21Z" fill="#e8452f" />
      <g fill="#ffd05a">
        <circle cx={12.5} cy={21} r={0.9} />
        <circle cx={18} cy={22} r={0.9} />
        <circle cx={23} cy={20.5} r={0.9} />
        <circle cx={15.5} cy={19.3} r={0.7} />
      </g>
      <path d="M2 22Q3 33 12 35H25Q34 33 35 22Q32.5 29 18.5 29T2 22Z" fill="#6b6f78" />
      <path d="M24.5 28.7Q33 27 35 22Q34 33 25 35H20Q24 33 24.5 28.7Z" fill="#4a4d54" />
    </g>
  ),
  luwakCoffee: (
    <g>
      <g fill="none" stroke="#b9a899" strokeWidth={1.8} strokeLinecap="round">
        <path d="M13 11.5Q10.5 9 13 6.5T13 2M20 11.5Q17.5 9 20 6.5T20 2" />
      </g>
      <path d="M26.5 18H30.5Q35 18.5 34.5 23T27.5 28" fill="none" stroke="#e4ddd2" strokeWidth={2.8} />
      <path d="M5 15H28V24.5Q27.5 33 16.5 33T5 24.5Z" fill="#fdfaf4" />
      <path d="M23 15H28V24.5Q27.5 33 16.5 33Q23 31 23 23Z" fill="#ddd3c4" />
      <ellipse cx={16.5} cy={15.3} rx={11.5} ry={3} fill="#e4ddd2" />
      <ellipse cx={16.5} cy={15.5} rx={9.6} ry={2.1} fill="#4a2714" />
      <ellipse cx={16.5} cy={35} rx={14} ry={2.3} fill="#c8bcab" />
      <g transform="rotate(-25 31 33)">
        <ellipse cx={31} cy={33} rx={4.2} ry={3} fill="#6b3a1e" />
        <path d="M27 33Q29.5 31.5 31 33T35 33" fill="none" stroke="#3a1d0e" strokeWidth={1} />
      </g>
    </g>
  ),
};

export function IngredientArt({ item, ...position }: { item: Ingredient } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden {...position}>
      {ART[item]}
    </svg>
  );
}
