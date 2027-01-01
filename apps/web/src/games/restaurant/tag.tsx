import { CheckIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** A price tag, with the hole for its string or a check. */
export function Tag({
  check = false,
  color,
  title,
  className,
  children,
}: {
  check?: boolean;
  /** Behind white letters. */
  color?: string;
  title?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-l-full rounded-r-md py-0.5 pr-2 pl-1.5 text-xs leading-tight font-extrabold tabular-nums",
        color && "text-white",
        className,
      )}
      style={color ? { background: color } : undefined}
      title={title}
    >
      {check ? (
        <CheckIcon className="size-3" strokeWidth={4} aria-hidden />
      ) : (
        <span className="size-1.5 rounded-full bg-current opacity-45" aria-hidden />
      )}
      {children}
    </span>
  );
}
