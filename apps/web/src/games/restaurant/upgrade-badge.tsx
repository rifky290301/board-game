import type { Upgrade } from "@kj/game/restaurant";
import { useI18n } from "@/lib/i18n";
import { SupplyArt } from "./art/supplies";
import { SUPPLY_COLORS, tinted } from "./palette";

/** Something a restaurant has bought: a medal with the picture from the supplier, and what it does. */
export function UpgradeBadge({ upgrade }: { upgrade: Upgrade }) {
  const r = useI18n().t.restaurant;
  const color = SUPPLY_COLORS[upgrade];
  const [name, text] = r.upgrades[upgrade];
  return (
    <span
      className="flex h-full w-full min-w-0 items-center gap-1.5 rounded-[1.5rem_0.5rem_0.5rem_1.5rem] pr-1.5"
      style={{ background: tinted(color, 1.2) }}
      title={text}
    >
      <span
        className="grid size-11 shrink-0 place-items-center rounded-full border-3 bg-card"
        style={{ borderColor: `color-mix(in oklab, ${color}, #fff var(--lift))` }}
      >
        <SupplyArt item={upgrade} className="size-7.5" />
      </span>
      <span className="min-w-0 py-1">
        <span className="block text-[13px] leading-[1.15] font-extrabold tracking-tight">{name}</span>
        <span className="mt-0.5 block text-[11px] leading-[1.15] text-pretty text-muted-foreground">
          {r.shop.brief[upgrade]}
        </span>
      </span>
    </span>
  );
}
