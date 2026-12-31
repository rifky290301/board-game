"use client";

import { LONGEST_PATH_BONUS, routePoints, STATION_POINTS } from "@kj/game/train";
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
import { SLOT_HEIGHT } from "./board-geometry";
import { useI18n } from "@/lib/i18n";
import { OPEN_ROUTE_PAINT } from "./palette";
import { useScene } from "@/lib/scene";

export function RulesDialog({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n();
  const { rules } = t.train;
  const sections = [
    [rules.locoTitle, rules.loco],
    [rules.doubleTitle, rules.double],
    [rules.tunnelTitle, rules.tunnel],
    [rules.stationTitle, rules.station],
    [rules.endTitle, rules.end],
  ] as const;
  const scores = [
    [rules.scoreDone, rules.scoreTicketPlus, rules.scoreDoneText],
    [rules.scoreFailed, rules.scoreTicketMinus, rules.scoreFailedText],
    [rules.scoreLongest, `+${LONGEST_PATH_BONUS}`, rules.scoreLongestText],
    [rules.scoreStation, `+${STATION_POINTS}`, rules.scoreStationText],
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
        className="flex max-h-[80dvh] flex-col leading-relaxed sm:max-w-lg"
      >
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold">{rules.title}</DialogTitle>
          <DialogDescription className="text-foreground">{rules.intro}</DialogDescription>
        </DialogHeader>
        {/* Only this part scrolls. It takes the focus, so that the arrow keys work right away. */}
        <div
          role="region"
          aria-label={rules.title}
          tabIndex={0}
          className="no-scrollbar -mx-4 -mb-4 flex min-h-0 flex-col gap-4 overflow-y-auto rounded-b-xl px-4 pb-4 outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset"
        >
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
          <section>
            <h3 className="font-extrabold">{rules.scoreTitle}</h3>
            <p className="text-muted-foreground">{rules.scoreIntro}</p>
            <table className="mt-2 w-full table-fixed text-center tabular-nums">
              <caption className="text-left font-bold">{rules.scoreRoutes}</caption>
              <tbody>
                {(
                  [
                    [rules.length, (n: number) => n],
                    [rules.points, (n: number) => `+${routePoints(n)}`],
                  ] as const
                ).map(([label, value]) => (
                  <tr key={label} className="border-t first:border-t-0 last:font-bold">
                    <th scope="row" className="w-1/4 py-1 text-left font-normal text-muted-foreground">
                      {label}
                    </th>
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <td key={n}>{value(n)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <dl className="mt-2 flex flex-col">
              {scores.map(([name, points, text]) => (
                <div key={name} className="grid grid-cols-[1fr_auto] gap-x-4 border-t py-2">
                  <dt className="font-bold">{name}</dt>
                  <dd className="text-right font-extrabold tabular-nums">{points}</dd>
                  <dd className="col-span-2 text-muted-foreground">{text}</dd>
                </div>
              ))}
            </dl>
            <p className="border-t pt-2 text-muted-foreground">{rules.scoreTie}</p>
          </section>
          <section>
            <h3 className="font-extrabold">{rules.marksTitle}</h3>
            <dl className="mt-1 flex flex-col gap-2">
              {(
                [
                  ["claimable", rules.claimableMark, rules.claimable],
                  ["tunnel", rules.tunnelMark, rules.tunnelRoute],
                ] as const
              ).map(([mark, name, text]) => (
                <div key={mark} className="grid grid-cols-[auto_1fr] items-center gap-x-3">
                  <RouteSample mark={mark} />
                  <div>
                    <dt className="font-bold">{name}</dt>
                    <dd className="text-muted-foreground">{text}</dd>
                  </div>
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
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** A short grey route, drawn with the same mark as on the map. */
function RouteSample({ mark }: { mark: "claimable" | "tunnel" }) {
  const { scene } = useScene();
  const paint = OPEN_ROUTE_PAINT[scene].any;
  const claimable = mark === "claimable";
  return (
    <svg
      viewBox="0 0 68 28"
      className="w-17 rounded-md border bg-(--city)"
      data-scene={scene}
      aria-hidden
    >
      <line
        x1={5}
        x2={63}
        y1={14}
        y2={14}
        stroke={claimable ? "var(--map-ink)" : "var(--tunnel)"}
        strokeWidth={SLOT_HEIGHT + (claimable ? 6 : 12)}
        strokeDasharray={claimable ? undefined : "4 4"}
      />
      {[8, 35].map((x) => (
        <rect
          key={x}
          x={x}
          y={14 - SLOT_HEIGHT / 2}
          width={25}
          height={SLOT_HEIGHT}
          rx={3.5}
          fill={paint.fill}
          stroke={claimable ? "var(--map-paper)" : paint.edge}
          strokeWidth={claimable ? 1.2 : 1.6}
        />
      ))}
    </svg>
  );
}
