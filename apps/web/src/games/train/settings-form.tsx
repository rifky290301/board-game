import type { TrainSettings } from "@kj/game/train";
import { useId, type ReactNode } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useI18n } from "@/lib/i18n";
import { MapPicker } from "./map-picker";

/** The part of the lobby that belongs to this game. */
export function SettingsForm({
  settings,
  onChange,
  children,
}: {
  settings: TrainSettings;
  /** null for guests, who can only see the settings. */
  onChange: ((changes: Partial<TrainSettings>) => void) | null;
  /** The settings that every game has. */
  children: ReactNode;
}) {
  const { t } = useI18n();
  return (
    <>
      <section>
        <h2 className="mb-2 font-extrabold">{t.train.maps.title}</h2>
        <MapPicker
          value={settings.mapId}
          onChange={onChange && ((mapId) => onChange({ mapId }))}
        />
      </section>

      {children}

      <section className="flex flex-col gap-4">
        <h2 className="font-extrabold">{t.train.extraRules}</h2>
        <ExtraRule
          name={t.train.tunnel.name}
          hint={t.train.maps[settings.mapId].tunnels}
          enabled={settings.tunnels}
          onChange={onChange && ((tunnels) => onChange({ tunnels }))}
        />
        <ExtraRule
          name={t.train.station.name}
          hint={t.train.station.hint}
          enabled={settings.stations}
          onChange={onChange && ((stations) => onChange({ stations }))}
        />
      </section>
    </>
  );
}

function ExtraRule({
  name,
  hint,
  enabled,
  onChange,
}: {
  name: string;
  hint: string;
  enabled: boolean;
  /** null for guests, who can only see the setting. */
  onChange: ((enabled: boolean) => void) | null;
}) {
  const { t } = useI18n();
  const id = useId();
  return (
    <div className="flex items-center gap-4">
      <div className="flex-1">
        <h3 id={id} className="font-bold">
          {name}
        </h3>
        <p id={`${id}-hint`} className="text-sm text-pretty text-muted-foreground">
          {hint}
        </p>
      </div>
      {onChange ? (
        <ToggleGroup
          aria-labelledby={id}
          aria-describedby={`${id}-hint`}
          variant="outline"
          spacing={1}
          className="grid w-36 shrink-0 grid-cols-2"
          value={[enabled ? "on" : "off"]}
          onValueChange={([value]) => {
            if (value) onChange(value === "on");
          }}
        >
          {(["off", "on"] as const).map((value) => (
            <ToggleGroupItem
              key={value}
              value={value}
              className="h-11 bg-card px-1 font-bold aria-pressed:bg-primary aria-pressed:text-primary-foreground"
            >
              {t[value]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      ) : (
        <p className="shrink-0 font-bold">{enabled ? t.on : t.off}</p>
      )}
    </div>
  );
}
