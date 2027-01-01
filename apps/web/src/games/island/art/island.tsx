import { chances, type Land } from "@kj/game/island";
import { useId, useRef } from "react";
import { geometryOf, TILE_SHAPE } from "../geometry";
import { GoodsArt } from "./goods";
import { SeaArt } from "./sea";
import { Sway } from "./sway";
import { GROUND, TerrainArt } from "./terrain";
import { useSeaMotion } from "./use-sea-motion";

/** Everything that no move changes: the sea, the land, the numbers and the harbours. */
export function IslandArt({ land, night = false }: { land: Land; night?: boolean }) {
  const clip = useId();
  const ref = useRef<SVGGElement>(null);
  useSeaMotion(ref);
  const { coast, tiles, ends, sign: signAt } = geometryOf(land.map);
  return (
    <g ref={ref}>
      <defs>
        <clipPath id={clip}>
          <path d={TILE_SHAPE} />
        </clipPath>
      </defs>
      <SeaArt map={land.map} night={night} />
      <g fill="none" strokeLinejoin="round">
        <path d={coast} stroke="#fff" strokeOpacity={night ? 0.07 : 0.28} strokeWidth={112} />
        <path d={coast} stroke="#fff" strokeOpacity={night ? 0.1 : 0.4} strokeWidth={76} />
        {[0, 4.5].map((late) => (
          <path
            key={late}
            d={coast}
            stroke="#fff"
            strokeOpacity={night ? 0.3 : 1}
            className="island-surf"
            style={{ animationDelay: `${-late}s` }}
          />
        ))}
      </g>
      {land.harbours.map(({ path, resource }) => {
        const sign = signAt(path);
        return (
          <g key={path}>
            {ends(path).map((end, i) => (
              <path key={i} d={`M${end.x} ${end.y}L${sign.x} ${sign.y}`} stroke="#8a5a33" strokeWidth={9} strokeDasharray="7 3" />
            ))}
            <g transform={`translate(${sign.x} ${sign.y})`}>
              <Sway y={2.5} turn={1.4} seconds={5 + (path % 3)} late={path % 5}>
                <path d="M-46 12H46L34 32H-34Z" fill="#7a4526" />
                <path d="M-46 12H46L43 17H-43Z" fill="#a5653a" />
                <path d="M-41-27Q0-38 41-27V12H-41Z" fill="#fff6e0" stroke="#d8b98a" strokeWidth={2.5} />
                {resource ? (
                  <>
                    <GoodsArt resource={resource} x={-39} y={-25} width={34} height={34} />
                    <text x={17} y={2} textAnchor="middle" className="text-[24px] font-extrabold" fill="#5e3a20">
                      2:1
                    </text>
                  </>
                ) : (
                  <text y={2} textAnchor="middle" className="text-[28px] font-extrabold" fill="#5e3a20">
                    3:1
                  </text>
                )}
              </Sway>
            </g>
          </g>
        );
      })}
      <path d={coast} fill="#ecd9a0" fillRule="evenodd" stroke={night ? "#8f8868" : "#ecd9a0"} strokeWidth={34} strokeLinejoin="round" />
      {land.terrain.map((terrain, id) => (
        <g key={id} transform={`translate(${tiles[id]!.x} ${tiles[id]!.y})`}>
          <g clipPath={`url(#${clip})`}>
            <path d={TILE_SHAPE} fill={GROUND[terrain]} />
            <TerrainArt terrain={terrain} />
            {night && <path d={TILE_SHAPE} fill="#0d1a35" opacity={0.42} />}
          </g>
          <path d={TILE_SHAPE} fill="none" stroke={night ? "#8f8868" : "#ecd9a0"} strokeWidth={9} strokeLinejoin="round" />
          <NumberSign number={land.numbers[id]!} />
        </g>
      ))}
    </g>
  );
}

/** A wooden board with the number, and below it a bar that shows how often it comes up. */
function NumberSign({ number }: { number: number | null }) {
  if (number === null) return null;
  const chance = chances(number);
  const busy = chance === 5;
  return (
    <g transform="translate(0 42)">
      <path d="M-15 18V34M15 18V34" stroke="#6b4324" strokeWidth={5} strokeLinecap="round" />
      <rect x={-31} y={-24} width={62} height={46} rx={7} fill="#fff3d6" stroke="#8a5a33" strokeWidth={4} />
      <text y={9} textAnchor="middle" className="text-[32px] font-extrabold" fill={busy ? "#c2410c" : "#4b2f1a"}>
        {number}
      </text>
      <rect x={-22} y={13.5} width={44} height={4.5} rx={2.2} fill="#e4cfa2" />
      <rect x={-22} y={13.5} width={(44 * chance) / 5} height={4.5} rx={2.2} fill={busy ? "#c2410c" : "#8a5a33"} />
    </g>
  );
}
