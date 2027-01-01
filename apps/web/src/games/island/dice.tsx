import { useI18n } from "@/lib/i18n";

/** Where the eyes are, on a grid of three by three. */
const EYES: Record<number, number[]> = {
  1: [4],
  2: [2, 6],
  3: [2, 4, 6],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

export function Die({ value, className }: { value: number; className?: string }) {
  return (
    <svg viewBox="0 0 30 30" className={className} aria-hidden>
      <rect x={1} y={1} width={28} height={28} rx={7} fill="#fff6e0" stroke="#8a5a33" strokeWidth={2} />
      {EYES[value]!.map((eye) => (
        <circle key={eye} cx={8 + (eye % 3) * 7} cy={8 + Math.floor(eye / 3) * 7} r={2.7} fill="#7a2f1d" />
      ))}
    </svg>
  );
}

/** The last roll, small enough to stay in sight. */
export function Dice({ dice }: { dice: [number, number] }) {
  const { t } = useI18n();
  return (
    <span role="img" aria-label={t.island.rolled(dice[0] + dice[1])} className="flex shrink-0 gap-1">
      {dice.map((value, i) => (
        <Die key={i} value={value} className="size-8 animate-deal" />
      ))}
    </span>
  );
}
