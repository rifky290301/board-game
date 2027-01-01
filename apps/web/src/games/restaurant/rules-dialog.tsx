"use client";

import { CHEF_IDS, stockOf, UPGRADE_PRICES, UPGRADES } from "@kj/game/restaurant";
import type { ReactNode } from "react";
import { RulesShell } from "@/components/game/rules-shell";
import { useI18n } from "@/lib/i18n";
import { IngredientArt } from "./art/ingredients";
import { ChefCard } from "./my-place";

export function RulesDialog({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n();
  const r = t.restaurant;
  const { rules } = r;
  return (
    <RulesShell intro={rules.intro} compact={compact}>
      <Section title={rules.dayTitle}>
        <dl className="mt-1 flex flex-col gap-2">
          {rules.daySteps.map(([name, text]) => (
            <div key={name}>
              <dt className="font-bold">{name}</dt>
              <dd className="text-muted-foreground">{text}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <Section title={rules.garbageTitle} text={rules.garbage} />
      <Section title={rules.pointsTitle} text={rules.points} />
      <Section title={rules.shopTitle} text={rules.shop} />
      <Section title={rules.mysteryTitle}>
        <ul className="mt-1 flex flex-col gap-1.5">
          {stockOf("mystery").map((item) => (
            <li key={item} className="flex items-center gap-2.5 leading-snug">
              <IngredientArt item={item} className="size-9 shrink-0" />
              <span>
                <b>{r.capital(r.ingredients[item])}.</b>{" "}
                <span className="text-muted-foreground">{r.effects[item]}</span>
              </span>
            </li>
          ))}
        </ul>
      </Section>
      <Section title={rules.supplierTitle}>
        <dl className="mt-1 flex flex-col">
          {UPGRADES.map((upgrade) => (
            <div key={upgrade} className="grid grid-cols-[1fr_auto] gap-x-4 border-t py-1.5 first:border-t-0">
              <dt className="font-bold">{r.upgrades[upgrade][0]}</dt>
              <dd className="text-right font-extrabold tabular-nums">{r.money(UPGRADE_PRICES[upgrade])}</dd>
              <dd className="col-span-2 text-muted-foreground">{r.upgrades[upgrade][1]}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <Section title={rules.barterTitle} text={rules.barter} />
      <Section title={rules.cardsTitle} text={rules.cards} />
      <Section title={rules.endTitle} text={rules.end} />
      <Section title={rules.chefsTitle} text={rules.chefs}>
        <ul className="mt-2 flex flex-col gap-3">
          {CHEF_IDS.map((chef) => (
            <li key={chef}>
              <ChefCard chef={chef} />
            </li>
          ))}
        </ul>
      </Section>
    </RulesShell>
  );
}

function Section({ title, text, children }: { title: string; text?: string; children?: ReactNode }) {
  return (
    <section>
      <h3 className="font-extrabold">{title}</h3>
      {text && <p className="text-muted-foreground">{text}</p>}
      {children}
    </section>
  );
}
