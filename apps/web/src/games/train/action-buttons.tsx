import { STATIONS_PER_PLAYER, stationPrice } from "@kj/game/train";
import type { ComponentProps } from "react";
import { useI18n } from "@/lib/i18n";
import { ROUTE_PAINT } from "./palette";
import { cn } from "@/lib/utils";
import { TicketPaper, TicketPrint } from "./ticket-paper";

type ButtonProps = Omit<ComponentProps<"button">, "children" | "type">;

const PRESSABLE =
  "relative block w-full rounded-lg text-left outline-none transition enabled:hover:-translate-y-0.5 focus-visible:ring-3 focus-visible:ring-ring disabled:opacity-55";

/** The pile of destination tickets, face down: the stub is on the other side here. */
export function DrawTicketsButton({ count, className, ...props }: ButtonProps & { count: number }) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      aria-label={t.train.game.drawTicketsLabel(count)}
      className={cn(PRESSABLE, "h-16", className)}
      {...props}
    >
      {[2, 1]
        .filter((n) => n < count)
        .map((n) => (
          <TicketPaper
            key={n}
            className={cn(
              "ticket-tear-x absolute inset-x-0 top-0 h-14 bg-primary [--tear:3.25rem]",
              n === 2 ? "translate-y-2" : "translate-y-1",
            )}
            faceClassName="bg-ticket-back-edge"
          >
            {null}
          </TicketPaper>
        ))}
      <TicketPaper
        className="ticket-tear-x absolute inset-x-0 top-0 h-14 bg-primary [--tear:3.25rem]"
        faceClassName="bg-ticket-back"
      >
        <span className="flex w-13 shrink-0 flex-col items-center justify-center border-r-2 border-dashed border-ticket-back bg-primary leading-none text-primary-foreground">
          <span className="text-lg leading-none font-extrabold tabular-nums">{count}</span>
          <span className="mt-0.5 text-[11px] font-semibold">{t.train.game.ticketsLeft}</span>
        </span>
        <span className="relative flex min-w-0 flex-1 items-center overflow-hidden pl-3.5">
          <TransitLines />
          <span className="relative text-[15px] font-extrabold">{t.train.game.drawTickets}</span>
        </span>
      </TicketPaper>
    </button>
  );
}

/** The same lines as on the back of a train card. They cross to the right of the text. */
function TransitLines() {
  return (
    <svg
      viewBox="0 0 204 56"
      // The lines go on to the left, for tickets that are wider than this drawing.
      preserveAspectRatio="xMaxYMid meet"
      className="absolute inset-0 size-full overflow-visible"
      aria-hidden
    >
      <g fill="none" strokeWidth={5} strokeLinejoin="round">
        <path d="M-400 9.5H112L149 46.5H208" stroke={ROUTE_PAINT.red.fill} />
        <path d="M-400 46.5H112L149 9.5H208" stroke={ROUTE_PAINT.blue.fill} />
        <path d="M176 -4V60" stroke={ROUTE_PAINT.green.fill} />
      </g>
      <g fill="#fff" stroke="#10264f" strokeWidth={2.25}>
        <circle cx={130.5} cy={28} r={5} />
        <circle cx={176} cy={9.5} r={4.5} />
        <circle cx={176} cy={46.5} r={4.5} />
      </g>
    </svg>
  );
}

/** Builds a station: a station hall in your colour, and how many you still have. */
export function BuildStationButton({
  left,
  color,
  className,
  ...props
}: ButtonProps & { left: number; color: string }) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      className={cn(
        PRESSABLE,
        "group flex h-15 items-center border-[1.5px] pr-2 pb-1.5 pl-21 text-foreground aria-pressed:text-primary-foreground",
        className,
      )}
      style={{
        borderColor: `color-mix(in oklab, ${color}, #fff var(--lift))`,
        background: `color-mix(in oklab, ${color} var(--tint), var(--card))`,
      }}
      {...props}
    >
      <span
        className="absolute inset-0 overflow-hidden rounded-[calc(var(--radius-lg)-1.5px)] group-aria-pressed:bg-primary"
        style={{ color }}
        aria-hidden
      >
        <TicketPrint className="right-1.5 bottom-2 h-8 opacity-20 group-aria-pressed:text-white" />
        <span className="absolute inset-x-0 bottom-0 h-2 border-t-2 border-[#fccf14] bg-[#93a1b3]" />
      </span>
      <StationHall color={color} className="absolute bottom-0 left-1.5 h-16.5" />
      <span className="relative flex min-w-0 flex-col gap-1">
        <span className="text-[15px] leading-none font-extrabold">{t.train.station.build}</span>
        <span className="flex items-center gap-1.5 text-xs leading-none font-semibold">
          <span className="flex gap-0.5">
            {Array.from({ length: STATIONS_PER_PLAYER }, (_, i) => (
              <StationToken key={i} color={i < left ? color : null} />
            ))}
          </span>
          {left > 0 && t.train.station.price(stationPrice(left).length)}
        </span>
      </span>
    </button>
  );
}

/** One of your stations, in the shape that it has on the map. Without a colour it is used up. */
function StationToken({ color }: { color: string | null }) {
  return (
    <svg viewBox="0 0 40 46" className="h-3.5" aria-hidden>
      <path
        d="M20 3 36 15V39Q36 42 33 42H7Q4 42 4 39V15Z"
        fill={color ?? "none"}
        stroke={color ? "#fff" : "currentColor"}
        strokeOpacity={color ? 1 : 0.45}
        strokeDasharray={color ? undefined : "6 5"}
        strokeWidth={4}
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** A small station with a clock and a platform. The hall has the shape of the mark on the map. */
export function StationHall({ color, className }: { color: string; className?: string }) {
  const dark = `color-mix(in oklab, ${color} 62%, #0a1a38)`;
  return (
    <svg viewBox="0 0 76 66" className={className} aria-hidden>
      {/* The flag */}
      <path d="M38 14V1.5" stroke="#5b6b82" strokeWidth={1.5} />
      <path d="M38.7 1.5H47V4.5H38.7Z" fill="#e5383b" />
      <path d="M38.7 4.5H47V7.5H38.7Z" fill="#fff" stroke="#c3ccd6" strokeWidth={0.4} />
      {/* The wings, with a roof over the platform */}
      <rect x={7} y={34} width={62} height={24} fill="#fffaf0" />
      <path d="M8 28.5H68L74 36H2Z" fill={dark} />
      <g fill="#ffd66b" stroke={dark} strokeWidth={1.2}>
        {[10.5, 58].map((x) => (
          <path key={x} d={`M${x} 53V45.5a3.75 3.75 0 0 1 7.5 0V53Z`} />
        ))}
      </g>
      {/* The hall */}
      <path
        d="M38 10 58 25V58H18V25Z"
        fill={color}
        stroke="#fff"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <circle cx={38} cy={27} r={6.5} fill="#fff" stroke={dark} strokeWidth={1.5} />
      <path d="M38 23V27L40.8 28.6" fill="none" stroke={dark} strokeWidth={1.5} strokeLinecap="round" />
      <path d="M31 58V46.5a7 7 0 0 1 14 0V58Z" fill="#ffd66b" stroke={dark} strokeWidth={1.2} />
      <path d="M38 40V58" stroke={dark} strokeWidth={1.2} />
      {/* The platform */}
      <path d="M0 58H76V66H0Z" fill="#93a1b3" />
      <path d="M0 58H76V60H0Z" fill="#fccf14" />
    </svg>
  );
}
