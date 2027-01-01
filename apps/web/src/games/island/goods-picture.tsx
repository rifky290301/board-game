import type { Resource } from "@kj/game/island";
import { GOODS_COLORS, GoodsArt } from "./art/goods";
import { GROUND, TerrainArt } from "./art/terrain";

/** Goods in front of the land that they come from. It fills whatever room it gets. */
export function GoodsPicture({ resource, className }: { resource: Resource; className?: string }) {
  return (
    <svg viewBox="-56 -56 112 100" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <path d="M-200-200H200V200H-200Z" fill={GROUND[resource]} />
      <TerrainArt terrain={resource} />
      <circle cy={10} r={31} fill="#fff6e0" stroke={GOODS_COLORS[resource]} strokeWidth={5} />
      <GoodsArt resource={resource} x={-25} y={-16} width={50} height={50} />
    </svg>
  );
}
