"use client";

import type { RoomView } from "@kj/game";
import type { GameView } from "@kj/game/jengges";
import { PlayerBadge } from "@/components/player-badge";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { plain, signed } from "./moves";

/** The blackboard of the post, with the points of every round. The newest round is on top. */
export function Scoreboard({ room, game }: { room: RoomView<"jengges">; game: GameView }) {
  const { score } = useI18n().t.jengges;
  const rounds = game.history.map((points, i) => ({ round: i + 1, points })).reverse();
  return (
    <div className="rounded-lg border-4 border-[#8a5f2e] bg-[#22382f] text-[#eef3ea]">
      <div className="max-h-52 overflow-y-auto">
        <table className="w-full table-fixed text-center text-sm tabular-nums">
          <caption className="sr-only">{score.title}</caption>
          <thead className="sticky top-0 bg-[#22382f]">
            <tr>
              <th scope="col" className="w-9">
                <span className="sr-only">{score.round}</span>
              </th>
              {room.seats.map((seat) => (
                <th key={seat.id} scope="col" title={seat.name} className="pt-1.5">
                  <PlayerBadge {...seat} className="mx-auto size-5.5 text-xs ring-1 ring-white/60" />
                  <span className="sr-only">{seat.name}</span>
                </th>
              ))}
            </tr>
            <tr className="border-b border-white/35 text-base">
              <th scope="row">
                <span className="sr-only">{score.total}</span>
                <span aria-hidden>Σ</span>
              </th>
              {game.players.map(({ total }, player) => (
                <td key={player} className="py-0.5 font-extrabold">
                  {plain(total)}
                </td>
              ))}
            </tr>
          </thead>
          <tbody>
            {rounds.map(({ round, points }) => (
              <tr key={round}>
                <th scope="row" className="font-semibold opacity-65">
                  {round}
                </th>
                {points.map((each, player) => (
                  <td key={player} className={cn("py-0.5", each < 0 && "text-[#ffb3a7]", each === Math.max(...points) && "font-bold")}>
                    {signed(each)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
