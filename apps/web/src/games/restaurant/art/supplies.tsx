import type { Upgrade } from "@kj/game/restaurant";
import type { ReactNode, SVGProps } from "react";

/** What the supplier sells besides the coffee, which is an ingredient. */
export type Supply = Upgrade | "card" | "bin";

function star(cx: number, cy: number, outer: number, inner: number): string {
  const points = Array.from({ length: 10 }, (_, i) => {
    const angle = (Math.PI * i) / 5 - Math.PI / 2;
    const r = i % 2 ? inner : outer;
    return `${(cx + r * Math.cos(angle)).toFixed(2)} ${(cy + r * Math.sin(angle)).toFixed(2)}`;
  });
  return `M${points.join("L")}Z`;
}

function book(cover: string, dark: string, emblem: ReactNode): ReactNode {
  return (
    <g>
      <path d="M7 7.5Q7 4 10.5 4H33V37H10.5Q7 37 7 33.5Z" fill={dark} />
      <path d="M10.5 30.5H33V35.3H10.5Q8.3 35.3 8.3 32.9T10.5 30.5Z" fill="#fbf3df" />
      <path d="M11 32.9H33" stroke="#d9cba6" strokeWidth={0.9} />
      <path d="M12.5 4H33V30H12.5Z" fill={cover} />
      {emblem}
    </g>
  );
}

