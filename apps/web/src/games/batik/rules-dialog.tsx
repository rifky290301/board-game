"use client";

import { COLUMN_BONUS, MOTIF_BONUS, ROW_BONUS, SCRAP_COSTS } from "@kj/game/batik";
import type { ReactNode } from "react";
import { RulesShell } from "@/components/game/rules-shell";
import { useI18n } from "@/lib/i18n";
import { CantingArt } from "./art/canting";
import { Patch, Place } from "./patch";

export function RulesDialog({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n();
  const { rules } = t.batik;
  const bonuses = [
    [rules.bonusRow, ROW_BONUS],
    [rules.bonusColumn, COLUMN_BONUS],
    [rules.bonusMotif, MOTIF_BONUS],
  ] as const;
  return (
    <RulesShell intro={rules.intro} compact={compact}>
      <Section title={rules.takeTitle} text={rules.take} />
      <Section title={rules.rackTitle} text={rules.rack}>
        <Example>
          <Patch motif="parang" />
          <Patch motif="parang" />
          <Place />
        </Example>
      </Section>
      <Section title={rules.scrapTitle} text={rules.scrap(SCRAP_COSTS.join(", "))} />
      <Section title={rules.cantingTitle} text={rules.canting}>
        <Example>
          <CantingArt className="size-(--patch)" />
        </Example>
      </Section>
      <Section title={rules.sewTitle} text={rules.sew} />
      <Section title={rules.pointsTitle} text={rules.points}>
        <div className="mt-2 flex items-center gap-4">
          <div className="grid shrink-0 grid-cols-[repeat(3,var(--patch))] gap-[3px] [--patch:1.9rem]">
            <Place />
            <Patch motif="kawung" />
            <Place />
            <Patch motif="parang" />
            <Patch motif="megamendung" className="ring-3 ring-aura" />
            <Patch motif="garing" />
          </div>
          <p className="leading-snug text-muted-foreground">{rules.pointsExample}</p>
        </div>
      </Section>
      <Section title={rules.endTitle} text={rules.end}>
        <dl className="mt-1 flex flex-col">
          {bonuses.map(([label, points]) => (
            <div key={label} className="flex justify-between gap-4 border-t py-1.5 first:border-t-0">
              <dt>{label}</dt>
              <dd className="font-extrabold tabular-nums">+{points}</dd>
            </div>
          ))}
        </dl>
        <p className="text-muted-foreground">{rules.tie}</p>
      </Section>
    </RulesShell>
  );
}

function Example({ children }: { children: ReactNode }) {
  return <div className="mt-2 flex gap-[3px] [--patch:1.9rem]">{children}</div>;
}

function Section({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <section>
      <h3 className="font-extrabold">{title}</h3>
      <p className="text-muted-foreground">{text}</p>
      {children}
    </section>
  );
}
