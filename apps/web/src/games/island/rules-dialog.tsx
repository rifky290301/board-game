"use client";

import { BONUSES, CARD_PRICES, CARDS, COSTS, PIECES } from "@kj/game/island";
import { RulesShell } from "@/components/game/rules-shell";
import { useI18n } from "@/lib/i18n";
import { playerColor } from "@/lib/palette";
import { CardArt, Medal } from "./art/cards";
import { PieceArt } from "./art/pieces";
import { GoodsList } from "./goods-row";

export function RulesDialog({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n();
  const { rules, pieces, pieceNotes, cards, bonuses } = t.island;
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
      <section>
        <h3 className="font-extrabold">{rules.cardsTitle}</h3>
        <p className="text-muted-foreground">{rules.cardsIntro}</p>
        <ul className="mt-2 flex flex-col gap-2">
          {CARDS.map((card) => (
            <li key={card} className="flex items-center gap-3 leading-snug">
              <CardArt card={card} className="h-14 w-12 shrink-0 rounded-md border-2 border-[#fff6e0] shadow-sm" />
              <span>
                <b>{cards[card].name}</b> <GoodsList goods={CARD_PRICES[card]} className="ml-1" />
                <span className="block text-muted-foreground">{cards[card].text}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h3 className="font-extrabold">{rules.bonusTitle}</h3>
        <p className="text-muted-foreground">{rules.bonusIntro}</p>
        <ul className="mt-2 flex flex-col gap-2">
          {BONUSES.map((bonus) => (
            <li key={bonus} className="flex items-center gap-3 leading-snug">
              <Medal bonus={bonus} className="size-9" />
              <span>
                <b>{bonuses[bonus].name}</b>
                <span className="block text-muted-foreground">{bonuses[bonus].text}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>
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
