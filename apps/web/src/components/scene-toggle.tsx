"use client";

import { MoonIcon, SunIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { useScene } from "@/lib/scene";

/** Switches between day and night. The icon shows which of the two it is now. */
export function SceneToggle() {
  const { t } = useI18n();
  const { scene, setScene } = useScene();
  const night = scene === "night";
  const Icon = night ? MoonIcon : SunIcon;
  return (
    <Button
      variant="ghost"
      size="icon"
      className="size-10"
      aria-label={t.scene.night}
      aria-pressed={night}
      title={night ? t.scene.toDay : t.scene.toNight}
      onClick={() => setScene(night ? "day" : "night")}
    >
      <Icon className="size-4.5" />
    </Button>
  );
}
