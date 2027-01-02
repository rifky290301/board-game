import { HAND_SIZES, TAKE_LIMITS, TARGETS, type JenggesSettings } from "@kj/game/jengges";
import { useId } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useI18n } from "@/lib/i18n";

/** How many rounds a game takes, as ROUNDS[cards at the start][target]. From simulations with four bots. */
const ROUNDS: Record<JenggesSettings["hand"], Record<JenggesSettings["target"], number>> = {
  4: { 250: 7, 500: 14, 1000: 32 },
  5: { 250: 4, 500: 11, 1000: 24 },
  6: { 250: 4, 500: 10, 1000: 23 },
  7: { 250: 4, 500: 9, 1000: 18 },
  8: { 250: 4, 500: 8, 1000: 17 },
  9: { 250: 4, 500: 8, 1000: 17 },
  10: { 250: 4, 500: 8, 1000: 17 },
};
/** With this many cards, four players run out of cards to draw in half of the rounds. */
const LARGE_HAND = 8;

/** What the room creator chooses: how many cards there are to start with, how long the game is, and how greedy a turn can be. */
export function Options({
  settings,
  onChange,
}: {
  settings: JenggesSettings;
  /** null for guests, who can only see the settings. */
  onChange: ((changes: Partial<JenggesSettings>) => void) | null;
}) {
  const s = useI18n().t.jengges.settings;
  return (
    <>
      <Option<JenggesSettings["hand"]>
        label={s.hand}
        hint={settings.hand >= LARGE_HAND ? `${s.handHint} ${s.handLarge}` : s.handHint}
        values={HAND_SIZES}
        textOf={onChange ? String : s.handValue}
        value={settings.hand}
        onChange={onChange && ((hand) => onChange({ hand }))}
      />
      <Option<JenggesSettings["target"]>
        label={s.target}
        hint={s.targetHint(ROUNDS[settings.hand][settings.target])}
        values={TARGETS}
        textOf={String}
        value={settings.target}
        onChange={onChange && ((target) => onChange({ target }))}
      />
      <Option<JenggesSettings["take"]>
        label={s.take}
        hint={s.takeHint}
        values={TAKE_LIMITS}
        textOf={s.takeValue}
        value={settings.take}
        onChange={onChange && ((take) => onChange({ take }))}
      />
    </>
  );
}

function Option<T extends number>({
  label,
  hint,
  values,
  textOf,
  value,
  onChange,
}: {
  label: string;
  hint: string;
  values: readonly T[];
  textOf: (value: number) => string;
  value: T;
  onChange: ((value: T) => void) | null;
}) {
  const id = useId();
  return (
    <section className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id={id} className="text-sm font-extrabold">
          {label}
        </h2>
        {!onChange && <p className="text-sm font-bold">{textOf(value)}</p>}
      </div>
      {onChange && (
        <ToggleGroup
          aria-labelledby={id}
          aria-describedby={`${id}-hint`}
          variant="outline"
          spacing={1}
          className="grid w-full auto-cols-fr grid-flow-col"
          value={[String(value)]}
          onValueChange={([next]) => {
            const chosen = values.find((each) => String(each) === next);
            if (chosen !== undefined) onChange(chosen);
          }}
        >
          {values.map((each) => (
            <ToggleGroupItem
              key={each}
              value={String(each)}
              className="h-11 bg-card px-1 font-bold aria-pressed:bg-primary aria-pressed:text-primary-foreground"
            >
              {textOf(each)}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      )}
      <p id={`${id}-hint`} className="text-sm text-pretty text-muted-foreground">
        {hint}
      </p>
    </section>
  );
}
