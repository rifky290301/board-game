"use client";

import { MAP_IDS, sampleLand, type IslandSettings, type MapId } from "@kj/game/island";
import { useMemo } from "react";
import { useI18n } from "@/lib/i18n";
import { useScene } from "@/lib/scene";
import { IslandArt } from "./art/island";
import { geometryOf } from "./geometry";
import { MapPicker, MapThumbnail } from "./map-picker";

interface Props {
  settings: IslandSettings;
  onChange: (settings: IslandSettings) => void;
}

export function MapChoice({ settings, onChange }: Props) {
  const { t } = useI18n();
  return (
    <section className="flex flex-col gap-1.5">
      <h2 className="text-sm font-semibold">{t.island.maps.title}</h2>
      <MapPicker value={settings.map} onChange={(map) => onChange({ ...settings, map })} />
    </section>
  );
}

/** One of the many islands that you can land on, in the chosen shape. */
export function Showcase({ settings: { map } }: Pick<Props, "settings">) {
  const { scene } = useScene();
  return (
    <div data-scene={scene} className="h-full overflow-hidden bg-(--sea) p-3 lg:p-6">
      {map === "random" ? <EveryShape /> : <Island key={map} map={map} night={scene === "night"} />}
    </div>
  );
}

function Island({ map, night }: { map: MapId; night: boolean }) {
  const land = useMemo(() => sampleLand(map), [map]);
  const { width, height } = geometryOf(map);
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="size-full overflow-visible" aria-hidden>
      <IslandArt land={land} night={night} />
    </svg>
  );
}

/** Where chance can take you. */
function EveryShape() {
  return (
    <div className="mx-auto grid size-full max-w-4xl grid-cols-2 grid-rows-2 gap-3 lg:gap-6">
      {MAP_IDS.map((map) => (
        <div key={map} className="min-h-0">
          <MapThumbnail map={map} />
        </div>
      ))}
    </div>
  );
}
