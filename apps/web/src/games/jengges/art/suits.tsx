import type { Suit } from "@kj/game/jengges";

/** Each of them fills a box of 24 x 24. */
const SHAPES: Record<Suit, string> = {
  heart: "M12 21.5C5.5 16.4 2 12.9 2 8.6 2 5.4 4.4 3 7.3 3c1.9 0 3.7 1 4.7 2.7C13 4 14.8 3 16.7 3 19.6 3 22 5.4 22 8.6c0 4.3-3.5 7.8-10 12.9Z",
  diamond: "M12 1.5 20.5 12 12 22.5 3.5 12Z",
  spade: "M12 2c5.8 5.2 9.5 8.3 9.5 12 0 2.8-2.1 4.7-4.5 4.7-1.5 0-2.8-.6-3.7-1.8.2 2.1 1 3.7 2.5 5.1H8.2c1.5-1.4 2.3-3 2.5-5.1-.9 1.2-2.2 1.8-3.7 1.8-2.4 0-4.5-1.9-4.5-4.7C2.5 10.3 6.2 7.2 12 2Z",
  club: "M12 2a4.7 4.7 0 0 1 4.1 7 4.8 4.8 0 1 1-2.8 8.1c.2 2 1 3.5 2.5 4.9H8.2c1.5-1.4 2.3-2.9 2.5-4.9A4.8 4.8 0 1 1 7.9 9 4.7 4.7 0 0 1 12 2Z",
};

export const RED = "#c3272f";
export const INK = "#1b2340";
export const suitColor = (suit: Suit) => (suit === "heart" || suit === "diamond" ? RED : INK);

/** One sign of a suit, `size` wide, with its middle at this point. */
export function SuitSign({ suit, x, y, size, flipped = false }: { suit: Suit; x: number; y: number; size: number; flipped?: boolean }) {
  return (
    <path
      d={SHAPES[suit]}
      fill={suitColor(suit)}
      transform={`translate(${x} ${y})${flipped ? " rotate(180)" : ""} scale(${size / 24}) translate(-12 -12)`}
    />
  );
}
