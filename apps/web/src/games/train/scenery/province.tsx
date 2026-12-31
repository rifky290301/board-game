/** A province between the Java Sea and the Indian Ocean. Every map of one is drawn the same way. */

import { getMap, type MapId } from "@kj/game/train";
import { memo, type ReactNode } from "react";
import {
  CityGlow,
  Clouds,
  CoastLights,
  curve,
  DAY,
  Fields,
  FishingBoat,
  Island,
  NIGHT,
  Ships,
  Streets,
  TownPicture,
  Volcano,
  Waves,
  type Colors,
  type Point,
} from "./shared";
import { buildTown, type Town } from "./town";

type Field = [x: number, y: number, width: number, height: number];

interface ProvincePlan {
  id: MapId;
  /** The coasts from west to east, and what continues them past the borders on both sides. */
  northShore: Point[];
  northBeyond: [west: Point[], east: Point[]];
  southShore: Point[];
  southBeyond: [west: Point[], east: Point[]];
  /** From the northern coast to the southern one. */
  eastBorder: Point[];
  /** Whether the land ends at the eastern border, with sea behind it. */
  eastIsCoast?: boolean;
  /** The same for the western border. With both it is an island. */
  westIsCoast?: boolean;
  /** From the southern coast to the northern one. */
  westBorder: Point[];
  /** Larger islands, as closed shapes, and those of the neighbours. */
  isles?: Point[][];
  farIsles?: Point[][];
  /** Other land with places on it, so that it needs houses too. */
  townsBeyond?: Point[][];
  /** Whether land reaches into the north, so that the ships have to pass behind it. */
  shipsPassBehind?: boolean;
  highlands: string;
  /** The main river comes first. */
  rivers: Point[][];
  /** How many of the rivers also show on small pictures. */
  mainRivers: number;
  roads: Point[][];
  lakes: string[];
  volcanoes: [x: number, y: number, width: number, height: number, smoke?: boolean][];
  /** Where the other drawings stand; houses keep this far away. */
  sights: [x: number, y: number, room: number][];
  /** Fields inside the province, and outside it. */
  paddies: Field[];
  fields: Field[];
  /** Single trees outside the province. */
  trees: Point[];
  waves: Point[];
  islands: [x: number, y: number, size: number][];
  boats: Point[];
  clouds: [x: number, y: number, size: number, delay: number][];
  /** Places with tall buildings, and places with factories. */
  towers: string[];
  works: string[];
  /** The lights of the big cities. */
  glow: [x: number, y: number, reach: number][];
  /** Names on the sea, and names of the neighbours; those can be turned. */
  seas: [name: string, x: number, y: number][];
  neighbours: [name: string, x: number, y: number, turn?: number][];
  Sights: (props: { c: Colors; night: boolean }) => ReactNode;
}

/** Closer to a place than this there are houses, further away mostly trees. */
const TOWN_SIZE = 62;

