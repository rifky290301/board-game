"use client";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useI18n } from "@/lib/i18n";
import { useScene } from "@/lib/scene";
import { isScene, SCENES } from "@/lib/scene/config";

export function SceneToggle() {
  const { t } = useI18n();
  const { scene, setScene } = useScene();
  return (
    <ToggleGroup
      aria-label={t.scene.title}
      variant="outline"
      spacing={1}
      className="grid w-full grid-cols-3"
      value={[scene]}
      onValueChange={([value]) => {
        if (isScene(value)) setScene(value);
      }}
    >
      {SCENES.map((option) => (
        <ToggleGroupItem
          key={option}
          value={option}
          className="h-10 bg-card px-1 font-bold aria-pressed:bg-primary aria-pressed:text-primary-foreground lg:h-9"
        >
          {t.scene[option]}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