/** Each on a field of 40 x 40, in the same flat shapes as the ingredients. */
const ART: Record<Supply, ReactNode> = {
  basicBook: book(
    "#16929d",
    "#0b5f67",
    <g>
      <path d="M19.5 13Q18 11.3 19.5 9.6M23 13Q21.5 11.3 23 9.6M26.5 13Q25 11.3 26.5 9.6" fill="none" stroke="#bfe6e8" strokeWidth={1.3} strokeLinecap="round" />
      <path d="M15.5 15.5H30Q29.7 23 24.8 24.2V25.5H20.7V24.2Q15.8 23 15.5 15.5Z" fill="#fdf8ea" />
      <path d="M15.5 15.5H30L29.8 17.5H15.7Z" fill="#d8cfb4" />
    </g>,
  ),
  gourmetBook: book(
    "#d98e14",
    "#8f5600",
    <g>
      <path d={star(22.8, 16.8, 8, 3.7)} fill="#fff1c4" />
      <path d="M27.5 30H31V38.5L29.2 36.8 27.5 38.5Z" fill="#c8392f" />
    </g>,
  ),
  cooktop: (
    <g>
      <path d="M10 5Q8.6 3.5 10 2M14 5Q12.6 3.5 14 2" fill="none" stroke="#b9a899" strokeWidth={1.3} strokeLinecap="round" />
      <path d="M4 11.5H20" stroke="#8f2f1c" strokeWidth={2.2} strokeLinecap="round" />
      <path d="M6 9.5H18V16Q18 18 16 18H8Q6 18 6 16Z" fill="#d64a36" />
      <path d="M14.8 9.5H18V16Q18 18 16 18H13Q14.8 17.5 14.8 15.5Z" fill="#a8321f" />
      <path d="M5.5 9.5Q6 7 12 7T18.5 9.5Z" fill="#8f2f1c" />
      <path d="M33 13.3 39 11.8" stroke="#7a3f1d" strokeWidth={2} strokeLinecap="round" />
      <path d="M21.5 12.5H34.5Q34 18 30.5 18H25.5Q22 18 21.5 12.5Z" fill="#4a4d54" />
      <ellipse cx={28} cy={12.6} rx={6.5} ry={1.7} fill="#f2b632" />
      <path d="M8 21.5Q7.6 19.6 9 18.6 9.3 20 10.4 19.2 11 20 12 18.6 13 20 13.6 19.2 14.7 20 15 18.6 16.4 19.6 16 21.5ZM24 21.5Q23.6 19.6 25 18.6 25.3 20 26.4 19.2 27 20 28 18.6 29 20 29.6 19.2 30.7 20 31 18.6 32.4 19.6 32 21.5Z" fill="#3f9be0" />
      <path d="M3 21.5H37V25H3Z" fill="#8391a6" />
      <path d="M4.5 25H35.5V34Q35.5 36 33.5 36H6.5Q4.5 36 4.5 34Z" fill="#cfd7e2" />
      <path d="M30 25H35.5V34Q35.5 36 33.5 36H28Q30 35.5 30 33Z" fill="#adb9c9" />
      <g stroke="#fff" strokeWidth={1.1} strokeLinecap="round">
        <circle cx={12.5} cy={30.5} r={3} fill="#47526a" stroke="none" />
        <circle cx={24} cy={30.5} r={3} fill="#47526a" stroke="none" />
        <path d="M12.5 30.5V28.6M24 30.5 25.4 29.1" />
      </g>
    </g>
  ),
  ads: (
    <g>
      <path d="M10 23H16L18.5 33.5Q18.7 35 17.2 35H14Q12.8 35 12.5 33.8Z" fill="#47526a" />
      <path d="M9 13H15L28 5V32L15 24H9Q4 24 4 18.5T9 13Z" fill="#3d93d0" />
      <path d="M4 18.5H28V32L15 24H9Q4 24 4 18.5Z" fill="#226a9f" />
      <path d="M15 13V24" stroke="#fff" strokeWidth={1.3} opacity={0.55} />
      <ellipse cx={28} cy={18.5} rx={3.4} ry={13.5} fill="#f2b632" />
      <ellipse cx={28.4} cy={18.5} rx={1.7} ry={8.8} fill="#b87a0c" />
      <path d="M34 14.5 37.5 12.5M34.5 18.5H38.5M34 22.5 37.5 24.5" stroke="#e8642f" strokeWidth={2} strokeLinecap="round" />
    </g>
  ),
  celebrity: (
    <g>
      <path d={star(20, 21, 18, 9.4)} fill="#f6bd35" stroke="#f6bd35" strokeWidth={2.4} strokeLinejoin="round" />
      <path d={`M20 3V21L30.6 35.6Z`} fill="#dd9a14" opacity={0.55} />
      <path d="M9.5 16.5H30.5L30 18.5Q29.5 23 25.7 23T21.2 18.8H18.8Q18.2 23 14.3 23T10 18.5Z" fill="#2c2f3a" />
      <path d="M12.3 18.3 15 21M23.2 18.3 26 21" stroke="#8b93a8" strokeWidth={1.3} strokeLinecap="round" />
      <path d="M16 26.5Q20 30 24 26.5" fill="none" stroke="#7d4b06" strokeWidth={1.8} strokeLinecap="round" />
    </g>
  ),
  card: (
    <g>
      <g transform="rotate(-14 16 22)">
        <rect x={6} y={8} width={19} height={27} rx={2.6} fill="#2f4f96" />
        <rect x={8.2} y={10.2} width={14.6} height={22.6} rx={1.4} fill="none" stroke="#86a2dd" strokeWidth={1.1} />
      </g>
      <g transform="rotate(9 25 21)">
        <rect x={15} y={6.5} width={20} height={28.5} rx={2.6} fill="#c9bb94" />
        <rect x={15} y={6.5} width={18.8} height={27.3} rx={2.6} fill="#fdf6e3" />
        <path d="M26.3 10.5 18.8 21.5H23.6L22.2 30 30 18.3H25Z" fill="#e8642f" />
      </g>
    </g>
  ),
  bin: (
    <g>
      <path d="M13 9.5Q11.5 4 17 4.5 20 1.5 23 4.5 28.5 4 27.5 9.5Z" fill="#4a4d54" />
      <path d="M17 4.5Q19 6.5 18.5 9.5M23 4.5Q21.8 6.5 22.3 9.5" fill="none" stroke="#7b8089" strokeWidth={1} />
      <path d="M8 13H32L30 34.5Q29.8 37 27.3 37H12.7Q10.2 37 10 34.5Z" fill="#39a152" />
      <path d="M26.5 13H32L30 34.5Q29.8 37 27.3 37H23Q25 36.5 25.2 34Z" fill="#26763a" />
      <path d="M15 17.5 15.8 32.5M20 17.5V32.5" stroke="#26763a" strokeWidth={1.9} strokeLinecap="round" />
      <rect x={5.5} y={9} width={29} height={4.4} rx={1.8} fill="#1f6331" />
    </g>
  ),
};

export function SupplyArt({ item, ...position }: { item: Supply } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden {...position}>
      {ART[item]}
    </svg>
  );
}