export function drawProvince(plan: ProvincePlan) {
  const { northShore, southShore, eastBorder, westBorder, Sights } = plan;
  const north = [...plan.northBeyond[0], ...northShore];
  const south = [...plan.southBeyond[0], ...southShore];
  const outline = [...northShore, ...eastBorder, ...southShore.toReversed(), ...westBorder];
  const province = curve(outline, true);
  const northToEast = [...north, ...plan.northBeyond[1]];
  const southToEast = [...south, ...plan.southBeyond[1]];
  const coasts =
    plan.westIsCoast && plan.eastIsCoast
      ? [province.d]
      : plan.westIsCoast
        ? [curve([...northToEast.toReversed(), ...westBorder.toReversed(), ...southToEast]).d]
        : plan.eastIsCoast
          ? [curve([...north, ...eastBorder, ...south.toReversed()]).d]
          : [curve(northToEast).d, curve(southToEast).d];
  const coast = coasts.join("");
  const townsBeyond = plan.townsBeyond ?? [];
  const isles = (plan.isles ?? []).map((points) => curve(points, true).d).join("");
  const farIsles = (plan.farIsles ?? []).map((points) => curve(points, true).d).join("");
  // Everything that is not land.
  const sea = plan.eastIsCoast || plan.westIsCoast
    ? `M-1200 -1000H2400V2000H-1200Z${coast}Z${farIsles}`
    : `${coasts[0]}V-1000H-1200Z${coasts[1]}V2000H-1200Z${farIsles}`;
  const rivers = plan.rivers.map((points) => curve(points));
  const roads = plan.roads.map((points) => curve(points));

  let town: Town | null = null;
  const getTown = () =>
    (town ??= buildTown({
      map: getMap(plan.id),
      outline,
      isles: townsBeyond,
      edge: [province, ...townsBeyond.map((points) => curve(points, true))].flatMap((c) => c.samples),
      lanes: [...rivers, ...roads].flatMap((c) => c.samples),
      sights: [
        ...plan.volcanoes.map(([x, y, w, h]) => [x, y - h / 2, w * 0.55] as const),
        ...plan.sights,
      ],
      towers: new Set(plan.towers),
      works: new Set(plan.works),
      reach: 78,
      mix: (_, distance) => (distance < TOWN_SIZE ? [0.18, 0.92] : [0.34, 0.42]),
    }));

  function Water({ c, wide }: { c: Colors; wide: number }) {
    return (
      <>
        <path d={sea} fill={c.sea} fillRule="evenodd" />
        <path d={`${coast}${isles}${farIsles}`} fill="none" stroke={c.shallow} strokeWidth={wide} />
        {isles && <path d={isles} fill={c.city} />}
      </>
    );
  }

  /** Only land and water, for pictures that are too small for houses. */
  function Outline({ night }: { night: boolean }) {
    const c = night ? NIGHT : DAY;
    return (
      <g aria-hidden>
        <rect x={-1200} y={-1000} width={3600} height={3000} fill={c.land} />
        <Water c={c} wide={36} />
        <path d={province.d} fill={c.city} />
        <path d={plan.highlands} fill={c.park} />
        <g fill="none" stroke={c.river} strokeWidth={14}>
          {rivers.slice(0, plan.mainRivers).map(({ d }) => (
            <path key={d} d={d} />
          ))}
        </g>
      </g>
    );
  }

  const Scene = memo(function ProvinceScene({ night }: { night: boolean }) {
    const c = night ? NIGHT : DAY;
    return (
      <g aria-hidden strokeLinejoin="round" strokeLinecap="round">
        <rect x={-1200} y={-1000} width={3600} height={3000} fill={c.land} />
        <Fields c={c} fields={plan.fields} trees={plan.trees} />
        <Water c={c} wide={26} />
        <path d={province.d} fill={c.city} />
        <Streets id="province-shape" shape={province.d} c={c} />
        <path d={plan.highlands} fill={c.park} opacity={0.6} />
        <Fields c={c} fields={plan.paddies} trees={[]} furrow={c.city} />
        {night && <CityGlow at={plan.glow} />}
        <g fill="none" stroke={c.river}>
          {rivers.map(({ d }, i) => (
            <path key={d} d={d} strokeWidth={i === 0 ? 9 : 6} />
          ))}
        </g>
        <g fill={c.river} stroke={c.shallow} strokeWidth={2}>
          {plan.lakes.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
        <path d={`${coast}${isles}${farIsles}`} fill="none" stroke={c.sand} strokeWidth={5} />
        {roads.map(({ d }) => (
          <g key={d} fill="none">
            <path d={d} stroke={c.roadEdge} strokeWidth={7} />
            <path d={d} stroke={c.road} strokeWidth={4.4} />
            {night && (
              <path d={d} stroke="#ffd27a" strokeWidth={2} strokeDasharray="0.1 15" opacity={0.75} />
            )}
          </g>
        ))}

        <Waves c={c} at={plan.waves} />
        {night && <CoastLights d={coast} />}
        {plan.islands.map(([x, y, size]) => (
          <Island key={x} c={c} x={x} y={y} size={size} />
        ))}
        {plan.shipsPassBehind ? (
          <>
            <clipPath id="open-sea">
              <path d={sea} clipRule="evenodd" />
            </clipPath>
            <g clipPath="url(#open-sea)">
              <Ships c={c} night={night} />
            </g>
          </>
        ) : (
          <Ships c={c} night={night} />
        )}
        {plan.boats.map(([x, y]) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <FishingBoat c={c} night={night} />
          </g>
        ))}

        {plan.volcanoes.map(([x, y, width, height, smoke]) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <Volcano c={c} night={night} width={width} height={height} smoke={smoke} />
          </g>
        ))}
        <TownPicture town={getTown()} c={c} night={night} />
        <Sights c={c} night={night} />

        <g fontSize={15} fontWeight={600} textAnchor="middle" fill={c.landText}>
          <g fill={c.seaText} fontStyle="italic">
            {plan.seas.map(([name, x, y]) => (
              <text key={name} x={x} y={y}>
                {name}
              </text>
            ))}
          </g>
          {plan.neighbours.map(([name, x, y, turn = 0]) => (
            <text key={name} transform={`translate(${x} ${y})${turn ? ` rotate(${turn})` : ""}`}>
              {name}
            </text>
          ))}
        </g>
        {!night && <Clouds at={plan.clouds} />}
      </g>
    );
  });

  return { Scene, Outline };
}
