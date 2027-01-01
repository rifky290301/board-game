"use client";

import { COSTS, PIECES } from "@kj/game/island";
import { RulesShell } from "@/components/game/rules-shell";
import { useI18n } from "@/lib/i18n";
import { playerColor } from "@/lib/palette";
import { PieceArt } from "./art/pieces";
import { GoodsList } from "./goods-row";

export function RulesDialog({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n();
  const { rules, pieces, pieceNotes } = t.island;
  return (
    <RulesShell intro={rules.intro} compact={compact}>
      {rules.sections.slice(0, 2).map(([title, text]) => (
        <Section key={title} title={title} text={text} />
      ))}
      <section>
        <h3 className="font-extrabold">{rules.buildTitle}</h3>
        <ul className="mt-1 flex flex-col gap-2">
          {PIECES.map((piece) => (
            <li key={piece} className="flex items-center gap-3 leading-snug">
              <PieceArt piece={piece} color={playerColor(0)} className="size-12 shrink-0" />
              <span>
                <b>{pieces[piece]}</b> <GoodsList goods={COSTS[piece]} className="ml-1" />
                <span className="block text-muted-foreground">{pieceNotes[piece]}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>
      {rules.sections.slice(2).map(([title, text]) => (
        <Section key={title} title={title} text={text} />
      ))}
    </RulesShell>
  );
}

function Section({ title, text }: { title: string; text: string }) {
  return (
    <section>
      <h3 className="font-extrabold">{title}</h3>
      <p className="text-muted-foreground">{text}</p>
    </section>
  );
}
