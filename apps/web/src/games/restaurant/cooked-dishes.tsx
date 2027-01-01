import { getRecipe, type CookedDish } from "@kj/game/restaurant";
import { useI18n } from "@/lib/i18n";
import { KIND_COLORS, tinted } from "./palette";
import { DishPicture } from "./recipe-card";
import { Tag } from "./tag";
import { KindMark } from "./tile";

/** Pictures of everything a restaurant has served, with the points that it brought. */
export function CookedDishes({ dishes }: { dishes: readonly CookedDish[] }) {
  const r = useI18n().t.restaurant;
  if (dishes.length === 0) return <p className="text-[13px] text-muted-foreground">{r.player.nothingCooked}</p>;
  return (
    <ul className="grid grid-cols-3 gap-2 sm:grid-cols-6">
      {dishes.map(({ recipeId, points }, i) => {
        const recipe = getRecipe(recipeId);
        const color = KIND_COLORS[recipe.kind];
        return (
          // The same recipe can come back later in the game.
          <li key={i} className="flex flex-col items-center gap-1 rounded-xl p-1.5 text-center" style={{ background: tinted(color) }}>
            <DishPicture recipe={recipe} className="h-16 w-full p-1">
              <KindMark kind={recipe.kind} className="absolute top-1 left-1" />
            </DishPicture>
            <span className="flex flex-1 items-center text-xs leading-[1.15] font-bold">
              <span className="sr-only">{r.kinds[recipe.kind]}: </span>
              {recipe.name}
            </span>
            <Tag color={color}>{r.points(points)}</Tag>
          </li>
        );
      })}
    </ul>
  );
}
