"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** The seconds that are left, which turn red at the end. */
export function Countdown({ deadline }: { deadline: number }) {
  const { t } = useI18n();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, []);
  const seconds = Math.max(0, Math.ceil((deadline - now) / 1000));
  return (
    <span
      role="timer"
      aria-label={t.game.secondsLeft(seconds)}
      className={cn(
        "min-w-10 rounded-md px-1.5 py-0.5 text-center text-xl font-extrabold tabular-nums",
        seconds <= 10 && "bg-destructive text-white dark:bg-[#cf3640]",
      )}
    >
      {seconds}
    </span>
  );
}
