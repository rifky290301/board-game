"use client";

import { MAP_CHOICES, sampleLand, type MapChoice, type MapId } from "@kj/game/island";
import { ShuffleIcon } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useI18n } from "@/lib/i18n";
import { useScene } from "@/lib/scene";
import { GROUND } from "./art/terrain";
import { geometryOf, TILE_SHAPE } from "./geometry";

/** The shapes of the island. Without `onChange` it only shows the chosen one. */
export function MapPicker({ value, onChange }: { value: MapChoice; onChange: ((map: MapChoice) => void) | null }) {
  const { t } = useI18n();
  const { title, names, notes } = t.island.maps;
  return (
    <>
      {onChange ? (
        <ToggleGroup
          aria-label={title}
          variant="outline"
          spacing={1}
          className="grid w-full grid-cols-2"
          value={[value]}
          onValueChange={([next]) => {
            const map = MAP_CHOICES.find((choice) => choice === next);
            if (map) onChange(map);
          }}
        >
          {MAP_CHOICES.map((map) => (
            <ToggleGroupItem
              key={map}
              value={map}
              // The last one, left to chance, gets the whole row.
              className="h-auto min-w-0 justify-start gap-2 bg-card p-1 text-left font-bold last:odd:col-span-2 aria-pressed:bg-primary aria-pressed:text-primary-foreground"
            >
              <Picture map={map} />
              {names[map]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      ) : (
        <div className="flex items-center gap-3 font-bold">
          <Picture map={value} />
          {names[value]}
        </div>
      )}
      <p className="text-sm text-pretty text-muted-foreground">{notes[value]}</p>
    </>
  );
}

function Picture({ map }: { map: MapChoice }) {
  const { scene } = useScene();
  return (
    <span className="block h-12 w-14 shrink-0">
      {map === "random" ? (
        <span data-scene={scene} className="grid size-full place-items-center rounded-md bg-(--sea) text-foreground">
          <ShuffleIcon className="size-6" />
        </span>
      ) : (
        <MapThumbnail map={map} />
      )}
    </span>
  );
}

/** Only the land of a map. It fills its box. */
export function MapThumbnail({ map }: { map: MapId }) {
  const { scene } = useScene();
  const { width, height, coast, tiles } = geometryOf(map);
  return (
    <svg
      data-scene={scene}
      viewBox={`60 60 ${width - 120} ${height - 120}`}
      // Buttons resize every picture inside them that has no `size-` of its own.
      className="size-full rounded-md bg-(--sea)"
      aria-hidden
    >
      <path d={coast} fill="#ecd9a0" fillRule="evenodd" stroke="#ecd9a0" strokeWidth={44} strokeLinejoin="round" />
      {sampleLand(map).terrain.map((terrain, id) => (
        <path
          key={id}
          d={TILE_SHAPE}
          transform={`translate(${tiles[id]!.x} ${tiles[id]!.y})`}
          fill={GROUND[terrain]}
          stroke="#ecd9a0"
          strokeWidth={8}
        />
      ))}
    </svg>
  );
}
