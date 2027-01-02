export const EASING = "cubic-bezier(.4,.1,.25,1)";
/** How long it takes a card to turn over. */
export const TURN_MS = 320;
/** Between cards that lie open together, and between them and what is around them. */
export const GAP = 6;
/** The height of a card for its width. */
export const ASPECT = 7 / 5;

/** The top left corner and the width of a card, in pixels. */
export interface Box {
  x: number;
  y: number;
  width: number;
}

export const boxOf = ({ left, top, width }: DOMRect): Box => ({ x: left, y: top, width });

/** A card in the middle of something that has another shape. */
export const centredIn = ({ left, top, width, height }: DOMRect, size = height / ASPECT): Box => ({
  x: left + (width - size) / 2,
  y: top + (height - size * ASPECT) / 2,
  width: size,
});

/** Puts a card that is `full` pixels wide, and lies in the corner of the screen, in this place. */
export const placeIn = ({ x, y, width }: Box, full: number) => `translate(${x}px, ${y}px) scale(${width / full})`;

/** Whether the player asked their device for less motion. */
export const isCalm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Starts animations that can all be stopped together. */
export function animator() {
  const running: Animation[] = [];
  const animate = (target: Element, frames: Keyframe[], options: KeyframeAnimationOptions) => {
    running.push(target.animate(frames, options));
  };
  return {
    animate,
    /** For what is still on its way. */
    hide(target: Element | null | undefined, duration: number) {
      if (target) animate(target, [{ opacity: 0 }, { opacity: 0 }], { duration });
    },
    stop: () => running.forEach((animation) => animation.cancel()),
  };
}
