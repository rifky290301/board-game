"use client";

import type { TrainSettings } from "@kj/game/train";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useI18n } from "@/lib/i18n";
import { Board } from "./board";
import { MapPicker } from "./map-picker";
import { SHOWCASE } from "./showcase";

const SHOWCASE_SEATS = [0, 1, 2].map((color) => ({ name: "", color }));
const NOTHING: ReadonlySet<string> = new Set();
const EXTRA_RULES = { tunnel: "tunnels", station: "stations" } as const;
const RULE_NAMES = Object.keys(EXTRA_RULES) as (keyof typeof EXTRA_RULES)[];

interface Props {
  settings: TrainSettings;
  onChange: (settings: TrainSettings) => void;
}

export function HomeMaps({ settings, onChange }: Props) {
  const { t } = useI18n();
  return (
    <section className="flex flex-col gap-1.5">
      <h2 className="text-sm font-semibold">{t.train.maps.title}</h2>
      <MapPicker value={settings.mapId} onChange={(mapId) => onChange({ ...settings, mapId })} />
    </section>
  );
}

/** For a game against bots, which has no waiting room to choose these in. */
export function HomeExtraRules({ settings, onChange }: Props) {
  const { t } = useI18n();
  const chosen = RULE_NAMES.filter((rule) => settings[EXTRA_RULES[rule]]);
  return (
    <>
      <div className="flex items-center gap-3">
        <span className="w-24 shrink-0 text-sm leading-tight font-semibold">{t.train.extraRules}</span>
        <ToggleGroup
          aria-label={t.train.extraRules}
          multiple
          variant="outline"
          spacing={1}
          className="grid flex-1 grid-cols-2"
          value={chosen}
          onValueChange={(rules: string[]) =>
            onChange({
              ...settings,
              tunnels: rules.includes("tunnel"),
              stations: rules.includes("station"),
            })
          }
        >
          {RULE_NAMES.map((rule) => (
            <ToggleGroupItem
              key={rule}
              value={rule}
              className="h-11 bg-card px-1 font-bold aria-pressed:bg-primary aria-pressed:text-primary-foreground"
            >
              {t.train[rule].name}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      {chosen.map((rule) => (
        <p key={rule} className="text-sm text-pretty text-muted-foreground">
          <b className="text-foreground">{t.train[rule].name}.</b>{" "}
          {rule === "tunnel" ? t.train.maps[settings.mapId].tunnels : t.train.station.hint}
        </p>
      ))}
    </>
  );
}

export function HomeShowcase({ settings: { mapId } }: Pick<Props, "settings">) {
  return (
    <div className="h-[26rem] lg:h-full">
      <Board
        key={mapId}
        view={{ mapId, tunnels: false, stationOwners: {}, owners: SHOWCASE[mapId] }}
        seats={SHOWCASE_SEATS}
        claimable={NOTHING}
        destinations={NOTHING}
        focus={null}
        selectedRoute={null}
        onSelectRoute={() => {}}
      />
    </div>
  );
}
