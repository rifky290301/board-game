"use client";

import { sampleLand } from "@kj/game/island";
import { useScene } from "@/lib/scene";
import { IslandArt } from "./art/island";
import { MAP_HEIGHT, MAP_WIDTH } from "./geometry";

const LAND = sampleLand();

/** One of the many islands that you can land on. */
export function Showcase() {
  const { scene } = useScene();
  return (
    <div data-scene={scene} className="h-full bg-(--sea) p-3 lg:p-6">
      <svg viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} className="size-full" aria-hidden>
        <IslandArt land={LAND} night={scene === "night"} />
      </svg>
    </div>
  );
}
