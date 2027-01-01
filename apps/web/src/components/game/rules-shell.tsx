"use client";

import { CircleHelpIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useI18n } from "@/lib/i18n";

/** The button for the rules and the dialog around them. Every game fills in its own. */
export function RulesShell({
  intro,
  compact = false,
  children,
}: {
  intro: string;
  /** Only the icon. */
  compact?: boolean;
  children: ReactNode;
}) {
  const { t } = useI18n();
  const title = t.home.howToPlay;
  return (
    <Dialog>
      <DialogTrigger
        render={
          compact ? (
            <Button variant="ghost" size="icon" className="size-10" aria-label={title} title={title} />
          ) : (
            <Button variant="ghost" className="h-10 px-3 font-bold" />
          )
        }
      >
        <CircleHelpIcon className="size-4.5" />
        {!compact && title}
      </DialogTrigger>
      <DialogContent
        closeLabel={t.close}
        className="flex max-h-[80dvh] flex-col leading-relaxed sm:max-w-lg"
      >
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold">{title}</DialogTitle>
          <DialogDescription className="text-foreground">{intro}</DialogDescription>
        </DialogHeader>
        {/* Only this part scrolls. It takes the focus, so that the arrow keys work right away. */}
        <div
          role="region"
          aria-label={title}
          tabIndex={0}
          className="no-scrollbar -mx-4 -mb-4 flex min-h-0 flex-col gap-4 overflow-y-auto rounded-b-xl px-4 pb-4 outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset"
        >
          {children}
        </div>
      </DialogContent>
    </Dialog>
  );
}
