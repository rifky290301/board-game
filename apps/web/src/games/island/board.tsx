"use client";

import type { SeatView } from "@kj/game";
import type { GameView } from "@kj/game/island";
import { MaximizeIcon, MinusIcon, PlusIcon } from "lucide-react";
import { memo, useRef, type KeyboardEvent, type ReactNode } from "react";
import { usePanZoom } from "@/hooks/use-pan-zoom";
import { useI18n } from "@/lib/i18n";
import { playerColor } from "@/lib/palette";
import { useScene } from "@/lib/scene";
import { IslandArt } from "./art/island";
import { BoarsArt, RoadArt, TownArt, VillageArt } from "./art/pieces";
import { MAP_HEIGHT, MAP_WIDTH, pathLine, SPOT_POINTS, TILE_POINTS, TILE_SHAPE } from "./geometry";

/** Places that the player can choose now. */
export interface Targets {
  kind: "spot" | "path" | "tile";
  ids: readonly number[];
  label: string;
  onPick: (id: number) => void;
}

const PAN_ZOOM = {
  width: MAP_WIDTH,
  height: MAP_HEIGHT,
  focus: { x: MAP_WIDTH / 2, y: MAP_HEIGHT / 2 },
  readableScale: 0.42,
};
/** How far a road stays away from the villages at its ends. */
const ROAD_GAP = 24;

const StillIsland = memo(IslandArt);

export function Board({
  view,
  seats,
  targets,
  chosenSpot,
}: {
  view: GameView;
  seats: SeatView[];
  targets: Targets | null;
  /** Where the player is about to settle. */
  chosenSpot: number | null;
}) {
  const { t } = useI18n();
  const { scene } = useScene();
  const svgRef = useRef<SVGSVGElement>(null);
  const groupRef = useRef<SVGGElement>(null);
  const buttonsRef = useRef<HTMLDivElement>(null);
  const panZoom = usePanZoom(svgRef, groupRef, buttonsRef, PAN_ZOOM);

  const colorOf = (player: number) => playerColor(seats[player]!.color);
  const rolled = view.dice && view.dice[0] + view.dice[1];
  const herd = TILE_POINTS[view.boars]!;
  const last = view.log.at(-1);
  const rained = last?.type === "playCard" ? last.tile : null;
  const pick = (id: number) => {
    if (!panZoom.wasDragged()) targets?.onPick(id);
  };

  return (
    <div data-scene={scene} className="relative size-full overflow-hidden bg-(--sea)">
      <svg ref={svgRef} className="size-full touch-none select-none" role="group" aria-label={t.island.map.label}>
        <g ref={groupRef}>
          <StillIsland land={view.land} night={scene === "night"} />
          {view.land.numbers.map(
            (number, id) =>
              number === rolled &&
              id !== view.boars && (
                <path
                  key={`${view.turn}-${id}`}
                  d={TILE_SHAPE}
                  transform={`translate(${TILE_POINTS[id]!.x} ${TILE_POINTS[id]!.y}) scale(.93)`}
                  fill="none"
                  stroke="var(--aura)"
                  strokeWidth={9}
                  strokeLinejoin="round"
                  className="animate-glow"
                />
              ),
          )}
          {rained !== null && (
            <path
              key={`rain-${last!.seq}`}
              d={TILE_SHAPE}
              transform={`translate(${TILE_POINTS[rained]!.x} ${TILE_POINTS[rained]!.y}) scale(.93)`}
              fill="#4c8fd6"
              fillOpacity={0.3}
              stroke="#bfe0ff"
              strokeWidth={9}
              strokeLinejoin="round"
              className="animate-glow"
            />
          )}
          {view.roads.map(
            (owner, id) => owner !== null && <RoadArt key={id} line={pathLine(id, ROAD_GAP)} color={colorOf(owner)} />,
          )}
          <g className="transition-transform duration-500" style={{ transform: `translate(${herd.x}px, ${herd.y - 26}px)` }}>
            <BoarsArt />
          </g>
          {view.buildings.map((building, id) => {
            if (!building) return null;
            const Art = building.town ? TownArt : VillageArt;
            return (
              <g key={id} transform={`translate(${SPOT_POINTS[id]!.x} ${SPOT_POINTS[id]!.y}) scale(1.15)`}>
                <Art color={colorOf(building.player)} />
              </g>
            );
          })}
          {chosenSpot !== null && (
            <g transform={`translate(${SPOT_POINTS[chosenSpot]!.x} ${SPOT_POINTS[chosenSpot]!.y}) scale(1.15)`} opacity={0.85}>
              <VillageArt color={colorOf(view.you.index)} />
            </g>
          )}
          {targets?.ids.map((id, i) => (
            <Target key={`${targets.kind}-${id}`} label={`${targets.label} ${i + 1}`} onPick={() => pick(id)}>
              {targets.kind === "spot" && (
                <g transform={`translate(${SPOT_POINTS[id]!.x} ${SPOT_POINTS[id]!.y})`}>
                  <circle r={46} fill="transparent" />
                  <circle r={19} fill="#fff" stroke="var(--aura)" strokeWidth={8} className="group-hover:fill-(--aura)" />
                </g>
              )}
              {targets.kind === "path" && (
                <>
                  <path d={pathLine(id, 20)} stroke="transparent" strokeWidth={56} />
                  <path d={pathLine(id, 28)} stroke="var(--aura)" strokeWidth={22} strokeLinecap="round" />
                  <path d={pathLine(id, 28)} stroke="#fff" strokeWidth={10} strokeLinecap="round" className="group-hover:stroke-(--aura)" />
                </>
              )}
              {targets.kind === "tile" && (
                <path
                  d={TILE_SHAPE}
                  transform={`translate(${TILE_POINTS[id]!.x} ${TILE_POINTS[id]!.y}) scale(.9)`}
                  fill="transparent"
                  stroke="var(--aura)"
                  strokeWidth={6}
                  strokeDasharray="16 10"
                  className="group-hover:fill-white/35"
                />
              )}
            </Target>
          ))}
        </g>
      </svg>
      <div ref={buttonsRef} className="absolute right-2.5 bottom-2.5 flex flex-col overflow-hidden rounded-lg border bg-card shadow-sm">
        <MapButton label={t.island.map.zoomIn} onClick={() => panZoom.zoomBy(1.4)}>
          <PlusIcon className="size-4.5" />
        </MapButton>
        <MapButton label={t.island.map.zoomOut} onClick={() => panZoom.zoomBy(1 / 1.4)}>
          <MinusIcon className="size-4.5" />
        </MapButton>
        <MapButton label={t.island.map.showAll} onClick={panZoom.showAll}>
          <MaximizeIcon className="size-4" />
        </MapButton>
      </div>
    </div>
  );
}

function Target({ label, onPick, children }: { label: string; onPick: () => void; children: ReactNode }) {
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    onPick();
  };
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={label}
      onClick={onPick}
      onKeyDown={onKeyDown}
      className="group cursor-pointer outline-none focus-visible:[filter:drop-shadow(0_0_7px_var(--ring))]"
    >
      {children}
    </g>
  );
}

function MapButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="grid size-10 place-items-center outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset"
    >
      {children}
    </button>
  );
}
