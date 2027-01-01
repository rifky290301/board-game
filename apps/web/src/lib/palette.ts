/** One line colour per seat, chosen to stay apart from the route colours. */
export const PLAYER_COLORS = ["#d4166c", "#008577", "#3a3fb8", "#9c540c", "#6f9a08", "#1187c9"] as const;

export function playerColor(color: number): string {
  return PLAYER_COLORS[color % PLAYER_COLORS.length]!;
}

/** The same colour for thin lines and dots on a panel: lighter in the dark, to stay visible. */
export function playerLine(color: number): string {
  return `color-mix(in oklab, ${playerColor(color)}, #fff var(--lift))`;
}
