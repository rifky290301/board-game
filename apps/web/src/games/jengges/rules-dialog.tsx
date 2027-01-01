"use client";

import { RulesShell } from "@/components/game/rules-shell";
import { useI18n } from "@/lib/i18n";

export function RulesDialog({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n();
  return (
    <RulesShell intro={t.jengges.tagline} compact={compact}>
      <p className="text-muted-foreground">{t.jengges.unfinished}</p>
    </RulesShell>
  );
}
