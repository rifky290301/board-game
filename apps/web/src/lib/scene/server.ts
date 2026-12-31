import { cookies } from "next/headers";
import { DEFAULT_SCENE, isScene, SCENE_COOKIE, type Scene } from "./config";

/** The saved choice, so that the first page already shows the right map. */
export async function requestScene(): Promise<Scene> {
  const saved = (await cookies()).get(SCENE_COOKIE)?.value;
  return isScene(saved) ? saved : DEFAULT_SCENE;
}
