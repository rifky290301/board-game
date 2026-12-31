import type { Card, RouteColor } from "@kj/game";

interface Paint {
  fill: string;
  /** Outline, darker than the fill so that yellow and white stay visible. */
  edge: string;
  /** Text and symbols on top of the fill. */
  ink: string;
}

export const ROUTE_PAINT: Record<RouteColor, Paint> = {
  red: { fill: "#e5383b", edge: "#b3191f", ink: "#ffffff" },
  orange: { fill: "#f58220", edge: "#bd5a06", ink: "#3a1c00" },
  yellow: { fill: "#fccf14", edge: "#b08900", ink: "#3d3000" },
  green: { fill: "#2fa84f", edge: "#1b7434", ink: "#ffffff" },
  blue: { fill: "#2d8ae0", edge: "#165fa6", ink: "#ffffff" },
  purple: { fill: "#9355cf", edge: "#6a30a3", ink: "#ffffff" },
  black: { fill: "#30363f", edge: "#12161c", ink: "#ffffff" },
  white: { fill: "#ffffff", edge: "#7d8b9a", ink: "#3f4b58" },
  any: { fill: "#c3ccd6", edge: "#8896a5", ink: "#3f4b58" },
};

export function cardPaint(card: Card): Paint {
  return card === "loco" ? { fill: "#10264f", edge: "#0a1a38", ink: "#ffffff" } : ROUTE_PAINT[card];
}

/** One line colour per seat, chosen to stay apart from the route colours. */
export const PLAYER_COLORS = ["#d4166c", "#008577", "#3a3fb8", "#9c540c", "#6f9a08"] as const;

export function playerColor(color: number): string {
  return PLAYER_COLORS[color % PLAYER_COLORS.length]!;
}

/** Symbols, drawn in a 10 x 10 box, so that nobody has to rely on colour alone. */
export const SYMBOL_PATHS: Record<Exclude<RouteColor, "any">, string> = {
  red: "M5 1a4 4 0 1 1 0 8a4 4 0 0 1 0-8z",
  orange: "M5 .8 9.4 8.8H.6z",
  yellow: "M5 .4 6.4 3.6 9.8 3.9 7.2 6.2 8 9.6 5 7.8 2 9.6 2.8 6.2 .2 3.9 3.6 3.6z",
  green: "M1.4 1.4h7.2v7.2H1.4z",
  blue: "M5 .2 9.8 5 5 9.8 .2 5z",
  purple: "M3.6 .8h2.8v2.8h2.8v2.8H6.4v2.8H3.6V6.4H.8V3.6h2.8z",
  black: "M2.7 1h4.6L9.6 5 7.3 9H2.7L.4 5z",
  white: "M5 .8a4.2 4.2 0 1 1 0 8.4a4.2 4.2 0 0 1 0-8.4zM5 3a2 2 0 1 0 0 4a2 2 0 0 0 0-4z",
};
