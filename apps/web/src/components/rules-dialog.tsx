"use client";

import { routePoints } from "@kj/game";
import { CircleHelpIcon } from "lucide-react";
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

export function RulesDialog({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n();
  const { rules } = t;
  const sections = [
    [rules.locoTitle, rules.loco],
    [rules.doubleTitle, rules.double],
    [rules.tunnelTitle, rules.tunnel],
    [rules.stationTitle, rules.station],
    [rules.endTitle, rules.end],
  ] as const;
  return (
    <Dialog>
      <DialogTrigger
        render={
          compact ? (
            <Button
              variant="ghost"
              size="icon"
              className="size-10"
              aria-label={rules.title}
              title={rules.title}
            />
          ) : (
            <Button variant="ghost" className="h-10 px-3 font-bold" />
          )
        }
      >
        <CircleHelpIcon className="size-4.5" />
        {!compact && rules.title}
      </DialogTrigger>
      <DialogContent
        closeLabel={t.close}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto leading-relaxed sm:max-w-lg"
      >
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold">{rules.title}</DialogTitle>
          <DialogDescription className="text-foreground">{rules.intro}</DialogDescription>
        </DialogHeader>
        <section>
          <h3 className="font-extrabold">{rules.turnTitle}</h3>
          <dl className="mt-1 flex flex-col gap-2">
            {rules.turn.map(([name, text]) => (
              <div key={name}>
                <dt className="font-bold">{name}</dt>
                <dd className="text-muted-foreground">{text}</dd>
              </div>
            ))}
          </dl>
        </section>
        {sections.map(([name, text]) => (
          <section key={name}>
            <h3 className="font-extrabold">{name}</h3>
            <p className="text-muted-foreground">{text}</p>
          </section>
        ))}
        <section>
          <h3 className="font-extrabold">{rules.scoreTitle}</h3>
          <table className="mt-1 w-full text-center tabular-nums">
            <tbody>
              {(
                [
                  [rules.length, (n: number) => n],
                  [rules.points, routePoints],
                ] as const
              ).map(([label, value]) => (
                <tr key={label} className="border-t">
                  <th className="py-1.5 text-left font-bold">{label}</th>
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <td key={n}>{value(n)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </DialogContent>
    </Dialog>
  );
}
