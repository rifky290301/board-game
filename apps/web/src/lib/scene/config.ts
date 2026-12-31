/** How the map looks: a plain transit map, or a picture of the city by day or by night. */
export const SCENES = ["transit", "day", "night"] as const;
export type Scene = (typeof SCENES)[number];
export const DEFAULT_SCENE: Scene = "day";
export const SCENE_COOKIE = "scene";
/** On the page while it is night, so that everything around the map is dark as well. */
export const DARK_CLASS = "dark";

export function isScene(value: string | undefined): value is Scene {
  return SCENES.some((scene) => scene === value);
}
