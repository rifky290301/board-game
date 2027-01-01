import type { Resource } from "@kj/game/island";
import type { ReactNode, SVGProps } from "react";

/** What each resource looks like in a hand and in a price. */
export const GOODS_COLORS: Record<Resource, string> = {
  teak: "#4f8a4c",
  brick: "#c9683c",
  rice: "#d9a520",
  buffalo: "#75665f",
  iron: "#6f7f97",
};

const PICTURES: Record<Resource, ReactNode> = {
  teak: (
    <>
      <path d="M12 15h24a7 7 0 0 1 0 14H12Z" fill="#8a5a33" />
      <path d="M18 19h17M21 24.5h12" stroke="#6b4324" strokeWidth={1.8} strokeLinecap="round" />
      <ellipse cx={12} cy={22} rx={5} ry={7} fill="#e5b981" />
      <ellipse cx={12} cy={22} rx={2.4} ry={3.6} fill="none" stroke="#b07a45" strokeWidth={1.4} />
      <path d="M17 29h21a6 6 0 0 1 0 12H17Z" fill="#9a6639" />
      <ellipse cx={17} cy={35} rx={4.4} ry={6} fill="#eec48d" />
      <ellipse cx={17} cy={35} rx={2} ry={3} fill="none" stroke="#b07a45" strokeWidth={1.3} />
      <path d="M30 15q-1-9 9-10 1 9-9 10Z" fill="#5fa257" />
    </>
  ),
  brick: (
    <>
      <path d="M5 30h18v10H5ZM25 30h18v10H25Z" fill="#c9683c" />
      <path d="M14 18.5h19v10H14Z" fill="#dc7d4e" />
      <path d="M5 30h18v3H5ZM25 30h18v3H25ZM14 18.5h19v3H14Z" fill="#f0a67c" />
      <path d="M19 8h16v9H19Z" fill="#b9572f" />
      <path d="M19 8h16v2.7H19Z" fill="#e48f63" />
    </>
  ),
  rice: (
    <>
      <path d="M24 42Q23 26 13 12M24 42V9M24 42Q25 26 35 12" stroke="#8fa63a" strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <g fill="#edbd3c">
        <ellipse cx={24} cy={9} rx={2.6} ry={4.4} />
        <ellipse cx={20.5} cy={15} rx={2.4} ry={4.2} transform="rotate(-28 20.5 15)" />
        <ellipse cx={27.5} cy={15} rx={2.4} ry={4.2} transform="rotate(28 27.5 15)" />
        <ellipse cx={12.5} cy={12} rx={2.4} ry={4.2} transform="rotate(-35 12.5 12)" />
        <ellipse cx={12} cy={19} rx={2.3} ry={4} transform="rotate(-60 12 19)" />
        <ellipse cx={35.5} cy={12} rx={2.4} ry={4.2} transform="rotate(35 35.5 12)" />
        <ellipse cx={36} cy={19} rx={2.3} ry={4} transform="rotate(60 36 19)" />
      </g>
      <path d="M17 31q7 4 14 0l1 4q-8 4-16 0Z" fill="#c0392f" />
    </>
  ),
  buffalo: (
    <>
      <path d="M16 17Q5 18 4 7 1 23 15 24ZM32 17Q43 18 44 7 47 23 33 24Z" fill="#e9dcc3" />
      <path d="M14 21 6 25q3 5 9 3ZM34 21l8 4q-3 5-9 3Z" fill="#5d504a" />
      <path d="M15 17q9-6 18 0l-2 16q-7 8-14 0Z" fill="#75665f" />
      <ellipse cx={24} cy={35} rx={7.5} ry={5.5} fill="#a8978c" />
      <path d="M21 35h.1M27 35h.1" stroke="#4a3f3a" strokeWidth={2.6} strokeLinecap="round" />
      <path d="M19 24h.1M29 24h.1" stroke="#241d1a" strokeWidth={3} strokeLinecap="round" />
    </>
  ),
  iron: (
    <>
      <path d="M8 36 13 24 23 19l11 4 7 13-6 5H13Z" fill="#6f7f97" />
      <path d="m13 24 10-5 2 9-8 6-9 2Z" fill="#93a3ba" />
      <path d="m25 28 9-5 7 13-9 1Z" fill="#596880" />
      <path d="m17 29 3-2 2 2-3 2.5ZM30 31l3-1 1 3-3 .5Z" fill="#f2a65a" />
      <path d="m32 7 1.5 4.5L38 13l-4.5 1.5L32 19l-1.5-4.5L26 13l4.5-1.5Z" fill="#dfe8f5" />
    </>
  ),
};

export function GoodsArt({ resource, ...props }: { resource: Resource } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden {...props}>
      {PICTURES[resource]}
    </svg>
  );
}
