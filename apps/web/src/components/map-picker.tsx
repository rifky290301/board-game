"use client";

import { getMap, MAP_IDS, type MapId } from "@kj/game";
import { MapOutline } from "@/components/game/scenery";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useI18n } from "@/lib/i18n";
import { OPEN_ROUTE_PAINT } from "@/lib/palette";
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
        <Thumbnail mapId={value} />
        {t.maps[value].name}
      </div>
    );
  }
  return (
    <ToggleGroup
      aria-label={t.maps.title}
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
          className="h-auto justify-start gap-2.5 bg-card p-1.5 text-left font-bold aria-pressed:bg-primary aria-pressed:text-primary-foreground"
        >
          <Thumbnail mapId={mapId} />
          {t.maps[mapId].name}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

function Thumbnail({ mapId }: { mapId: MapId }) {
  const { scene } = useScene();
  const map = getMap(mapId);
  return (
    <svg
      viewBox={`0 0 ${map.width} ${map.height}`}
      preserveAspectRatio="xMidYMid slice"
      // Buttons resize every picture inside them that has no `size-` of its own.
      className="size-12 shrink-0 rounded-md"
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
