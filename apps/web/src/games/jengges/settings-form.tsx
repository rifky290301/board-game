import type { JenggesSettings } from "@kj/game/jengges";
import type { ReactNode } from "react";
import { Options } from "./options";

/** The part of the lobby that belongs to this game. */
export function SettingsForm({
  settings,
  onChange,
  children,
}: {
  settings: JenggesSettings;
  /** null for guests, who can only see the settings. */
  onChange: ((changes: Partial<JenggesSettings>) => void) | null;
  /** The settings that every game has. */
  children: ReactNode;
}) {
  return (
    <>
      <Options settings={settings} onChange={onChange} />
      {children}
    </>
  );
}
