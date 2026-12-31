import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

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

/** The skyline printed on the paper, faint enough to read a name on top of it. */
export function TicketPrint({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 44"
      preserveAspectRatio="xMaxYMax meet"
      className={cn("pointer-events-none absolute opacity-[0.08]", className)}
      fill="currentColor"
      aria-hidden
    >
      <path d="M0 44V30H8V24H16V44H18V18H28V44H30V27H38V44H42V34H47L45 29H51L52.5 8 54 2 55.5 8 57 29H63L61 34H66V44H70V14L76 9 82 14V44H84V22H93V44H95V30H103V17H112V44H114V26H120V44Z" />
    </svg>
  );
}
