"use client";

import type { ActionCard as Card } from "@kj/game/restaurant";
import {
  BadgePercentIcon,
  RefrigeratorIcon,
  ConstructionIcon,
  CrownIcon,
  DoorClosedIcon,
  HandCoinsIcon,
  HandIcon,
  LandmarkIcon,
  LeafIcon,
  PackageOpenIcon,
  PackagePlusIcon,
  RatIcon,
  RecycleIcon,
  SearchCheckIcon,
  ShieldIcon,
  ShoppingBasketIcon,
  GrabIcon,
  SparklesIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
  TicketIcon,
  type LucideIcon,
} from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** Red attacks, green helps yourself, and blue goes with something else. */
const RED = "#b5303a";
const GREEN = "#2a7d46";
const BLUE = "#2d62ad";

const LOOK: Record<Card, [Icon: LucideIcon, color: string]> = {
  block: [ShieldIcon, BLUE],
  steal: [HandIcon, RED],
  robbery: [HandCoinsIcon, RED],
  review: [ThumbsUpIcon, BLUE],
  vegan: [LeafIcon, BLUE],
  spiceAudit: [SparklesIcon, RED],
  contamination: [RefrigeratorIcon, RED],
  discount: [BadgePercentIcon, GREEN],
  inspector: [SearchCheckIcon, RED],
  fridgeRaid: [PackageOpenIcon, GREEN],
  closure: [DoorClosedIcon, RED],
  jackpot: [TicketIcon, GREEN],
  monopoly: [CrownIcon, RED],
  critic: [ThumbsDownIcon, RED],
  pickpocket: [GrabIcon, RED],
  rats: [RatIcon, RED],
  roadblock: [ConstructionIcon, RED],
  spree: [ShoppingBasketIcon, GREEN],
  specialOrder: [PackagePlusIcon, GREEN],
  taxes: [LandmarkIcon, RED],
  recycling: [RecycleIcon, GREEN],
};

export function CardSign({ card, className }: { card: Card; className?: string }) {
  const [Icon, color] = LOOK[card];
  return (
    <span
      className={cn("grid size-9 shrink-0 place-items-center rounded-lg text-white", className)}
      style={{ background: color }}
      aria-hidden
    >
      <Icon className="size-[58%]" />
    </span>
  );
}

/** One line for a card: what it is called, and what it does when there is room for that. */
export function CardLine({ card, full = false }: { card: Card; full?: boolean }) {
  const { t } = useI18n();
  const [name, text] = t.restaurant.cards[card];
  return (
    <span className="flex min-w-0 items-center gap-2.5 text-left">
      <CardSign card={card} />
      <span className="min-w-0 flex-1 leading-tight">
        <span className="block font-bold">{name}</span>
        <span className={cn("block text-xs text-pretty text-muted-foreground", !full && "line-clamp-2")}>{text}</span>
      </span>
    </span>
  );
}
