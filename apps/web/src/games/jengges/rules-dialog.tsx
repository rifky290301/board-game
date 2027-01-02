"use client";

import { cardOf, type Card } from "@kj/game/jengges";
import type { ReactNode } from "react";
import { RulesShell } from "@/components/game/rules-shell";
import { useI18n } from "@/lib/i18n";
import { MiniCards } from "./playing-card";

const JOKER = 52;
const RUN = [3, 4, 5].map((rank) => cardOf("heart", rank));
const SET = [cardOf("spade", 13), cardOf("heart", 13), cardOf("diamond", 13)];
const FILLED = [cardOf("club", 8), JOKER, cardOf("club", 10)];
const CLOSING_RUN = [3, 4, 5, 6].map((rank) => cardOf("heart", rank));
const CLOSING_CARD = cardOf("heart", 11);

export function RulesDialog({ compact = false }: { compact?: boolean }) {
  const { rules } = useI18n().t.jengges;
  return (
    <RulesShell intro={rules.intro} compact={compact}>
      <Section title={rules.dealTitle}>
        <p>{rules.deal}</p>
      </Section>
      <Section title={rules.combosTitle}>
        <Example cards={RUN}>{rules.run}</Example>
        <Example cards={SET}>{rules.set}</Example>
        <Example cards={FILLED}>{rules.joker}</Example>
      </Section>
      <Section title={rules.turnTitle}>
        <p>{rules.turn}</p>
      </Section>
      <Section title={rules.takeTitle}>
        <p>{rules.take}</p>
        <p>{rules.takeExample}</p>
        <p>{rules.takeSet}</p>
      </Section>
      <Section title={rules.lockedTitle}>
        <p>{rules.locked}</p>
      </Section>
      <Section title={rules.hiddenTitle}>
        <p>{rules.hidden}</p>
      </Section>
      <Section title={rules.closeTitle}>
        <p>{rules.close}</p>
        <div className="mt-1.5 flex flex-wrap items-center gap-3 [--mini:1.9rem]">
          <MiniCards cards={CLOSING_RUN} className="flex-nowrap" />
          <MiniCards cards={SET} className="flex-nowrap" />
          <MiniCards cards={[CLOSING_CARD]} className="rounded-md ring-3 ring-aura" />
          <p className="min-w-40 flex-1 leading-snug">{rules.closeExample}</p>
        </div>
      </Section>
      <Section title={rules.pointsTitle}>
        <p>{rules.points}</p>
        <dl className="mt-1 flex flex-col text-foreground">
          {rules.values.map(([cards, value]) => (
            <div key={cards} className="flex justify-between gap-4 border-t py-1.5 first:border-t-0">
              <dt>{cards}</dt>
              <dd className="font-extrabold">{value}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <Section title={rules.endTitle}>
        <p>{rules.end}</p>
      </Section>
    </RulesShell>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-1 text-muted-foreground">
      <h3 className="font-extrabold text-foreground">{title}</h3>
      {children}
    </section>
  );
}

function Example({ cards, children }: { cards: Card[]; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3 py-1 [--mini:1.9rem]">
      <MiniCards cards={cards} className="shrink-0 flex-nowrap" />
      <p className="leading-snug">{children}</p>
    </div>
  );
}
