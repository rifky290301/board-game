import { useEffect, type RefObject } from "react";

/** Enough for slow boats, and far less work than the 60 or 120 frames of a screen. */
const STEPS_PER_SECOND = 12;
/** Milliseconds between two looks for what moves on the screen. Looking is slow, and nothing here is fast. */
const LOOK_AGAIN = 1000;
/** Pixels around the map where things already move, so that they do not start in sight. */
const AROUND = 60;

/** What moves in the part of the sea that can be seen. */
function findMoving(sea: SVGGElement): Animation[] {
  const view = (sea.ownerSVGElement?.parentElement ?? sea).getBoundingClientRect();
  return sea.getAnimations({ subtree: true }).filter((animation) => {
    if (!(animation instanceof CSSAnimation) || !animation.animationName.startsWith("island-")) return false;
    const box = (animation.effect as KeyframeEffect).target!.getBoundingClientRect();
    return (
      box.right > view.left - AROUND &&
      box.left < view.right + AROUND &&
      box.bottom > view.top - AROUND &&
      box.top < view.bottom + AROUND
    );
  });
}

/** Moves the sea on, a few times per second. It waits while the map is dragged or out of sight. */
export function useSeaMotion(ref: RefObject<SVGGElement | null>) {
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let animations: Animation[] = [];
    let time = 0;
    let look = 0;
    let last = performance.now();
    const step = () => {
      const now = performance.now();
      const passed = now - last;
      last = now;
      const sea = ref.current;
      if (!sea || still.matches || document.hidden || sea.ownerSVGElement?.dataset.moving !== undefined) return;
      if (time >= look) {
        look = time + LOOK_AGAIN;
        animations = findMoving(sea);
      }
      // After a pause everything goes on from where it was.
      time += Math.min(passed, 200);
      for (const animation of animations) animation.currentTime = time;
    };
    const timer = setInterval(step, 1000 / STEPS_PER_SECOND);
    return () => clearInterval(timer);
  }, [ref]);
}
