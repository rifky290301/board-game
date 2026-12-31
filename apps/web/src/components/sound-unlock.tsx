"use client";

import { useEffect } from "react";
import { sounds } from "@/lib/sound";

/** Gets the audio ready at the first click anywhere, so that it works once a game starts. */
export function SoundUnlock() {
  useEffect(() => {
    const events = ["click", "keydown"] as const;
    for (const event of events) window.addEventListener(event, sounds.wake, true);
    return () => {
      for (const event of events) window.removeEventListener(event, sounds.wake, true);
    };
  }, []);
  return null;
}
