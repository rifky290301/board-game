import type { MapId } from "@kj/game";
import { JabarOutline, JabarScene } from "./jabar";
import { JakartaOutline, JakartaScene } from "./jakarta";
import { JatengOutline, JatengScene } from "./jateng";

const SCENES = { jakarta: JakartaScene, jabar: JabarScene, jateng: JatengScene };
const OUTLINES = { jakarta: JakartaOutline, jabar: JabarOutline, jateng: JatengOutline };

/** The picture below the routes. */
export function MapScene({ mapId, night }: { mapId: MapId; night: boolean }) {
  const Scene = SCENES[mapId];
  return <Scene night={night} />;
}

/** Only land and water, for pictures that are too small for houses. */
export function MapOutline({ mapId, night }: { mapId: MapId; night: boolean }) {
  const Outline = OUTLINES[mapId];
  return <Outline night={night} />;
}
