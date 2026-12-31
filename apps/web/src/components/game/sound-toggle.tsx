"use client";

import { Volume2Icon, VolumeXIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { sounds, useSoundOn } from "@/lib/sound";

export function SoundToggle() {
  const { t } = useI18n();
  const on = useSoundOn();
  const Icon = on ? Volume2Icon : VolumeXIcon;
  return (
    <Button
      variant="ghost"
      size="icon"
      className="size-10"
      aria-label={t.game.sound}
      aria-pressed={on}
      title={on ? t.game.soundOff : t.game.soundOn}
      onClick={() => sounds.setOn(!on)}
    >
      <Icon className="size-4.5" />
    </Button>
  );
}
