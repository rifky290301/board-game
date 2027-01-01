import type { ReactNode, SVGProps } from "react";
import {
  Bits, Bone, Bowl, Chilli, ClayBowl, Cracker, Cucumber, Dip, Drumstick, Egg, Fish, FishSlice, FriedEgg, Greens, Leaf, Lime,
  Meat, Noodles, Plate, Rice, Satay, Sauce, Shrimp, Sprig, Sprouts, Tofu, Tomato, WholeEgg, Woven,
} from "./food";

const RED = "#d9281e";
const SHALLOT = "#a5602a";
const SCALLION = "#58a83c";
const COCONUT = "#fffaf0";
const GOLD = { c: "#e0a04a", d: "#a86a22" };
const DARK = { c: "#5b3019", d: "#341808" };

/** By the id of the recipe. */
const DISHES: Record<string, ReactNode> = {
  // ---------------------------------------------------------------- Sumatera
  "dendeng-balado": (
    <Plate>
      <g fill="#4a2110">
        <ellipse cx={22} cy={34} rx={11.5} ry={4.6} transform="rotate(-8 22 34)" />
        <ellipse cx={42} cy={34.5} rx={11.5} ry={4.6} transform="rotate(9 42 34.5)" />
        <ellipse cx={32} cy={29} rx={12} ry={4.8} />
      </g>
      <g fill="#82401f">
        <ellipse cx={22} cy={32.8} rx={11} ry={4} transform="rotate(-8 22 32.8)" />
        <ellipse cx={42} cy={33.3} rx={11} ry={4} transform="rotate(9 42 33.3)" />
        <ellipse cx={32} cy={27.6} rx={11.5} ry={4.2} />
      </g>
      <Sauce x={32} y={26} s={0.85} c="#d3321f" d="#98190d" />
      <Bits c="#ef5a3c" w={1.9} h={1} at={[[18, 32], [23, 34], [41, 32], [46, 34], [28, 26], [34, 24.5], [38, 27], [31, 28]]} />
      <Bits c="#ffd05a" w={0.8} h={0.6} at={[[20, 33.5], [44, 32], [30, 25], [36, 26]]} />
      <Chilli x={36} y={21.5} r={-14} />
    </Plate>
  ),
  pempek: (
    <Plate>
      <ellipse cx={18} cy={34} rx={11} ry={5.5} fill="#a86a22" />
      <ellipse cx={18} cy={32.6} rx={11} ry={5.2} fill="#e0a04a" />
      <ellipse cx={30} cy={28.5} rx={11.5} ry={6} fill="#a86a22" />
      <ellipse cx={30} cy={27} rx={11.5} ry={5.8} fill="#eab565" />
      <ellipse cx={31} cy={27.2} rx={8.6} ry={4} fill="#fbf1dc" />
      <ellipse cx={31} cy={27.2} rx={4.4} ry={2.2} fill="#f6a821" />
      <path d="M11 30.5Q14 28.4 18 28.4" fill="none" stroke="#fff" strokeWidth={1.1} strokeLinecap="round" opacity={0.5} />
      <Cucumber x={28} y={37} s={0.75} />
      <Cucumber x={35} y={37.5} s={0.75} />
      <Dip x={48} y={30} s={1.15} c="#2c1309" />
      <Bits c={RED} w={1} h={0.6} at={[[45, 30], [50, 30.4]]} />
    </Plate>
  ),
  "mi-aceh": (
    <Plate>
      <Noodles x={31} y={36} s={1.25} c="#ef9a2e" d="#a8480f" />
      <Shrimp x={24} y={25} />
      <Shrimp x={38} y={24} r={35} />
      <Chilli x={31} y={31} />
      <Bits c={SCALLION} at={[[22, 33], [40, 32], [31, 20], [35, 35], [18, 36]]} />
      <Cracker x={52} y={30} s={0.85} r={-20} />
      <Lime x={13} y={36} s={0.9} />
    </Plate>
  ),
  rendang: (
    <Leaf>
      <ellipse cx={32} cy={36.5} rx={20} ry={5.5} fill="#3a1b0a" />
      <Meat x={21} y={33} s={1.35} {...DARK} />
      <Meat x={42} y={33.5} s={1.35} {...DARK} r={12} />
      <Meat x={31.5} y={34.5} s={1.4} c="#6d3b1f" d="#341808" />
      <Meat x={27} y={26.5} s={1.3} c="#6d3b1f" d="#341808" r={-8} />
      <Meat x={37} y={26.5} s={1.3} {...DARK} r={6} />
      <Bits c="#b98148" w={1.3} h={0.6} at={[[20, 30], [28, 24], [34, 30], [44, 31], [38, 24.5], [25, 36], [37, 36.5], [31, 32]]} />
      <Sprig x={33} y={21.5} r={-20} s={1.1} />
      <Chilli x={49} y={37.5} r={-10} />
    </Leaf>
  ),
  "gulai-kambing": (
    <Bowl band="#c8392f" soup="#e39a2a" shine="#ffd68a">
      <Bone d="M20 21 13 9.5" ends={[[11.6, 9.8], [14, 8.2]]} />
      <Meat x={22} y={22} s={1.35} c="#9a5a2c" d="#623214" />
      <Meat x={35} y={20.5} s={1.2} c="#9a5a2c" d="#623214" r={10} />
      <Meat x={44} y={23.5} s={1} c="#8a4c22" d="#623214" />
      <Sprig x={33} y={26} r={12} />
      <Bits c={SHALLOT} at={[[28, 18.5], [41, 18.5], [50, 21], [15, 24.5], [38, 26]]} />
      <Bits c="#c2570c" w={1.1} h={0.6} at={[[29, 25], [47, 26.5], [18, 18]]} />
    </Bowl>
  ),
  "nasi-kapau": (
    <Plate c="#fff" inner="#f2d48a">
      <Rice x={31} y={35} s={1.1} />
      <path d="M22 25Q31 17 40 25 42 30 38 31 35 27 32 31 28 32 27 28 23 30 22 25Z" fill="#e8a22c" />
      <Meat x={46} y={33} s={1.25} {...DARK} />
      <Greens x={16} y={34} s={0.85} />
      <Meat x={33} y={37.5} s={0.95} c="#d8a24c" d="#9a6a22" />
      <Chilli x={24} y={38} />
      <Bits c={RED} w={1.1} h={0.7} at={[[43, 38.5], [40, 37.5], [46, 27]]} />
    </Plate>
  ),

  // ---------------------------------------------------------------- Betawi
  "kerak-telor": (
    <Woven>
      <path d="M9 33Q10 24 32 23.5T55 33Q52 41.5 32 41.5T9 33Z" fill="#8a4f16" />
      <path d="M10 31.5Q11 23.5 32 23T54 31.5Q51 39 32 39T10 31.5Z" fill="#e3a238" />
      <path d="M15 31Q17 26 32 25.6T49 31Q46 36 32 36T15 31Z" fill="#f5cf6c" />
      <Bits c={COCONUT} w={2} h={0.9} at={[[24, 29], [30, 27.5], [36, 29], [41, 31], [28, 32], [34, 33], [22, 32], [39, 27.8], [32, 30]]} />
      <Bits c={SHALLOT} w={1.9} h={0.8} at={[[26, 31], [33, 28.5], [38, 32.5], [30, 34.5], [43, 29.5], [20, 30]]} />
      <Chilli x={45} y={35} s={0.8} />
    </Woven>
  ),
  "nasi-uduk": (
    <Leaf>
      <Rice x={29} y={37.5} s={1.35} />
      <Bits c={SHALLOT} w={2} h={0.9} at={[[24, 20.5], [29, 18.5], [34, 21], [27, 23], [32, 24.5], [21, 25]]} />
      <g fill="none" stroke="#f3bf3a" strokeWidth={2.3} strokeLinecap="round">
        <path d="M37 27.5Q41 25.5 42 30M35 32Q39 29.5 43 33M39 36Q43 34 45.5 36.5" />
      </g>
      <Cracker x={53} y={31.5} s={0.85} r={-25} />
      <Cucumber x={12} y={36} s={0.9} />
      <Chilli x={18} y={40} s={0.9} />
    </Leaf>
  ),
  ketoprak: (
    <Plate>
      <Sauce x={32} y={35.5} s={2.1} c="#b9783a" d="#85501e" />
      <Noodles x={23} y={35} s={0.72} c="#fdf8ea" d="#cfc6ab" />
      <Tofu x={37} y={33} />
      <Tofu x={46} y={33.5} s={0.95} />
      <Tofu x={41.5} y={28} />
      <Sprouts x={29} y={37} s={0.8} />
      <path d="M17 33Q25 28 33 34 40 30 47 35" fill="none" stroke="#8f5420" strokeWidth={2.2} strokeLinecap="round" />
      <Cracker x={19} y={24.5} s={0.95} c="#ffb37a" d="#e0743a" r={-15} />
      <Cracker x={30} y={21.5} s={0.95} c="#ffd0dc" d="#e28aa2" r={20} />
    </Plate>
  ),
  "soto-betawi": (
    <Bowl band="#2f9144" soup="#f5d9a8" shine="#fff6e2">
      <Meat x={22} y={22} s={1.15} />
      <Meat x={33} y={25.5} s={1.05} c="#8f5631" d="#5b3019" />
      <Tomato x={42} y={20.5} s={0.95} />
      <Tomato x={30} y={19} s={0.8} />
      <Cracker x={50} y={15.5} s={0.85} r={-30} />
      <Bits c={SCALLION} at={[[17, 25.5], [27, 22.5], [38, 25.5], [46, 25], [36, 21.5], [25, 17.8]]} />
      <Bits c={SHALLOT} at={[[20, 18], [43, 27], [28, 27.5]]} />
    </Bowl>
  ),
  "gado-gado": (
    <Plate>
      <Greens x={18} y={31} s={1.1} />
      <Greens x={45} y={31} s={1.05} c="#78bb4b" d="#3f8f35" />
      <Sprouts x={32} y={27} />
      <Tofu x={25} y={34.5} s={0.95} />
      <Sauce x={34} y={32.5} s={1.1} c="#b9783a" d="#85501e" />
      <Egg x={45} y={36} s={1.05} />
      <Egg x={15} y={36.5} s={0.95} />
      <Bits c="#e6bf86" w={1.2} h={0.9} at={[[29, 31], [34, 33.5], [39, 31.5], [33, 29.5]]} />
      <Cracker x={34} y={19.5} s={0.95} r={-12} />
    </Plate>
  ),
  "nasi-kebuli": (
    <Plate c="#f3cf7a" d="#b98a2c" inner="#e2b552">
      <Rice x={31} y={36} s={1.45} c="#e2a14c" d="#a8641c" />
      <Drumstick x={37} y={26.5} s={1.05} c="#8a4a22" d="#56290f" r={18} />
      <Bits c="#4a2110" w={1.3} h={1} at={[[18, 31], [25, 32], [37, 31], [43, 33], [31, 36]]} />
      <Bits c={SHALLOT} w={1.8} at={[[21, 27], [40, 27.5], [34, 33]]} />
      <Tomato x={51} y={35.5} s={0.85} />
      <Cucumber x={11.5} y={35.5} s={0.9} />
    </Plate>
  ),

  // ---------------------------------------------------------------- Sunda
  surabi: (
    <Plate c="#a65a35" d="#6f3519" inner="#8a4727">
      {[[20, 32], [43, 32.5], [31.5, 27]].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <ellipse cy={2.6} rx={12.5} ry={5.6} fill="#a8692a" />
          <ellipse rx={12.5} ry={5.6} fill="#fff3d9" />
          <ellipse rx={12.5} ry={5.6} fill="none" stroke="#dca35a" strokeWidth={1.2} />
          <Bits c="#e6c894" w={0.9} h={0.6} at={[[-7, 0], [-3, 2.5], [3, 3], [7, 0.5], [-4, -2.5], [4, -2.6]]} />
        </g>
      ))}
      <Sauce x={32} y={27} s={0.8} c="#8a4a14" d="#5c2c08" />
      <Bits c={COCONUT} w={1.8} h={0.8} at={[[28, 25], [32, 24], [36, 26], [31, 27.5]]} />
      <path d="M37 30Q39 33 42 33.5" fill="none" stroke="#8a4a14" strokeWidth={2.4} strokeLinecap="round" />
    </Plate>
  ),
  batagor: (
    <Plate>
      {[[17, 33.5, -12], [46, 33.5, 10], [31, 35.5, 0], [24, 26.5, 8], [39, 26.5, -8]].map(([x, y, r]) => (
        <g key={`${x}`} transform={`translate(${x} ${y}) rotate(${r})`}>
          <path d="M-9 2Q-9.5 -5 -4 -6.5 0 -8.5 4 -6.5 9.5 -5 9 2 5 5.5 0 5T-9 2Z" fill="#a86a22" />
          <path d="M-9 .5Q-9 -5 -4 -6.5 0 -8 4 -6.5 9 -5 9 .5 5 3.4 0 3T-9 .5Z" fill="#e6aa52" />
          <path d="M-5 -2.5Q0 -5 5 -2.5" fill="none" stroke="#fbe3b4" strokeWidth={1.3} strokeLinecap="round" />
        </g>
      ))}
      <path d="M11 31 18 35 22 26 29 32 34 24 39 31 44 26 52 34" fill="none" stroke="#7a441a" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
      <Lime x={55} y={37} s={0.85} />
    </Plate>
  ),
  "sate-maranggi": (
    <Leaf>
      <Satay x={29} y={28} r={-7} s={1.05} c="#8a4320" d="#4d200b" />
      <Satay x={31} y={35} r={-3} s={1.05} c="#8a4320" d="#4d200b" />
      <Satay x={30} y={41.5} r={2} s={1.05} c="#8a4320" d="#4d200b" />
      <Tomato x={48} y={37.5} s={0.9} />
      <Bits c={RED} w={1.3} at={[[42, 39], [45, 42], [51, 41.5]]} />
      <Chilli x={51} y={33} s={0.8} c={SCALLION} />
    </Leaf>
  ),
  "nasi-timbel": (
    <Woven>
      <path d="M8 27.5 12 23.5H33L36 28 33 33.5H12Z" fill="#2f7427" />
      <path d="M8 27 12 23H32V31.5H12Z" fill="#4f9a36" />
      <path d="M13 25.5H31M13 28.7H31" stroke="#8ac873" strokeWidth={0.8} />
      <ellipse cx={33} cy={27.6} rx={3.6} ry={5} fill="#fffdf4" />
      <path d="M17 23V32M26 23V32.5" stroke="#d3b271" strokeWidth={1.3} />
      <Drumstick x={45} y={28} s={0.95} r={12} />
      <Tofu x={17} y={36.5} s={0.8} />
      <Greens x={28} y={37} s={0.65} />
      <Dip x={42} y={35.5} s={0.75} c="#d3321f" />
    </Woven>
  ),
  "pepes-ikan": (
    <Woven>
      <path d="M4 34Q7 24 15 25H49Q57 24 60 34 57 42 49 41H15Q7 42 4 34Z" fill="#2f6b28" />
      <path d="M4 32.5Q7 23.5 15 24.5H49Q57 23.5 60 32.5 57 39 49 38.5H15Q7 39 4 32.5Z" fill="#5aa449" />
      <path d="M13 31Q20 25.5 32 25.5T51 31Q44 37 32 37T13 31Z" fill="#367530" />
      <Fish x={31} y={31} s={0.85} c="#eab23a" d="#b57a14" />
      <Chilli x={31} y={28.5} s={0.8} />
      <Tomato x={38} y={33} s={0.6} />
      <Bits c={SCALLION} w={1.6} at={[[25, 30], [35, 29], [29, 34]]} />
      <path d="M8.5 27 11.5 38M55.5 27 52.5 38" stroke="#e5c68a" strokeWidth={1.5} strokeLinecap="round" />
    </Woven>
  ),
  "empal-gentong": (
    <g>
      <path d="M24 9Q21.5 6.5 24 4T24 0M32 8Q29.5 5.5 32 3M40 9Q37.5 6.5 40 4T40 0" fill="none" stroke="#b9a899" strokeWidth={1.5} strokeLinecap="round" opacity={0.75} />
      <path d="M17 18Q3 27 7 37 10 46 25 46.5H39Q54 46 57 37 61 27 47 18Z" fill="#a65a35" />
      <path d="M47 18Q61 27 57 37 54 46 39 46.5H32Q47 45 49 35 51 26 42 18Z" fill="#7a3c20" />
      <path d="M8 32Q32 41 56 32" fill="none" stroke="#d98e5c" strokeWidth={1.5} strokeDasharray="3 2.4" />
      <path d="M13 24Q9 27.5 9.5 32" fill="none" stroke="#d98e5c" strokeWidth={1.6} strokeLinecap="round" />
      <ellipse cx={32} cy={18} rx={18.5} ry={6} fill="#8a4727" />
      <ellipse cx={32} cy={17.6} rx={18.5} ry={5.6} fill="#c9774a" />
      <ellipse cx={32} cy={18.2} rx={15.5} ry={4.3} fill="#f0bd4c" />
      <Meat x={26} y={17} s={0.95} />
      <Meat x={37} y={17.5} s={0.95} c="#8f5631" d="#5b3019" />
      <Bits c={SCALLION} at={[[21, 18.5], [31.5, 15.5], [32, 20.5], [42, 19], [41, 15.8]]} />
      <Bits c={RED} w={1} at={[[29, 19.8], [44, 17.5]]} />
    </g>
  ),

  // ---------------------------------------------------------------- Jawa
  pecel: (
    <Woven>
      <Greens x={18} y={30.5} s={1.05} />
      <Greens x={33} y={28} s={1} c="#78bb4b" d="#3f8f35" />
      <Sprouts x={25} y={35.5} s={0.95} />
      <Sauce x={31} y={31.5} s={1.05} c="#a3602a" d="#713a12" />
      <Bits c="#e6bf86" w={1.2} h={0.9} at={[[26, 30], [31, 32.5], [36, 30.5], [31, 28.5]]} />
      <g transform="rotate(14 48 27)">
        <ellipse cx={48} cy={28} rx={9.5} ry={10} fill="#c78434" />
        <ellipse cx={47.5} cy={27.2} rx={9.2} ry={9.4} fill="#f0bd68" />
        <Bits c="#9a4f22" w={1.7} h={1.2} at={[[44, 23], [50, 24], [47, 29], [52, 30], [43, 31]]} />
      </g>
    </Woven>
  ),
  "tempe-mendoan": (
    <Plate>
      {[[20, 34, -7], [40, 34.5, 6], [30, 27.5, -2]].map(([x, y, r]) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${r})`}>
          <path d="M-13 2 -10 -5.5H11L14 2Q10 6 0 5.4T-13 2Z" fill="#b87a2c" />
          <path d="M-13 .5 -10 -6H11L14 .5Q10 3.8 0 3.4T-13 .5Z" fill="#f2c878" />
          <path d="M-8.5 -.5 -7 -4.2H8L10 -.5Q5 1.2 0 1T-8.5 -.5Z" fill="#fbe7b9" />
          <Bits c={SCALLION} w={1.4} h={0.8} at={[[-6, -2], [-1, -3], [4, -1.5], [7, -3], [1, 0]]} />
        </g>
      ))}
      <Dip x={53} y={27} s={0.85} c="#2c1309" />
      <Chilli x={51} y={37} s={0.85} c={SCALLION} />
    </Plate>
  ),
  "nasi-goreng": (
    <Plate>
      <Rice x={30} y={36} s={1.4} c="#c98240" d="#87481a" />
      <FriedEgg x={30} y={20.5} s={1.15} />
      <Bits c={RED} w={1.3} at={[[20, 31], [38, 31], [28, 34]]} />
      <Bits c={SCALLION} w={1.4} at={[[24, 28.5], [34, 29], [41, 34], [17, 34], [33, 35.5]]} />
      <Cucumber x={49} y={36} />
      <Cucumber x={54} y={32.5} s={0.85} />
      <Cracker x={11.5} y={31} s={0.9} c="#ffb37a" d="#e0743a" r={-25} />
    </Plate>
  ),
  gudeg: (
    <Leaf>
      <Rice x={17} y={37.5} s={0.95} />
      <path d="M25 38Q24 25 37 24T51 37Q46 42.5 37 42.5T25 38Z" fill="#4d240c" />
      <path d="M25.3 36.3Q25 25 37 24T50.6 35.3Q45.5 40 37 40T25.3 36.3Z" fill="#8a4a1e" />
      <g strokeLinecap="round" fill="none">
        <path d="M29 35Q30.5 30.5 33 29M33 37.5Q34.5 33.5 38 32.5M39.5 38Q41 34.5 45 33.5M44 30.5Q47 32 47.5 35" stroke="#c98a4a" strokeWidth={2.4} />
        <path d="M30.5 36.5 32.5 33M36 38.5 38 35.5M42.5 37.5 45 35.8" stroke="#5f2f10" strokeWidth={1.1} />
      </g>
      <path d="M29.5 28Q32 23 38 23.5T46 28Q45 31 42 29.5 40.5 33.5 37.5 30.5 34.5 33 33.5 29.8 30 31 29.5 28Z" fill="#fff6e4" />
      <Chilli x={38} y={26} s={0.75} />
      <WholeEgg x={52.5} y={35.5} s={0.95} />
      <Tofu x={28} y={39.5} s={0.6} c="#a5602a" d="#6d3814" side="#c98a4a" />
    </Leaf>
  ),
  rawon: (
    <Bowl band="#7a3fb0" soup="#2b1a14" shine="#7d5c4b">
      <Meat x={20} y={21.5} s={1.2} c="#8f5631" d="#4f2815" />
      <Meat x={31} y={25.5} s={1.1} c="#7a4326" d="#4a2413" />
      <Egg x={43} y={21} s={1.15} c="#e8f2f4" />
      <Sprouts x={31} y={19} s={0.85} />
      <Bits c={SCALLION} at={[[16, 25], [25, 25.5], [38, 25.5], [48, 25.5], [26, 17.6]]} />
      <Chilli x={41} y={26.5} s={0.7} />
    </Bowl>
  ),
  tongseng: (
    <Bowl band="#c27c00" soup="#9c4f1c" shine="#e2a266">
      <Greens x={19} y={21} s={0.9} c="#cfe39a" d="#8fb552" />
      <Meat x={31} y={22} s={1.2} />
      <Meat x={41} y={24.5} s={1.05} c="#8f5631" d="#4f2815" />
      <Tomato x={44} y={18.8} s={0.9} />
      <Chilli x={27} y={26.5} s={0.85} />
      <Chilli x={34} y={17} s={0.75} c={SCALLION} />
      <Bits c={SHALLOT} at={[[24, 17.5], [38, 27.5], [50, 22.5], [36, 19.5]]} />
    </Bowl>
  ),

  // ---------------------------------------------------------------- Bali and Nusa Tenggara
  "plecing-kangkung": (
    <Plate>
      <g fill="none" strokeLinecap="round">
        <path d="M9 33Q24 24 54 30M9 36Q28 28 55 34M12 38.5Q30 33 52 37.5" stroke="#2f7427" strokeWidth={3.6} />
        <path d="M9 32.4Q24 23.4 54 29.4M9 35.4Q28 27.4 55 33.4M12 38Q30 32.4 52 37" stroke="#79bd55" strokeWidth={2.1} />
      </g>
      <Sprig x={52} y={27.5} r={-20} s={1.2} />
      <Sprig x={55} y={32} r={10} s={1.1} />
      <Sprig x={50} y={35.5} r={20} s={1.1} />
      <Sprig x={45} y={26} r={-35} />
      <Sauce x={28} y={29.5} s={1.1} c="#dc3a22" d="#98190d" />
      <Bits c="#ffb09a" w={1.3} h={0.8} at={[[23, 29], [29, 27.5], [33, 30.5]]} />
      <Bits c="#e6bf86" w={1.3} h={1} at={[[26, 31.5], [31, 29], [36, 28.5], [20, 31.5]]} />
      <Lime x={14} y={28} s={0.9} />
    </Plate>
  ),
  "sate-lilit": (
    <Leaf>
      {[[15, 30, -14], [26, 29, -5], [37, 29, 5], [48, 30, 14]].map(([x, y, r]) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${r})`}>
          <path d="M0 4V15" stroke="#b9cf7c" strokeWidth={2.6} strokeLinecap="round" />
          <path d="M-4.6 2Q-6 -12 0 -14T4.6 2Q3.6 7 0 7.2T-4.6 2Z" fill="#9a5a1e" />
          <path d="M-4.4 .5Q-5.6 -12 -.4 -14T3.6 .5Q2.8 5 -.4 5.2T-4.4 .5Z" fill="#dd9a45" />
          <path d="M-2.5 -8 2 -6M-3 -3 2.4 -1" stroke="#8a4a14" strokeWidth={1.2} strokeLinecap="round" opacity={0.7} />
        </g>
      ))}
      <Bits c="#e7a5c0" w={1.7} h={0.9} at={[[9, 39], [13, 41.5], [8, 36]]} />
      <Bits c={RED} w={1.2} at={[[11, 37.5], [16, 40.5]]} />
      <Lime x={56} y={37} s={0.8} />
    </Leaf>
  ),
  "lawar-nangka": (
    <Leaf>
      <path d="M12 38Q12 24 32 20 52 24 52 38 44 43.5 32 43.5T12 38Z" fill="#8a7a2a" />
      <path d="M12.5 36.5Q13 24 32 20 51 24 51.5 36.5 43 41 32 41T12.5 36.5Z" fill="#dcc45c" />
      <g fill="none" strokeLinecap="round" strokeWidth={2}>
        <path d="M18 34Q22 29 27 31M30 25Q35 23 38 27M38 35Q43 31 47 34M25 38Q30 35 34 38" stroke="#fff2b8" />
        <path d="M22 27Q26 25 29 28M34 31Q38 29 42 30M17 37Q20 36 22 38M39 39Q43 37 46 38" stroke="#4f9a36" />
      </g>
      <Bits c={COCONUT} w={1.9} h={0.8} at={[[25, 33], [33, 28], [40, 33], [30, 35], [21, 31], [36, 38]]} />
      <Bits c={RED} w={1.6} at={[[28, 29.5], [35, 34], [44, 36], [20, 35], [32, 23.5]]} />
      <Bits c={SHALLOT} w={1.6} at={[[31, 31.5], [40, 28], [24, 36]]} />
      <Chilli x={34} y={20} r={-15} s={0.9} />
    </Leaf>
  ),
  "ayam-betutu": (
    <Leaf>
      <path d="M14 36Q11 24 24 20 34 15.5 44 21 54 26 50 36 44 43 32 43T14 36Z" fill="#94501a" />
      <path d="M14.5 34Q12 24 24 20 34 15.5 43.5 20.8 52 26 49 34 43 39.5 32 39.5T14.5 34Z" fill="#d9882f" />
      <path d="M17 36Q9 34 11 28 16 24 22 30Z" fill="#c07224" />
      <path d="M47 36Q55 34 53 28 48 24 42 30Z" fill="#c07224" />
      <Bone d="M12 31 6.5 34.5M52 31 57.5 34.5" ends={[[5.6, 33.6], [6.6, 35.8], [58.4, 33.6], [57.4, 35.8]]} w={2.6} />
      <path d="M32 18V34" stroke="#94501a" strokeWidth={1.1} opacity={0.6} />
      <path d="M22 25Q32 18 42 25 41 30 36 27.5 32 32 28 27.5 23 30 22 25Z" fill="#b5531a" />
      <Bits c="#f2c24a" w={1.3} at={[[27, 24], [33, 23], [38, 25], [31, 27]]} />
      <Bits c={RED} w={1.5} at={[[29, 22.5], [36, 23.5], [33, 29.5]]} />
      <Bits c={SCALLION} w={1.5} at={[[25, 26.5], [34, 25.5], [40, 27]]} />
      <path d="M19 27Q21 23.5 25 22" fill="none" stroke="#fff" strokeWidth={1.3} strokeLinecap="round" opacity={0.45} />
    </Leaf>
  ),
  "nasi-campur-bali": (
    <Woven>
      <Rice x={32} y={33} s={1.05} />
      <Chilli x={32} y={18} r={-10} s={0.8} />
      <Satay x={20} y={27} r={-62} s={0.58} {...GOLD} />
      <Egg x={46} y={31} s={0.95} c="#f6d9b4" d="#c9975a" />
      <Shrimp x={17} y={34} s={0.8} />
      <Meat x={40} y={37} c="#c9762c" d="#94501a" />
      <Greens x={29} y={38} s={0.7} />
      <Bits c="#d99a4a" w={1.4} h={1.1} at={[[48, 37], [51, 35.5], [46, 38.5], [50.5, 38]]} />
    </Woven>
  ),
  "ayam-taliwang": (
    <Plate>
      <path d="M11 32Q8 24 17 22 24 17 32 21 40 17 47 22 56 24 53 32 47 38.5 38 35.5 32 40 26 35.5 17 38.5 11 32Z" fill="#7d1f0c" />
      <path d="M11.5 30.5Q9 24 17 22 24 17 32 21 40 17 47 22 55 24 52.5 30.5 47 35.5 38 33 32 37 26 33 17 35.5 11.5 30.5Z" fill="#cf4a22" />
      <path d="M32 21V35" stroke="#7d1f0c" strokeWidth={1.3} />
      <path d="M17 25 23 32M22 22.5 28 30.5M42 22.5 36 30.5M47 25 41 32" stroke="#4d1206" strokeWidth={1.8} strokeLinecap="round" />
      <Bits c="#ffb14a" w={1.2} at={[[19, 29], [26, 25], [38, 25.5], [45, 29.5], [29, 32], [35, 31]]} />
      <Greens x={50} y={37} s={0.65} />
      <Lime x={13} y={38} s={0.85} />
      <Chilli x={31} y={39.5} s={0.8} />
    </Plate>
  ),

  // ---------------------------------------------------------------- Kalimantan
  "tumis-mandai": (
    <Plate>
      <Sauce x={32} y={35} s={1.9} c="#8a5220" d="#5c3210" />
      <g fill="none" strokeLinecap="round" strokeWidth={4.4}>
        <path d="M14 34Q20 28 26 33M26 27Q32 22 39 27M36 34Q43 28 50 33M22 37.5Q31 33 41 38" stroke="#6f3f14" />
      </g>
      <g fill="none" strokeLinecap="round" strokeWidth={2.9}>
        <path d="M14 33.3Q20 27.3 26 32.3M26 26.3Q32 21.3 39 26.3M36 33.3Q43 27.3 50 32.3M22 36.8Q31 32.3 41 37.3" stroke="#d39a4a" />
      </g>
      <Chilli x={31} y={30} />
      <Chilli x={45} y={37} r={-12} s={0.8} />
      <Chilli x={19} y={29} r={-20} s={0.8} c={SCALLION} />
      <Bits c="#e7a5c0" w={1.9} h={0.9} at={[[24, 29.5], [34, 32], [40, 29], [29, 35], [36, 24]]} />
    </Plate>
  ),
  "bubur-pedas": (
    <Bowl band="#87951b" soup="#a8953f" shine="#ddd08a">
      <Greens x={21} y={21} s={0.8} />
      <Greens x={42} y={23} s={0.75} c="#78bb4b" d="#3f8f35" />
      <Bits c="#f2b632" w={1.6} h={1.1} at={[[30, 19], [33, 24.5], [36, 20.5], [27, 25.5], [48, 20], [15, 23.5]]} />
      <Bits c="#c98240" w={1.5} h={1.2} at={[[31, 22], [38, 26.5], [24, 27], [44, 18]]} />
      <path d="M28 17.5 34 16.5M36 23.5 41 27" stroke="#dfe5ec" strokeWidth={1.6} strokeLinecap="round" />
      <Chilli x={31} y={27} s={0.75} />
    </Bowl>
  ),
  "ketupat-kandangan": (
    <Plate inner="#f6dfa0">
      <g transform="translate(21 24)">
        <path d="M0 -13.5 14 0 0 13.5-14 0Z" fill="#5c8a2c" />
        <path d="M0 -12.5 12.8 0 0 12.5-12.8 0Z" fill="#b9d468" />
        <path d="M-9.5 -3.2 3.2 9.4M-6.3 -6.3 6.3 6.3M-3.2 -9.4 9.5 3.2M9.5 -3.2 -3.2 9.4M6.3 -6.3 -6.3 6.3M3.2 -9.4 -9.5 3.2" stroke="#6f9a35" strokeWidth={1.4} />
        <path d="M0 -13 4 -18M0 -13 -3.5 -18.5" stroke="#8fb552" strokeWidth={1.7} strokeLinecap="round" />
      </g>
      <Tofu x={36} y={35.5} s={0.85} c="#fffdf4" d="#c9c2a4" side="#f1ecd6" />
      <Tofu x={27.5} y={38} s={0.75} c="#fffdf4" d="#c9c2a4" side="#f1ecd6" />
      <FishSlice x={46} y={31.5} s={1.2} c="#f2cf8a" d="#6b6f78" />
      <Bits c={SHALLOT} w={1.6} at={[[40, 36.5], [34, 32], [50, 37], [43, 38.5]]} />
      <Bits c="#e07a1c" w={1} at={[[32, 39.5], [47, 38.5], [54, 35]]} />
    </Plate>
  ),
  "soto-banjar": (
    <Bowl band="#2b7bb5" soup="#f2d27c" shine="#fff3c9">
      <Noodles x={20} y={24.5} s={0.6} c="#fffdf4" d="#d8cfae" />
      <Egg x={33} y={19.5} />
      <Egg x={42} y={22} />
      <g stroke="#fff0d2" strokeWidth={2.3} strokeLinecap="round">
        <path d="M26 24.5 32 26M30 23.5 35.5 24.5M33 27.5 38 26.5" stroke="#c9a06a" />
        <path d="M26 24 32 25.5M30 23 35.5 24M33 27 38 26" />
      </g>
      <Lime x={49.5} y={19} s={0.75} />
      <Bits c={SCALLION} at={[[25, 18], [38, 17.5], [44, 26.5], [16, 19.5], [28, 27.5]]} />
      <Bits c={SHALLOT} at={[[37, 24.5], [22, 26.8], [48, 24]]} />
    </Bowl>
  ),
  "gangan-asam": (
    <Bowl band="#d58a1c" soup="#eeb02c" shine="#ffe49a">
      <FishSlice x={22} y={21} s={1.3} />
      <FishSlice x={38} y={24} s={1.1} />
      <Tomato x={45} y={19.5} s={0.85} />
      <path d="M28 17.5 34 15.5 35.5 20 30 21Z" fill="#f7e08c" stroke="#c89a24" strokeWidth={0.8} strokeLinejoin="round" />
      <path d="M46 24 52 22.5 51.5 26Z" fill="#f7e08c" stroke="#c89a24" strokeWidth={0.8} strokeLinejoin="round" />
      <Chilli x={29} y={26.5} s={0.85} />
      <path d="M14 26 24 27.5" stroke="#c9dc92" strokeWidth={2.2} strokeLinecap="round" />
      <Bits c="#c2570c" w={1} at={[[17, 18.5], [33, 27.5], [41, 17.5]]} />
    </Bowl>
  ),
  "ayam-masak-habang": (
    <Plate>
      <Sauce x={32} y={35} s={2.05} c="#b51d12" d="#7a0f08" />
      <Drumstick x={23} y={28} s={1.15} c="#c9361f" d="#7f150a" />
      <Drumstick x={38} y={32} s={1.05} c="#c9361f" d="#7f150a" r={8} />
      <WholeEgg x={17} y={36} s={0.95} c="#dd5a36" d="#921d0c" />
      <WholeEgg x={47} y={27.5} s={0.95} c="#dd5a36" d="#921d0c" />
      <Bits c="#ff9a78" w={1.3} at={[[28, 36.5], [33, 38], [43, 37]]} />
      <Bits c={SHALLOT} w={1.6} at={[[24, 24], [38, 28], [31, 34]]} />
    </Plate>
  ),

  // ---------------------------------------------------------------- Sulawesi
  tinutuan: (
    <Bowl band="#2f9144" soup="#f4c648" shine="#fff0b0">
      <Greens x={22} y={20.5} s={0.85} />
      <Tofu x={34} y={19.5} s={0.72} c="#f58f2c" d="#b9560c" side="#f7ae5e" />
      <Tofu x={43} y={22.5} s={0.72} c="#f58f2c" d="#b9560c" side="#f7ae5e" />
      <Tofu x={28} y={25} s={0.62} c="#f58f2c" d="#b9560c" side="#f7ae5e" />
      <Bits c="#fff4a8" w={1.5} h={1.2} at={[[36, 25], [39, 27], [33, 27.5], [47, 18.5], [15, 24], [39, 17.3], [29, 17]]} />
      <Sprig x={49} y={25.5} r={-15} s={0.9} />
      <Chilli x={20} y={26.5} s={0.7} />
    </Bowl>
  ),
  kapurung: (
    <Bowl band="#5a6a82" soup="#cdbb77" shine="#f2e8bd">
      {[[20, 20.5], [29, 24.5], [32, 18.5], [41, 21], [39, 26.3]].map(([x, y]) => (
        <g key={`${x}`}>
          <ellipse cx={x} cy={y! + 0.7} rx={5} ry={3.9} fill="#a9a48f" />
          <ellipse cx={x} cy={y} rx={4.8} ry={3.6} fill="#edeadd" />
          <ellipse cx={x! - 1.5} cy={y! - 1.3} rx={1.5} ry={0.8} fill="#fff" />
        </g>
      ))}
      <Shrimp x={49} y={19.5} s={0.75} />
      <Greens x={21} y={26} s={0.6} />
      <Bits c="#c98240" w={1.3} h={1} at={[[25, 21], [36, 22], [34, 27.5], [46, 25]]} />
      <Bits c={RED} w={1.2} at={[[26, 17.3], [44, 27], [15, 23]]} />
    </Bowl>
  ),
  jalangkote: (
    <Plate>
      {[[18, 33, -8], [39, 34.5, 7], [28, 25.5, -3]].map(([x, y, r]) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${r})`}>
          <path d="M-13 4Q-12 -8.5 0 -9T13 4Q6 6 0 6T-13 4Z" fill="#a86a22" />
          <path d="M-12.5 2.5Q-11.5 -8 0 -8.5T12.5 2.5Q6 4 0 4T-12.5 2.5Z" fill="#edb75f" />
          <path d="M-12 1.5Q-11 -7.3 0 -7.8T12 1.5" fill="none" stroke="#c4832f" strokeWidth={2.2} strokeDasharray="2 1.5" />
          <path d="M-5 -2.5Q-2.5 -4.5 1 -4.5" fill="none" stroke="#fff" strokeWidth={1.2} strokeLinecap="round" opacity={0.6} />
        </g>
      ))}
      <Dip x={53} y={27.5} s={0.95} c="#d3321f" />
      <Chilli x={52} y={38} s={0.85} c={SCALLION} />
    </Plate>
  ),
  "coto-makassar": (
    <Bowl c="#cfe0ef" d="#8aa6c4" band="#2b5f9a" soup="#8a5a2c" shine="#c9975e">
      <Meat x={20} y={21.5} s={1.05} c="#a86a42" d="#6b3a1e" />
      <Meat x={30} y={24.5} s={1.05} c="#8f5631" d="#5b3019" />
      <Meat x={33} y={18.8} s={0.9} c="#b87c52" d="#6b3a1e" />
      <Tofu x={43.5} y={20.5} s={0.85} c="#fffdf4" d="#b9c48a" side="#f1ecd6" />
      <Bits c={SCALLION} w={1.7} at={[[25, 18.5], [37, 23], [24, 26.5], [40, 26], [48, 25], [15, 24.5]]} />
      <Bits c="#e6bf86" w={1.2} h={0.9} at={[[26, 21.5], [35, 27.3], [39, 17.5]]} />
      <Bits c={SHALLOT} at={[[34, 21.8], [20, 26], [50, 21.5]]} />
    </Bowl>
  ),
  "konro-bakar": (
    <Plate>
      <Bone
        d="M19 27 14 12M31 25 29 9.5M43 27 45.5 11.5"
        ends={[[12.8, 11.5], [15.6, 10.5], [27.4, 9], [30.3, 8.6], [44.5, 10.5], [47.3, 11.3]]}
        w={3.4}
      />
      <path d="M10 33Q9 22 20 20 32 16.5 44 20 54 22 53 33 44 39 32 39T10 33Z" fill="#341808" />
      <path d="M10.5 31Q10 22 20 20 32 16.5 44 20 53 22 52.5 31 44 36 32 36T10.5 31Z" fill="#6d3316" />
      <path d="M17 23 21 33M27 21 30 34M37 21 40 34M46 23 48 31" stroke="#2c1206" strokeWidth={1.8} strokeLinecap="round" />
      <path d="M15 25Q22 21 30 21" fill="none" stroke="#e08a4a" strokeWidth={1.4} strokeLinecap="round" opacity={0.7} />
      <Sauce x={32} y={33.5} s={1.1} c="#b9783a" d="#85501e" />
      <Bits c="#e6bf86" w={1.2} h={0.9} at={[[28, 32.5], [33, 34.5], [38, 32.5]]} />
      <Cucumber x={53} y={37} s={0.8} />
      <Lime x={11} y={37} s={0.8} />
    </Plate>
  ),
  "ayam-woku": (
    <ClayBowl soup="#eda326" shine="#ffdc8c">
      <Drumstick x={23} y={20.5} s={1.05} c="#dd9533" d="#9a5a14" />
      <Meat x={39} y={23.5} s={1.25} c="#dd9533" d="#9a5a14" />
      <Tomato x={45} y={19} s={0.75} />
      <Sprig x={36} y={17.5} r={-25} s={1.1} />
      <Sprig x={30} y={26} r={15} />
      <Sprig x={49} y={24} r={35} />
      <Chilli x={21} y={26.5} s={0.85} />
      <Bits c={RED} w={1.2} at={[[33, 21.5], [42, 27.5], [28, 15.5]]} />
      <Bits c={SCALLION} at={[[34, 25], [15, 22], [26, 24.5]]} />
    </ClayBowl>
  ),

  // ---------------------------------------------------------------- Maluku and Papua
  papeda: (
    <Bowl c="#8a5a33" d="#5b3719" band="#c8392f" soup="#dfe3e4" shine="#ffffff" steam={false}>
      <path d="M14 23Q20 17.5 27 21T40 20 50 23Q44 28.5 32 28.5T14 23Z" fill="#f3f5f5" />
      <path d="M18 23.5Q24 20.5 30 23.5T43 23.5" fill="none" stroke="#b7bfc4" strokeWidth={1.3} strokeLinecap="round" />
      <path d="M29 23Q26 15 31 9.5 36 15 35 23Q32 26 29 23Z" fill="#eef1f1" />
      <path d="M31.5 11Q30 17 32.5 23" fill="none" stroke="#b7bfc4" strokeWidth={1.2} strokeLinecap="round" />
      <path d="M31.5 16 20 1.5M32 16 45 1.5" stroke="#c99a5b" strokeWidth={2.4} strokeLinecap="round" />
      <path d="M28.6 10.5Q32 7 35.6 10.5 36.5 15 32 16.5 27.5 15 28.6 10.5Z" fill="#f3f5f5" />
      <path d="M30 11.5Q32 9.5 34 11" fill="none" stroke="#b7bfc4" strokeWidth={1.1} strokeLinecap="round" />
    </Bowl>
  ),
  bagea: (
    <Woven>
      {[[19, 33], [45, 33], [32, 35.5], [25.5, 25.5], [38.5, 25.5], [32, 18.5]].map(([x, y]) => (
        <g key={`${x}${y}`}>
          <path d={`M${x! - 8.5} ${y}V${y! + 3}Q${x} ${y! + 8.5} ${x! + 8.5} ${y! + 3}V${y}Z`} fill="#9a632a" />
          <ellipse cx={x} cy={y} rx={8.5} ry={4.3} fill="#dfae6c" />
          <ellipse cx={x} cy={y} rx={6} ry={2.7} fill="#ecc489" />
          <path d={`M${x! - 2.6} ${y! + 0.4}Q${x} ${y! - 2.6} ${x! + 2.6} ${y! + 0.4}Q${x} ${y! + 2} ${x! - 2.6} ${y! + 0.4}Z`} fill="#8a4f1c" />
        </g>
      ))}
    </Woven>
  ),
  "ikan-colo-colo": (
    <Leaf>
      <Fish x={30} y={33} s={1.45} c="#c07f38" d="#74410f" grill />
      <Tomato x={28} y={28} s={0.7} />
      <Tomato x={37} y={29.5} s={0.65} />
      <Bits c="#e7a5c0" w={2} h={1} at={[[24, 31], [32, 32.5], [33, 26.5], [41, 31.5]]} />
      <Bits c={RED} w={1.5} at={[[31, 29.5], [26, 34], [37, 34], [22, 28.5]]} />
      <Bits c={SCALLION} w={1.6} at={[[29, 32], [35, 32], [39, 27.5]]} />
      <Lime x={51} y={41} s={0.85} />
      <Chilli x={12} y={42} s={0.8} />
    </Leaf>
  ),
  "udang-selingkuh": (
    <Plate>
      <Greens x={50} y={35.5} s={0.8} />
      <Greens x={14} y={36.5} s={0.7} />
      <g fill="none" stroke="#a82512" strokeWidth={2} strokeLinecap="round">
        <path d="M28 30 21 36M33 31.5 29 38.5M38 31.5 38 38.5M43 30 47 36" />
        <path d="M17 21Q11 13 4 12M17.5 20Q15 11 9 6.5" strokeWidth={1.1} />
      </g>
      <path d="M50 27Q58 20 61 23 62 28 58 30 61 34 57 35.5 51 34 50 31Z" fill="#a82512" />
      <path d="M17 26Q17 18.5 27 19H42Q52 20 52 28 50 34 42 34H27Q17 33.5 17 26Z" fill="#a82512" />
      <path d="M17 25Q17 18.5 27 19H42Q51.5 20 51.5 26.5 49 31 42 31H27Q17 31 17 25Z" fill="#e8502e" />
      <path d="M31 19.5Q29 25 31 31M36.5 19.3Q34.5 25 36.5 31M42 19.5Q40 25 42 31M47 21Q45.5 25 47 30" fill="none" stroke="#a82512" strokeWidth={1.3} />
      <circle cx={20} cy={22.5} r={1.5} fill="#22252d" />
      <path d="M22 28Q16 32 10 28.5" fill="none" stroke="#a82512" strokeWidth={3} strokeLinecap="round" />
      <path d="M12 30.5Q4 33 2.5 26.5 4 21 9 21.5L7 26 12.5 24Q15.5 28 12 30.5Z" fill="#e8502e" stroke="#a82512" strokeWidth={0.9} strokeLinejoin="round" />
      <path d="M24 21.5Q27 20.3 30 20.6" fill="none" stroke="#fff" strokeWidth={1.2} strokeLinecap="round" opacity={0.6} />
      <Lime x={33} y={39.5} s={0.75} />
    </Plate>
  ),
  "kohu-kohu": (
    <g>
      <path d="M5 24Q7 42 24 46H40Q57 42 59 24Z" fill="#6b4426" />
      <path d="M59 24Q57 42 40 46H33Q49 41 51 25Z" fill="#472a14" />
      <path d="M12 32 15 36M20 37 24 41M29 39 32 43M40 38 42 42" stroke="#9a6b3e" strokeWidth={1.2} strokeLinecap="round" />
      <ellipse cx={32} cy={24} rx={27} ry={8} fill="#fbf6ea" />
      <ellipse cx={32} cy={24.4} rx={23.5} ry={6.3} fill="#d9cfae" />
      <path d="M12 24Q16 13 32 12T52 24Q44 29.5 32 29.5T12 24Z" fill="#efe3bd" />
      <Greens x={21} y={21} s={0.75} />
      <Greens x={43} y={21.5} s={0.7} c="#78bb4b" d="#3f8f35" />
      <Sprouts x={32} y={24.5} s={0.85} />
      <g stroke="#3f8f35" strokeWidth={2.2} strokeLinecap="round">
        <path d="M27 17 33 15.5M35 19 40 16.5M25 26.5 30 27.5" />
      </g>
      <g stroke="#c98a5a" strokeWidth={2.4} strokeLinecap="round">
        <path d="M30 20 34 18.5M37 23 41.5 25M20 26 23.5 24.5" />
      </g>
      <Bits c={COCONUT} w={1.9} h={0.8} at={[[25, 18], [37, 15], [30, 22.5], [44, 25.5], [17, 24]]} />
      <Bits c={RED} w={1.5} at={[[29, 14.5], [39, 20.5], [27, 23], [47, 23.5], [35, 27]]} />
    </g>
  ),
  "ikan-kuah-pala": (
    <Bowl band="#8a5a33" soup="#e9c98a" shine="#fff2d0">
      <FishSlice x={21} y={21} s={1.3} c="#fff6ea" />
      <FishSlice x={36} y={24.3} s={1.2} c="#fff6ea" />
      <Tomato x={33} y={18} s={0.75} />
      <g>
        <ellipse cx={46} cy={20.5} rx={5.4} ry={4.3} fill="#5b331b" />
        <ellipse cx={45.6} cy={20} rx={4.9} ry={3.7} fill="#9a6238" />
        <path d="M42 19.5Q44 17.5 46 20T50 19M43 22Q45 20.8 47 22.2" fill="none" stroke="#5b331b" strokeWidth={0.9} strokeLinecap="round" />
      </g>
      <Sprig x={27} y={26.5} r={12} s={0.9} />
      <path d="M44 26 51 24" stroke="#c9dc92" strokeWidth={2.2} strokeLinecap="round" />
      <Bits c={SCALLION} at={[[28, 21], [40, 17.5], [15, 25], [31, 27.8]]} />
      <Bits c={RED} w={1.1} at={[[26, 17.5], [43, 27.3]]} />
    </Bowl>
  ),
};

/** A dish on its plate, by the id of its recipe. */
export function DishArt({ dish, ...position }: { dish: string } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 64 48" aria-hidden {...position}>
      {DISHES[dish]}
    </svg>
  );
}
