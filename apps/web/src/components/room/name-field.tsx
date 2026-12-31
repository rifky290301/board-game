"use client";

import { NAME_MAX_LENGTH } from "@kj/game";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useI18n } from "@/lib/i18n";

export function NameField({
  name,
  onChange,
  missing,
}: {
  name: string;
  onChange: (name: string) => void;
  /** Set after trying to continue without a name. */
  missing: boolean;
}) {
  const { t } = useI18n();
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor="player-name" className="font-bold">
        {t.home.yourName}
      </Label>
      <Input
        id="player-name"
        className="h-12 bg-card px-3 text-base font-semibold md:text-base"
        value={name}
        onChange={(event) => onChange(event.target.value)}
        maxLength={NAME_MAX_LENGTH}
        placeholder={t.home.namePlaceholder}
        autoComplete="nickname"
        aria-invalid={missing}
        aria-describedby={missing ? "player-name-error" : undefined}
      />
      {missing && (
        <p id="player-name-error" className="text-sm font-semibold text-destructive">
          {t.home.nameRequired}
        </p>
      )}
    </div>
  );
}
