import type { IslandSettings } from "@kj/game/island";
import type { ReactNode } from "react";
import { useI18n } from "@/lib/i18n";
import { MapPicker } from "./map-picker";

/** The part of the lobby that belongs to this game. */
export function SettingsForm({
  settings,
  onChange,
  children,
}: {
  settings: IslandSettings;
  /** null for guests, who can only see the settings. */
  onChange: ((changes: Partial<IslandSettings>) => void) | null;
  /** The settings that every game has. */
  children: ReactNode;
}) {
  const { t } = useI18n();
  return (
    <>
      <section className="flex flex-col gap-2">
        <h2 className="font-extrabold">{t.island.maps.title}</h2>
        <MapPicker value={settings.map} onChange={onChange && ((map) => onChange({ map }))} />
      </section>
      {children}
    </>
  );
}
