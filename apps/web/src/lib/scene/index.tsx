"use client";

import { createContext, use, useCallback, useMemo, useState, type ReactNode } from "react";
import { DARK_CLASS, SCENE_COOKIE, type Scene } from "./config";

const SceneContext = createContext<{ scene: Scene; setScene: (scene: Scene) => void } | null>(null);

export function SceneProvider({ initial, children }: { initial: Scene; children: ReactNode }) {
  const [scene, setState] = useState(initial);
  const setScene = useCallback((next: Scene) => {
    document.cookie = `${SCENE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.classList.toggle(DARK_CLASS, next === "night");
    setState(next);
  }, []);
  const value = useMemo(() => ({ scene, setScene }), [scene, setScene]);
  return <SceneContext value={value}>{children}</SceneContext>;
}

/** The look this player chose, for their own screen only. */
export function useScene() {
  const value = use(SceneContext);
  if (!value) throw new Error("useScene needs a SceneProvider");
  return value;
}
