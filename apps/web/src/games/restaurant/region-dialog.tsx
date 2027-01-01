"use client";

import type { Cuisine } from "@kj/game/restaurant";
import { XIcon } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { Cloth, RegionScene, regionStyle } from "./art/regions";

/** A light edge and a shadow, as if the chefs were cut out and glued on. */
export const CUT_OUT: CSSProperties = {
  filter:
    "drop-shadow(1.5px 0 #fff6e0) drop-shadow(-1.5px 0 #fff6e0) drop-shadow(0 -1.5px #fff6e0) drop-shadow(0 5px 6px rgb(20 12 5 / 0.45))",
};

/**
 * A dialog in the style of a region: its land and house at the top, its cloth below that, and its
 * colours everywhere else. `figures` stand in the scene and reach out of the dialog at the top.
 */
export function RegionDialog({
  cuisine,
  open,
  onOpenChange,
  closeLabel,
  house,
  figures,
  title,
  description,
  footer,
  className,
  children,
}: {
  cuisine: Cuisine;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  closeLabel: string;
  /** Where the house stands in the scene. */
  house: string;
  figures: ReactNode;
  title: ReactNode;
  description: ReactNode;
  footer?: ReactNode;
  /** For the ribbon with the title. */
  className?: string;
  children: ReactNode;
}) {
  const sizes = {
    ...regionStyle(cuisine),
    // Low screens need the room for the rest.
    "--scene": "clamp(5rem, min(15.5dvh, 34vw), 10.5rem)",
    "--above": figures ? "clamp(2rem, 8dvh, 4.5rem)" : "0px",
  } as CSSProperties;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        style={sizes}
        className="top-[calc(50%+var(--above)/2)] flex max-h-[calc(100dvh-1rem-var(--above))] max-w-[calc(100%-1rem)] flex-col gap-0 rounded-2xl border-4 border-(--deep) bg-(--day) p-0 shadow-2xl ring-0 sm:max-w-3xl dark:bg-(--night) dark:[--card:color-mix(in_oklab,var(--night)_86%,#fff)]"
      >
        <div className="relative shrink-0">
          <RegionScene cuisine={cuisine} house={house} className="h-(--scene) rounded-t-[0.75rem]" />
          {figures && (
            // A little lower than the scene, so that the cloth covers where they end.
            <div className="absolute inset-x-0 -bottom-1 h-[calc(var(--scene)+var(--above))] motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-10">
              {figures}
            </div>
          )}
        </div>
        <div className="relative shrink-0 border-b-2 border-(--accent-line) bg-(--deep) text-[#fff6e0]">
          <Cloth cuisine={cuisine} className="h-4 sm:h-5" />
          <div className={cn("flex flex-col gap-0.5 px-4 pt-1.5 pb-2.5", className)}>
            <DialogTitle className="text-lg leading-tight font-extrabold sm:text-xl">{title}</DialogTitle>
            <DialogDescription className="leading-snug text-pretty text-[#fff6e0]/90">{description}</DialogDescription>
          </div>
        </div>
        <div className="flex min-h-0 flex-col gap-3 overflow-y-auto p-3">{children}</div>
        {footer && <div className="flex shrink-0 flex-col border-t border-foreground/10 p-3">{footer}</div>}
        <DialogClose className="absolute top-2 right-2 grid size-8 place-items-center rounded-full bg-(--deep) text-[#fff6e0] shadow-md outline-none hover:brightness-125 focus-visible:ring-3 focus-visible:ring-ring">
          <XIcon className="size-4" strokeWidth={2.5} aria-hidden />
          <span className="sr-only">{closeLabel}</span>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}

/** A part of such a dialog, on a card of its own. */
export function Sheet({ title, className, children }: { title?: string; className?: string; children: ReactNode }) {
  return (
    <section className={cn("rounded-xl bg-card p-3", className)}>
      {title && <h3 className="mb-2 text-sm font-extrabold">{title}</h3>}
      {children}
    </section>
  );
}
