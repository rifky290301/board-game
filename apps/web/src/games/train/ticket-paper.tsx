import type { MapId } from "@kj/game/train";
import { use, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { CardMapContext } from "./card-scene";

/**
 * A paper ticket with notches where it tears. The caller says where, with `--tear` and
 * `ticket-tear-x` or `ticket-tear-y`; `className` also colours the outline.
 */
export function TicketPaper({
  className,
  faceClassName,
  children,
}: {
  className?: string;
  faceClassName?: string;
  children: ReactNode;
}) {
  return (
    <span className={cn("ticket-paper block", className)}>
      <span className={cn("ticket-face relative flex size-full", faceClassName)}>{children}</span>
    </span>
  );
}

/** Two stops and the line between them, next to the names of the places. */
export function TicketStops({ from, to, className }: { from: string; to: string; className?: string }) {
  return (
    <span className={cn("relative flex min-w-0 flex-1 items-stretch gap-2", className)}>
      <span className="flex w-2.5 shrink-0 flex-col items-center py-[0.3em]" aria-hidden>
        <span className="size-2.5 shrink-0 rounded-full border-[2.5px] border-current" />
        <span className="my-0.5 w-0 flex-1 border-l-2 border-dotted border-current opacity-60" />
        <span className="size-2.5 shrink-0 rounded-full bg-current" />
      </span>
      <span className="flex min-w-0 flex-col leading-snug font-bold">
        <span className="truncate">{from}</span>
        <span className="sr-only"> – </span>
        <span className="truncate">{to}</span>
      </span>
    </span>
  );
}

const SKYLINES: Record<MapId, string> = {
  // Monas between the towers of the city.
  jakarta:
    "M0 44V30H8V24H16V44H18V18H28V44H30V27H38V44H42V34H47L45 29H51L52.5 8 54 2 55.5 8 57 29H63L61 34H66V44H70V14L76 9 82 14V44H84V22H93V44H95V30H103V17H112V44H114V26H120V44Z",
  // Gedung Sate below the mountains.
  jabar:
    "M0 44 15 24 21 30 36 12 41 14 46 11 66 38V44ZM58 44V32L62 26H76L82 19H84L85 12V9H82V7H85V5H83V3H85V0H87V3H89V5H87V7H90V9H87V12L88 19H90L96 26H110L114 32V44Z",
  // The towers of Prambanan beside a volcano.
  jateng:
    "M0 44Q20 34 28 10L31 13 34 10Q42 34 60 44ZM62 44V39H114V44ZM66 40V29L68 27V21L72 13 76 21V27L78 29V40ZM81 40V22L83 20V12L85 10V6L88 0 91 6V10L93 12V20L95 22V40ZM98 40V29L100 27V21L104 13 108 21V27L110 29V40Z",
  // The bridge to Madura beside a volcano.
  jatim:
    "M0 44Q14 34 20 14L23 17 27 14Q32 32 44 44ZM40 38H120V41H40ZM60 44V4H63V44ZM97 44V4H100V44ZM60 5 41 38H43.4L60 9ZM60 14 48 38H50.4L60 19ZM63 5 79 38H76.6L63 9ZM63 14 72 38H69.6L63 19ZM97 5 81 38H83.4L97 9ZM97 14 88 38H90.4L97 19ZM100 5 119 38H116.6L100 9ZM100 14 112 38H109.6L100 19Z",
  // A split gate and a temple tower below Agung.
  bali:
    "M0 44Q20 32 30 10L34 14 38 10Q46 30 62 44ZM80 44V8L76 11V17L72 19V26L68 28V36L63 38V44ZM86 44V8L90 11V17L94 19V26L98 28V36L103 38V44ZM109 44V40H102L107 36H109V33H103L107.4 29H109V26H104L107.8 22H109V19H105L108.3 15H109V12H106L108.8 8H109V3H113V8H113.2L116 12H113V15H113.7L117 19H113V22H114.2L118 26H113V29H114.6L119 33H113V36H115L120 40H113V44Z",
  // Krakatau, the tower of the great mosque, and a rhino.
  banten:
    "M0 44Q16 36 25 16L29 19 33 16Q42 36 56 44ZM60 44 62.5 18H61V15H63V11H61.5L64 8H70L72.5 11H71V15H73V18H71.5L74 44ZM80 44V35Q79 25 88 25Q95 22 102 25L105 21 107.5 26Q114 27 115.5 31L119 25Q121 33 118 37Q113 39 110 37V44H105V38H88V44Z",
};

/** The skyline printed on the paper, faint enough to read a name on top of it. */
export function TicketPrint({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 44"
      preserveAspectRatio="xMaxYMax meet"
      className={cn("pointer-events-none absolute opacity-[0.1]", className)}
      fill="currentColor"
      aria-hidden
    >
      <path d={SKYLINES[use(CardMapContext)]} />
    </svg>
  );
}
