"use client";

import { getMap, MAP_IDS, type MapId } from "@kj/game/train";
import { MapOutline } from "./scenery";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useI18n } from "@/lib/i18n";
import { OPEN_ROUTE_PAINT } from "./palette";
import { useScene } from "@/lib/scene";

/** The maps with a small picture of each. Without `onChange` it only shows the chosen one. */
export function MapPicker({
  value,
  onChange,
}: {
  value: MapId;
  onChange: ((mapId: MapId) => void) | null;
}) {
  const { t } = useI18n();
  if (!onChange) {
    return (
      <div className="flex items-center gap-3 font-bold">
        <span className="block h-12 w-16">
          <MapThumbnail mapId={value} />
        </span>
        {t.train.maps[value].name}
      </div>
    );
  }
  return (
    <ToggleGroup
      aria-label={t.train.maps.title}
      variant="outline"
      spacing={1}
      className="grid w-full grid-cols-2"
      value={[value]}
      onValueChange={([next]) => {
        const mapId = MAP_IDS.find((id) => id === next);
        if (mapId) onChange(mapId);
      }}
    >
      {MAP_IDS.map((mapId) => (
        <ToggleGroupItem
          key={mapId}
          value={mapId}
          // An odd map out at the end gets the whole row.
          className="h-auto min-w-0 justify-start gap-1.5 bg-card p-1 text-left font-bold last:odd:col-span-2 sm:gap-2 aria-pressed:bg-primary aria-pressed:text-primary-foreground"
        >
          <span className="block h-12 w-14 shrink-0 sm:w-16">
            <MapThumbnail mapId={mapId} />
          </span>
          {t.train.maps[mapId].name}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

/** Fills its box. The sea and the neighbours go on past the edges of the map. */
export function MapThumbnail({ mapId }: { mapId: MapId }) {
  const { scene } = useScene();
  const map = getMap(mapId);
  return (
    <svg
      viewBox={`0 0 ${map.width} ${map.height}`}
      // Buttons resize every picture inside them that has no `size-` of its own.
      className="size-full rounded-md"
      data-map={mapId}
      aria-hidden
    >
      <MapOutline mapId={mapId} night={scene === "night"} />
      <g strokeWidth={20} strokeLinecap="round">
        {map.routes
          .filter((route) => route.lane < 1)
          .map((route) => {
            const a = map.city.get(route.a)!;
            const b = map.city.get(route.b)!;
            const { fill } = OPEN_ROUTE_PAINT[scene][route.color];
            return <line key={route.id} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={fill} />;
          })}
      </g>
    </svg>
  );
}
