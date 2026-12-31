"use client";

import { useCallback, useEffect, useMemo, useRef, type RefObject } from "react";

interface Transform {
  k: number;
  x: number;
  y: number;
  /** Where a map that is lower than the view rests: 0 in the middle, 1 at the top. */
  lift?: number;
  /** Room to the right of the map that it may move away from, in screen pixels. */
  aside?: number;
}

interface Place {
  x: number;
  y: number;
  name: string;
}

interface Options {
  width: number;
  height: number;
  /** Content point to centre on when the whole map would be too small to read. */
  focus: { x: number; y: number };
  /** Smallest scale at which labels are comfortable to read. */
  readableScale: number;
}

const DRAG_THRESHOLD = 6;
const EDGE = 24;
/** How far a lifted map goes past the top, where it shows only the sea. */
const LIFT_EDGE = 30;
/** Free space above and below places that are brought into view, enough for their name tags. */
const REVEAL_MARGIN = 26;
/** Half the width that every name tag takes on screen, measured in the font of the map. */
function tagReaches(places: Place[], svg: SVGSVGElement): Map<string, number> {
  const context = document.createElement("canvas").getContext("2d")!;
  context.font = `800 16px ${getComputedStyle(svg).fontFamily}`;
  // The tag adds 18 pixels around the name and is drawn at 0.85 of its size.
  return new Map(
    places.map(({ name }) => [name, ((context.measureText(name).width + 18) * 0.85) / 2 + 2]),
  );
}
/** How much smaller than the view the map may get to keep places clear of the buttons. */
const BESIDE_SCALE = 0.8;
/** Distance on the map between a place and its name tag, which grows with the zoom. */
const TAG_OFFSET = 28;
/** Space between the buttons in the bottom right corner and the places kept clear of them. */
const BUTTONS_MARGIN = 14;

/**
 * Pan and zoom for an SVG group. The transform is written straight to the DOM,
 * because re-rendering the whole board on every pointer move would be slow.
 */
