import type { Chef, Ingredient } from "@kj/game/restaurant";
import { ChefPortrait } from "./art/chefs";
import { IngredientArt } from "./art/ingredients";
import { PLACE_COLORS } from "./palette";

const CHEFS: Chef[] = ["evict", "shelfAnywhere", "blockCounters"];
const COUNTER: Ingredient[] = ["chilli", "coconut", "fish", "onion", "egg", "beef"];
const STRIPE = 10;

/** Three chefs behind a market stall, for the card of this game on the front page. */
export function Cover({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <rect width={160} height={90} fill="#fbe3a2" />
      <circle cx={80} cy={52} r={46} fill="#fdefc6" />
      {CHEFS.map((chef, i) => (
        <ChefPortrait key={chef} chef={chef} wall={false} x={8 + i * 48} y={18} width={48} height={48} />
      ))}
      <path d="M0 66H160V90H0Z" fill="#9c5f34" />
      <path d="M0 66H160V70H0Z" fill="#c58550" />
      <path d="M0 79H160M27 70V90M80 70V90M133 70V90" stroke="#84502a" strokeWidth={0.8} />
      {COUNTER.map((item, i) => (
        <IngredientArt key={item} item={item} x={5 + i * 25.5} y={47} width={23} height={23} />
      ))}
      {Array.from({ length: 160 / STRIPE }, (_, i) => (
        <path
          key={i}
          d={`M${i * STRIPE} 0h${STRIPE}v9a${STRIPE / 2} ${STRIPE / 2} 0 0 1 ${-STRIPE} 0Z`}
          fill={i % 2 ? "#fff" : PLACE_COLORS.meat}
        />
      ))}
    </svg>
  );
}
