import type { CSSProperties, ReactNode } from "react";
import "./sea.css";

/** Lets something swing to and fro around where it is drawn. It turns around the point 0,0. */
export function Sway({
  x = 0,
  y = 0,
  turn = 0,
  seconds,
  late = 0,
  children,
}: {
  x?: number;
  y?: number;
  /** In degrees. */
  turn?: number;
  /** For once to and fro. */
  seconds: number;
  /** Seconds that it is ahead, so that not everything moves the same way. */
  late?: number;
  children: ReactNode;
}) {
  const style = {
    "--x": `${x}px`,
    "--y": `${y}px`,
    "--turn": `${turn}deg`,
    animationDuration: `${seconds}s`,
    animationDelay: `${-late}s`,
  } as CSSProperties;
  return (
    <g className="island-sway" style={style}>
      {children}
    </g>
  );
}
