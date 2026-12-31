"use client";

import { useState, useSyncExternalStore } from "react";
import { savedName } from "@/lib/storage";

const subscribe = () => () => {};

/** The player's name, remembered on this device. */
export function usePlayerName() {
  // The server cannot know the saved name, so it is filled in after hydration.
  const saved = useSyncExternalStore(subscribe, savedName.get, () => "");
  const [typed, setTyped] = useState<string | null>(null);
  const [missing, setMissing] = useState(false);
  const name = typed ?? saved;

  return {
    name,
    missing: missing && !name.trim(),
    setName: setTyped,
    /** Runs `next` with a usable name, or shows that it is missing. */
    withName(next: (name: string) => void) {
      const clean = name.trim();
      if (!clean) {
        setMissing(true);
        document.getElementById("player-name")?.focus();
        return;
      }
      savedName.set(clean);
      next(clean);
    },
  };
}
