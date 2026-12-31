/** How the game looks: the city by day, or by night with everything around the map dark. */
export const SCENES = ["day", "night"] as const;
export type Scene = (typeof SCENES)[number];
export const DEFAULT_SCENE: Scene = "day";
export const SCENE_COOKIE = "scene";
/** On the page while it is night, so that everything around the map is dark as well. */
export const DARK_CLASS = "dark";

export function isScene(value: string | undefined): value is Scene {
  return SCENES.some((scene) => scene === value);
}