export function usePanZoom(
  svgRef: RefObject<SVGSVGElement | null>,
  groupRef: RefObject<SVGGElement | null>,
  /** The buttons that cover the bottom right corner. */
  buttonsRef: RefObject<HTMLElement | null>,
  { width, height, focus, readableScale }: Options,
) {
  const transform = useRef<Transform>({ k: 1, x: 0, y: 0 });
  const size = useRef({ w: 0, h: 0 });
  const animation = useRef(0);
  /** True while the current gesture is a drag, so that its click is ignored. */
  const dragged = useRef(false);

  const fitScale = useCallback(
    () => Math.min(size.current.w / width, size.current.h / height),
    [width, height],
  );

  /** The nearest position that the map can take. */
  const settle = useCallback(
    (next: Transform): Transform => {
      const { w, h } = size.current;
      const fit = fitScale();
      const lift = next.lift ?? transform.current.lift ?? 0;
      const aside = next.aside ?? transform.current.aside ?? 0;
      const smallest = aside > 0 ? fit * BESIDE_SCALE : fit;
      const k = Math.min(Math.max(next.k, smallest), Math.max(fit * 3, 1.8));
      const between = (value: number, most: number, least: number) =>
        Math.min(most, Math.max(least, value));
      const [spareX, spareY] = [w - width * k, h - height * k];
      const x =
        spareX >= 0
          ? between(next.x, spareX / 2, Math.min(spareX / 2, spareX - aside))
          : between(next.x, EDGE, spareX - Math.max(EDGE, aside));
      const y =
        spareY >= 0
          ? (spareY / 2) * (1 - lift) - LIFT_EDGE * lift
          : between(next.y, EDGE, spareY - EDGE);
      return { k, x, y, lift, aside };
    },
    [fitScale, height, width],
  );

  const apply = useCallback(
    (next: Transform) => {
      transform.current = settle(next);
      const { k, x, y } = transform.current;
      groupRef.current?.setAttribute("transform", `translate(${x} ${y}) scale(${k})`);
      // Labels grow a little when the map is small, up to where they would collide.
      svgRef.current?.style.setProperty(
        "--label-size",
        `${Math.min(18, Math.max(16, 11 / k)).toFixed(1)}px`,
      );
      svgRef.current?.style.setProperty("--tag-scale", (0.85 / k).toFixed(3));
    },
    [groupRef, settle, svgRef],
  );

  const zoomAt = useCallback(
    (px: number, py: number, factor: number) => {
      const { k, x, y } = transform.current;
      const limit = Math.max(fitScale() * 3, 1.8);
      const next = Math.min(Math.max(k * factor, Math.min(k, fitScale())), limit);
      apply({ k: next, x: px - ((px - x) * next) / k, y: py - ((py - y) * next) / k });
    },
    [apply, fitScale],
  );

  const glideTo = useCallback(
    ({ lift = 0, aside = 0, ...position }: Transform) => {
      const target = { ...position, lift, aside };
      cancelAnimationFrame(animation.current);
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return apply(target);
      const from = transform.current;
      const started = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - started) / 220);
        const ease = 1 - (1 - t) ** 3;
        const mix = (a: number, b: number) => a + (b - a) * ease;
        apply({
          k: mix(from.k, target.k),
          x: mix(from.x, target.x),
          y: mix(from.y, target.y),
          lift: mix(from.lift ?? 0, target.lift),
          aside: mix(from.aside ?? 0, target.aside),
        });
        if (t < 1) animation.current = requestAnimationFrame(step);
      };
      animation.current = requestAnimationFrame(step);
    },
    [apply],
  );

  const centred = useCallback((k: number, point: { x: number; y: number }): Transform => {
    const { w, h } = size.current;
    return { k, x: w / 2 - point.x * k, y: h / 2 - point.y * k };
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    let placed = false;
    const observer = new ResizeObserver(([entry]) => {
      const { width: w, height: h } = entry!.contentRect;
      if (w === 0 || h === 0) return;
      const { k, x, y } = transform.current;
      const middle = { x: (size.current.w / 2 - x) / k, y: (size.current.h / 2 - y) / k };
      size.current = { w, h };
      if (placed) return apply(centred(k, middle));
      placed = true;
      const fit = fitScale();
      apply(fit >= readableScale ? centred(fit, focus) : centred(readableScale, focus));
    });
    observer.observe(svg);

    const pointers = new Map<number, { x: number; y: number }>();
    let start = { x: 0, y: 0 };
    const local = (event: PointerEvent | WheelEvent) => {
      const box = svg.getBoundingClientRect();
      return { x: event.clientX - box.left, y: event.clientY - box.top };
    };

    const down = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      cancelAnimationFrame(animation.current);
      const point = local(event);
      pointers.set(event.pointerId, point);
      if (pointers.size === 1) {
        start = point;
        dragged.current = false;
      } else {
        dragged.current = true;
        svg.dataset.moving = "";
      }
    };
    const move = (event: PointerEvent) => {
      const before = pointers.get(event.pointerId);
      if (!before) return;
      const point = local(event);
      if (!dragged.current) {
        if (Math.hypot(point.x - start.x, point.y - start.y) < DRAG_THRESHOLD) return;
        dragged.current = true;
        // Lets the styles pause the movement in the city.
        svg.dataset.moving = "";
        // Capture only once it is a drag; earlier it would swallow clicks.
        svg.setPointerCapture(event.pointerId);
      }
      const other = [...pointers].find(([id]) => id !== event.pointerId)?.[1];
      pointers.set(event.pointerId, point);
      const { k, x, y } = transform.current;
      if (!other) return apply({ k, x: x + point.x - before.x, y: y + point.y - before.y });

      const spread = (p: { x: number; y: number }) => Math.hypot(p.x - other.x, p.y - other.y);
      const middle = { x: (point.x + other.x) / 2, y: (point.y + other.y) / 2 };
      zoomAt(middle.x, middle.y, spread(point) / Math.max(1, spread(before)));
      const moved = transform.current;
      apply({
        k: moved.k,
        x: moved.x + (point.x - before.x) / 2,
        y: moved.y + (point.y - before.y) / 2,
      });
    };
    const up = (event: PointerEvent) => {
      pointers.delete(event.pointerId);
      if (pointers.size === 0) delete svg.dataset.moving;
    };
    const wheel = (event: WheelEvent) => {
      event.preventDefault();
      cancelAnimationFrame(animation.current);
      const { x, y } = local(event);
      // Trackpad pinches arrive as small ctrl+wheel steps.
      zoomAt(x, y, Math.exp(-event.deltaY * (event.ctrlKey ? 0.012 : 0.0016)));
    };

    svg.addEventListener("pointerdown", down);
    svg.addEventListener("pointermove", move);
    svg.addEventListener("pointerup", up);
    svg.addEventListener("pointercancel", up);
    svg.addEventListener("pointerleave", up);
    svg.addEventListener("wheel", wheel, { passive: false });
    return () => {
      observer.disconnect();
      cancelAnimationFrame(animation.current);
      svg.removeEventListener("pointerdown", down);
      svg.removeEventListener("pointermove", move);
      svg.removeEventListener("pointerup", up);
      svg.removeEventListener("pointercancel", up);
      svg.removeEventListener("pointerleave", up);
      svg.removeEventListener("wheel", wheel);
    };
  }, [apply, centred, fitScale, focus, readableScale, svgRef, zoomAt]);

  return useMemo(
    () => ({
      zoomBy(factor: number) {
        const { w, h } = size.current;
        const { k, x, y } = transform.current;
        glideTo(centred(k * factor, { x: (w / 2 - x) / k, y: (h / 2 - y) / k }));
      },
      showAll: () => glideTo(centred(fitScale(), { x: width / 2, y: height / 2 })),
      /** Moves the map only when one of these places cannot be seen well. */
      reveal(places: Place[]) {
        const { w, h } = size.current;
        if (w === 0 || places.length === 0 || !svgRef.current) return;
        const reaches = tagReaches(places, svgRef.current);
        const buttons = {
          width: (buttonsRef.current?.offsetWidth ?? 0) + BUTTONS_MARGIN,
          height: (buttonsRef.current?.offsetHeight ?? 0) + BUTTONS_MARGIN,
        };
        // A place that is framed right beside the buttons is clear of them, whatever the rounding.
        const [clearX, clearY] = [w - buttons.width + 0.5, h - buttons.height + 0.5];
        const marginY = (k: number) => REVEAL_MARGIN + TAG_OFFSET * k;
        const onScreen = ({ k, x, y }: Transform) =>
          places.map((p) => ({ px: p.x * k + x, py: p.y * k + y, mx: reaches.get(p.name)! }));
        const clearOfButtons = (at: Transform) =>
          onScreen(at).every(
            ({ px, py, mx }) => px + mx < clearX || py + marginY(at.k) < clearY,
          );
        const my = marginY(transform.current.k);
        const inSight = onScreen(transform.current).every(
          ({ px, py, mx }) => px > mx && px < w - mx && py > my && py < h - my,
        );
        if (inSight && clearOfButtons(transform.current)) return;

        const left = places.reduce((a, b) => (b.x < a.x ? b : a));
        const right = places.reduce((a, b) => (b.x > a.x ? b : a));
        const [leftReach, rightReach] = [reaches.get(left.name)!, reaches.get(right.name)!];
        const ys = places.map((p) => p.y);
        const [top, bottom] = [Math.min(...ys), Math.max(...ys)];
        /** Centres the places in this much of the view, from its top left corner. */
        const frame = (spaceX: number, spaceY: number, lift = 0, aside = 0): Transform => {
          const k = Math.min(
            Math.max(transform.current.k, readableScale),
            (spaceX - leftReach - rightReach) / Math.max(1, right.x - left.x),
            (spaceY - REVEAL_MARGIN * 2) / (bottom - top + TAG_OFFSET * 2),
          );
          return {
            k,
            x: (spaceX + leftReach - rightReach) / 2 - ((left.x + right.x) / 2) * k,
            y: spaceY / 2 - ((top + bottom) / 2) * k,
            lift,
            aside,
          };
        };
        const beside = frame(w - buttons.width, h, 0, buttons.width + rightReach);
        const above = frame(w, h - buttons.height, 1);
        glideTo(
          [frame(w, h), beside, above].find((target) => clearOfButtons(settle(target))) ?? above,
        );
      },
      wasDragged: () => dragged.current,
      /** Converts a screen position to map coordinates. */
      toMap(clientX: number, clientY: number) {
        const box = svgRef.current!.getBoundingClientRect();
        const { k, x, y } = transform.current;
        return { x: (clientX - box.left - x) / k, y: (clientY - box.top - y) / k, scale: k };
      },
    }),
    [buttonsRef, centred, fitScale, glideTo, height, readableScale, settle, svgRef, width],
  );
}
