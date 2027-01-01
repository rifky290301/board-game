import type { Motif } from "@kj/game/batik";
import { cn } from "@/lib/utils";
import { PatchArt } from "./art/motifs";

/** A patch of cloth in the size that `--patch` gives. */
export function Patch({ motif, className }: { motif: Motif; className?: string }) {
  return <PatchArt motif={motif} className={cn("block size-(--patch) rounded-[14%] shadow-sm", className)} />;
}

/** Where a patch can come. The motif that belongs there shines through. */
export function Place({ motif, className }: { motif?: Motif; className?: string }) {
  return (
    <span
      className={cn(
        "block size-(--patch) overflow-hidden rounded-[14%] bg-[#8a5a30]/12 ring-1 ring-[#8a5a30]/35 ring-inset dark:bg-white/6 dark:ring-white/18",
        className,
      )}
    >
      {motif && <PatchArt motif={motif} className="size-full opacity-22 dark:opacity-28" />}
    </span>
  );
}
