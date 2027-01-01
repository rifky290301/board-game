"use client";

import { LogOutIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { LanguageToggle } from "@/components/language-toggle";
import { SceneToggle } from "@/components/scene-toggle";
import { SoundToggle } from "@/components/sound-toggle";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useI18n } from "@/lib/i18n";

/** The buttons that are the same in every game. Leaving a game in progress asks first. */
export function GameMenu({
  rules,
  finished,
  onLeave,
}: {
  /** The button that opens the rules. */
  rules: ReactNode;
  finished: boolean;
  onLeave: () => void;
}) {
  const { t } = useI18n();
  const [leaving, setLeaving] = useState(false);
  return (
    <div className="flex items-center">
      <LanguageToggle />
      <SceneToggle />
      <SoundToggle />
      {rules}
      <Button
        variant="ghost"
        size="icon"
        className="size-10"
        aria-label={t.game.leave}
        title={t.game.leave}
        onClick={() => (finished ? onLeave() : setLeaving(true))}
      >
        <LogOutIcon className="size-4.5" />
      </Button>
      <Dialog open={leaving} onOpenChange={setLeaving}>
        <DialogContent closeLabel={t.close}>
          <DialogHeader>
            <DialogTitle className="text-lg font-extrabold">{t.game.leaveTitle}</DialogTitle>
            <DialogDescription>{t.game.leaveBody}</DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button variant="outline" className="h-10 px-4" onClick={() => setLeaving(false)}>
              {t.cancel}
            </Button>
            <Button variant="destructive" className="h-10 px-4 font-bold" onClick={onLeave}>
              {t.game.leaveConfirm}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
