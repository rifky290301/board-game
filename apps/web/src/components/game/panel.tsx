import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** A part of the game screen with a small heading. */
export function Panel({
  title,
  className,
  children,
}: {
  title: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn("flex flex-col gap-2", className)}>
      <h2 className="text-sm font-extrabold">{title}</h2>
      {children}
    </section>
  );
}
