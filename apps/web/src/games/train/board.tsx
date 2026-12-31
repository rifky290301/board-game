"use client";

import type { SeatView } from "@kj/game";
import {
  getMap,
  isTunnel,
  SINGLE_LANE_PLAYERS,
  type City,
  type GameView,
  type MapId,
  type Route,
  type Ticket,
} from "@kj/game/train";
import { MaximizeIcon, MinusIcon, PlusIcon, WaypointsIcon } from "lucide-react";
import {
  memo,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { usePanZoom } from "@/hooks/use-pan-zoom";
import { labelPosition, routeShapes, SLOT_HEIGHT, type RouteShape } from "./board-geometry";
import { useI18n } from "@/lib/i18n";
import { playerColor, playerLine } from "@/lib/palette";
import { OPEN_ROUTE_PAINT, SYMBOL_PATHS } from "./palette";
import { useScene } from "@/lib/scene";
import type { Scene } from "@/lib/scene/config";
import { MapOutline, MapScene } from "./scenery";

/** How far from a route or a place a tap still counts, in screen pixels. */
const TAP_REACH = 20;
const CITY_TAP_REACH = 36;

interface BoardProps {
  view: Pick<GameView, "mapId" | "owners" | "tunnels" | "stationOwners">;
  seats: Pick<SeatView, "color" | "name">[];
  /** Routes the player can pay for right now. */
  claimable: ReadonlySet<string>;
  /** Places on the player's own tickets. */
  destinations: ReadonlySet<string>;
  /** A ticket to point out on the map. */
  focus: Ticket | null;
  selectedRoute: string | null;
  onSelectRoute: (routeId: string) => void;
  /** While set, taps choose a place for a station instead of a route. */
  onSelectCity?: ((cityId: string) => void) | null;
  /** Points out the routes that one player has claimed, with everything else in the background. */
  network?: { you: number; shown: number | null; onToggle: (player: number) => void };
  /** An extra button above the zoom buttons. */
  action?: ReactNode;
}

export function Board({
  view,
  seats,
  claimable,
  destinations,
  focus,
  selectedRoute,
  onSelectRoute,
  onSelectCity = null,
  network,
  action,
}: BoardProps) {
  const { t } = useI18n();
  const { scene } = useScene();
  const map = getMap(view.mapId);
  const shapes = useMemo(() => routeShapes(map), [map]);
  const svgRef = useRef<SVGSVGElement>(null);
  const groupRef = useRef<SVGGElement>(null);
  const buttonsRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const panZoom = usePanZoom(svgRef, groupRef, buttonsRef, {
    width: map.width,
    height: map.height,
    focus: map.centre,
    readableScale: 0.62,
  });

  useEffect(() => {
    if (focus) panZoom.reveal([map.city.get(focus.a)!, map.city.get(focus.b)!]);
  }, [focus, map, panZoom]);

  const shownPlayer = network?.shown ?? null;
  const networkShown = shownPlayer !== null;
  /** Whose routes and places stay clear while the rest steps back. */
  const clearPlayer = shownPlayer ?? network?.you;
  const clearShapes = shapes.filter(
    ({ route }) => clearPlayer !== undefined && view.owners[route.id] === clearPlayer,
  );
  const clearCities = new Set(clearShapes.flatMap(({ route }) => [route.a, route.b]));

  // Only when another network is chosen: a new route must not move the map by itself.
  const revealNetwork = useEffectEvent(() =>
    panZoom.reveal([...clearCities].map((id) => map.city.get(id)!)),
  );
  useEffect(() => {
    if (shownPlayer !== null) revealNetwork();
  }, [shownPlayer]);

  const routeNear = (event: MouseEvent) => {
    const { x, y, scale } = panZoom.toMap(event.clientX, event.clientY);
    let nearest: RouteShape | null = null;
    let best = TAP_REACH / scale;
    for (const shape of shapes) {
      const distance = distanceToLine(x, y, shape.line);
      if (distance < best) {
        best = distance;
        nearest = shape;
      }
    }
    return nearest?.route.id ?? null;
  };

  const cityNear = (event: MouseEvent) => {
    const { x, y, scale } = panZoom.toMap(event.clientX, event.clientY);
    const nearest = map.cities
      .filter((city) => view.stationOwners[city.id] === undefined)
      .map((city) => ({ id: city.id, distance: Math.hypot(city.x - x, city.y - y) }))
      .reduce((best, city) => (city.distance < best.distance ? city : best));
    return nearest.distance <= CITY_TAP_REACH / scale ? nearest.id : null;
  };

  const focusA = focus && map.city.get(focus.a)!;
  const focusB = focus && map.city.get(focus.b)!;
  // The two places of the chosen ticket come last, so that nothing covers their names.
  const cities = focus
    ? [...map.cities.filter((city) => city !== focusA && city !== focusB), focusA!, focusB!]
    : map.cities;

  /** With few players, claiming one half of a double route closes the other. */
  const isClosed = ({ id, twin }: Route) =>
    view.owners[id] === undefined &&
    twin !== null &&
    view.owners[twin] !== undefined &&
    seats.length <= SINGLE_LANE_PLAYERS;

  const highlighted = selectedRoute ?? (onSelectCity ? null : hovered);
  const highlightedShape = shapes.find((s) => s.route.id === highlighted);
  // A place for a station can be anywhere, so then the map stays as clear as it is.
  const ticketShown = focus !== null && !onSelectCity && !networkShown;

  /** How clearly a route is drawn: what matters least at the moment steps back the most. */
  const routeOpacity = (route: Route) => {
    const owner = view.owners[route.id];
    const clear = owner !== undefined && owner === clearPlayer;
    if (networkShown) return clear ? 1 : owner === undefined ? 0.22 : 0.25;
    // A station is about the claimed routes.
    if (owner === undefined && (isClosed(route) || onSelectCity)) return 0.22;
    // You may be looking for a way between two places, so the colours can still be read.
    if (ticketShown && !clear && route.id !== highlighted) return 0.45;
    return 1;
  };

  const near = onSelectCity ? cityNear : routeNear;

  return (
    <div className="relative size-full overflow-hidden bg-sea" data-scene={scene}>
      <svg
        ref={svgRef}
        className="size-full touch-none select-none"
        style={{ cursor: hovered ? "pointer" : "grab" }}
        data-choosing-city={onSelectCity ? true : undefined}
        role="group"
        aria-label={t.train.maps.label(t.train.maps[view.mapId].name)}
        onClick={(event) => {
          if (panZoom.wasDragged()) return;
          const id = near(event);
          if (id) (onSelectCity ?? onSelectRoute)(id);
        }}
        onPointerMove={(event) => {
          if (event.pointerType === "mouse") setHovered(event.buttons ? null : near(event));
        }}
        onPointerLeave={() => setHovered(null)}
      >
        <g ref={groupRef}>
          <MapScene mapId={view.mapId} night={scene === "night"} />
          {(networkShown || ticketShown) && (
            // Mutes the city, far beyond the edges of the map.
            <rect
              data-veil
              x={-3000}
              y={-3000}
              width={7200}
              height={7000}
              fill="var(--city)"
              fillOpacity={0.55}
            />
          )}
          {networkShown && (
            <g data-network={shownPlayer} opacity={0.5}>
              <g className="animate-glow" stroke={playerColor(seats[shownPlayer]!.color)}>
                {clearShapes.map(({ route, line }) => {
                  const [a, b] = [map.city.get(route.a)!, map.city.get(route.b)!];
                  return (
                    <path
                      key={route.id}
                      d={`M${a.x} ${a.y}L${line.x1} ${line.y1}L${line.x2} ${line.y2}L${b.x} ${b.y}`}
                      fill="none"
                      strokeWidth={SLOT_HEIGHT + 26}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  );
                })}
              </g>
            </g>
          )}
          {highlightedShape && (
            <line
              {...highlightedShape.line}
              stroke="var(--map-ink)"
              strokeOpacity={0.35}
              strokeWidth={30}
              strokeLinecap="round"
            />
          )}
          {/* Below all routes, so that a tunnel never covers the other half of a double route. */}
          {shapes
            .filter(({ route }) => isTunnel(view, route) && !isClosed(route) && !onSelectCity && !networkShown)
            .map(({ route, line }) => (
              <line
                key={route.id}
                {...line}
                opacity={routeOpacity(route)}
                stroke="var(--tunnel)"
                strokeWidth={SLOT_HEIGHT + 12}
                strokeDasharray="4 4"
              />
            ))}
          {shapes.map((shape) => {
            const { route } = shape;
            const owner = view.owners[route.id];
            const seat = owner === undefined ? undefined : seats[owner];
            const names = `${map.city.get(route.a)!.name} – ${map.city.get(route.b)!.name}`;
            return (
              <RouteLine
                key={route.id}
                shape={shape}
                scene={scene}
                owner={seat ? playerColor(seat.color) : null}
                opacity={routeOpacity(route)}
                claimable={claimable.has(route.id) && !onSelectCity && !networkShown}
                label={[
                  names,
                  t.train.colors[route.color],
                  t.train.route.trains(route.length),
                  ...(isTunnel(view, route) ? [t.train.tunnel.name] : []),
                ].join(", ")}
                onSelect={onSelectRoute}
              />
            );
          })}
          {focusA && focusB && (
            <g strokeLinecap="round" strokeDasharray="0.1 11">
              {(
                [
                  ["var(--map-paper)", 8],
                  ["var(--map-ink)", 5],
                ] as const
              ).map(([stroke, strokeWidth]) => (
                <line
                  key={stroke}
                  x1={focusA.x}
                  y1={focusA.y}
                  x2={focusB.x}
                  y2={focusB.y}
                  stroke={stroke}
                  strokeWidth={strokeWidth}
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </g>
          )}
          {cities.map((city) => {
            const focused = city === focusA || city === focusB;
            const stationOwner = view.stationOwners[city.id];
            const station = stationOwner === undefined ? undefined : seats[stationOwner];
            const available = onSelectCity !== null && !station;
            const { textAnchor, ...label } = labelPosition(city, station ? 3 : available ? 1 : 0);
            // While one ticket is chosen, the places of the other tickets step back.
            const marked = focus ? focused : destinations.has(city.id);
            // Among the routes of a rival, your destinations would look like theirs.
            const yours = marked && (focused || !networkShown || shownPlayer === network!.you);
            const muted = !yours && !clearCities.has(city.id) && stationOwner !== clearPlayer;
            return (
              <g
                key={city.id}
                data-focused={focused || undefined}
                opacity={muted && networkShown ? 0.4 : muted && ticketShown ? 0.55 : undefined}
                {...(available && {
                  role: "button",
                  tabIndex: 0,
                  "aria-label": t.train.station.buildAt(city.name),
                  className: "outline-none focus-visible:[&>circle]:stroke-ring",
                  onKeyDown: (event: KeyboardEvent) => {
                    if (event.key !== "Enter" && event.key !== " ") return;
                    event.preventDefault();
                    onSelectCity(city.id);
                  },
                })}
              >
                {focused && (
                  <>
                    <circle
                      key={focus!.id}
                      cx={city.x}
                      cy={city.y}
                      r={22}
                      fill="var(--map-ink)"
                      className="origin-center animate-locate [transform-box:fill-box]"
                    />
                    <circle
                      cx={city.x}
                      cy={city.y}
                      r={20}
                      fill="var(--map-paper)"
                      stroke="var(--map-ink)"
                      strokeWidth={5}
                    />
                  </>
                )}
                {station && <StationMark city={city} color={playerColor(station.color)} />}
                {available && (
                  <circle
                    cx={city.x}
                    cy={city.y}
                    r={hovered === city.id ? 19 : 15}
                    fill="var(--map-paper)"
                    stroke="var(--map-ink)"
                    strokeWidth={2.5}
                  />
                )}
                <circle
                  cx={city.x}
                  cy={city.y}
                  r={marked ? 11 : 9}
                  fill={marked ? "var(--map-ink)" : "var(--map-paper)"}
                  stroke="var(--map-ink)"
                  strokeWidth={4}
                />
                {marked && !focused && <circle cx={city.x} cy={city.y} r={4.5} fill="var(--map-paper)" />}
                {focused ? (
                  <NameTag city={city} mapWidth={map.width} above={city.y > map.height - 120} />
                ) : (
                  <text
                    {...label}
                    textAnchor={textAnchor}
                    fill="var(--map-ink)"
                    fontWeight={marked ? 800 : 700}
                    stroke="var(--map-paper)"
                    strokeWidth={4.5}
                    strokeLinejoin="round"
                    paintOrder="stroke"
                    style={{ fontSize: "var(--label-size, 17px)" }}
                  >
                    {city.name}
                  </text>
                )}
              </g>
            );
          })}
        </g>
      </svg>
      <div ref={buttonsRef} className="absolute right-2 bottom-2 flex flex-col items-end gap-1.5 lg:gap-2">
        {action}
        {network && (
          <NetworkButton
            color={seats[network.you]!.color}
            pressed={shownPlayer === network.you}
            disabled={!Object.values(view.owners).includes(network.you)}
            onClick={() => network.onToggle(network.you)}
          />
        )}
        <div className="flex flex-col overflow-hidden rounded-lg border bg-card shadow-sm">
          {(
            [
              [PlusIcon, t.train.game.zoomIn, () => panZoom.zoomBy(1.5)],
              [MinusIcon, t.train.game.zoomOut, () => panZoom.zoomBy(1 / 1.5)],
              [MaximizeIcon, t.train.game.zoomFit, () => panZoom.showAll()],
            ] as const
          ).map(([Icon, label, run]) => (
            <button
              key={label}
              type="button"
              aria-label={label}
              title={label}
              onClick={run}
              className="grid size-10 place-items-center not-first:border-t hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
            >
              <Icon className="size-4.5" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function NetworkButton({
  color,
  pressed,
  disabled,
  onClick,
}: {
  color: number;
  pressed: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      aria-pressed={pressed}
      aria-label={t.train.game.networkLabel}
      title={disabled ? t.train.game.networkNone : t.train.game.networkLabel}
      disabled={disabled}
      onClick={onClick}
      // The colour of the routes that it points out.
      style={{ "--own": playerColor(color), "--own-line": playerLine(color) } as CSSProperties}
      className="group flex h-10.5 items-center justify-center gap-2 rounded-lg border bg-card text-sm font-bold shadow-sm outline-none enabled:hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring max-xl:w-10.5 xl:px-3 aria-pressed:border-white aria-pressed:bg-(--own) aria-pressed:text-white aria-pressed:enabled:hover:bg-(--own)"
    >
      <WaypointsIcon
        className="size-5.5 text-(--own-line) group-disabled:text-muted-foreground/60 group-aria-pressed:text-white"
        strokeWidth={2.4}
        aria-hidden
      />
      <span className="group-disabled:text-muted-foreground/80 max-xl:hidden">{t.train.game.network}</span>
    </button>
  );
}

/** A station building behind a place, in the colour of its owner. */
function StationMark({ city, color }: { city: City; color: string }) {
  return (
    <path
      data-station={city.id}
      d="M0 -24 18 -10V15Q18 18 15 18H-15Q-18 18 -18 15V-10Z"
      transform={`translate(${city.x} ${city.y})`}
      fill={color}
      stroke="#fff"
      strokeWidth={3}
      strokeLinejoin="round"
    />
  );
}

/** Space between a name tag and the edge of the map. */
const EDGE_GAP = 6;

/** A place name that keeps its size on screen at any zoom, and stays on the map. */
function NameTag({ city, mapWidth, above }: { city: City; mapWidth: number; above: boolean }) {
  const half = "var(--tag-half, 0px) * var(--tag-scale, 1)";
  const x = `clamp(${half}, ${city.x}px, ${mapWidth}px - ${half})`;
  const y = `${city.y + (above ? -28 : 28)}px`;
  return (
    <g style={{ transform: `translate(${x}, ${y}) scale(var(--tag-scale, 1))` }}>
      <rect y={above ? -26 : 0} height={26} rx={6} fill="var(--map-ink)" />
      <text
        ref={(text) => {
          if (!text) return;
          // The width depends on the font, so the tag is fitted around the drawn text.
          const width = text.getComputedTextLength() + 18;
          const rect = text.previousElementSibling!;
          rect.setAttribute("x", String(-width / 2));
          rect.setAttribute("width", String(width));
          text.parentElement!.style.setProperty("--tag-half", `${width / 2 + EDGE_GAP}px`);
        }}
        y={above ? -7.5 : 18.5}
        textAnchor="middle"
        fill="var(--map-paper)"
        fontWeight={800}
        fontSize={16}
      >
        {city.name}
      </text>
    </g>
  );
}

const RouteLine = memo(function RouteLine({
  shape,
  scene,
  owner,
  opacity,
  claimable,
  label,
  onSelect,
}: {
  shape: RouteShape;
  scene: Scene;
  owner: string | null;
  opacity: number;
  claimable: boolean;
  label: string;
  onSelect: (routeId: string) => void;
}) {
  const { route, line, slots, slotWidth, angle } = shape;

  if (owner) {
    // A claimed route becomes one solid line with a train on it.
    return (
      <g opacity={opacity}>
        <line
          {...line}
          stroke="#0a1a38"
          strokeOpacity={0.3}
          strokeWidth={SLOT_HEIGHT + 13}
          strokeLinecap="round"
        />
        <line {...line} stroke="#fff" strokeWidth={SLOT_HEIGHT + 9} strokeLinecap="round" />
        <line
          {...line}
          stroke={owner}
          strokeWidth={SLOT_HEIGHT + 3.5}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={1}
          className="animate-lay-track"
        />
        {slots.map(({ x, y }, i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${angle})`} fill="#fff">
            {[-1, 0, 1].map((n) => (
              <rect key={n} x={n * 8 - 2.75} y={-3.5} width={5.5} height={5} rx={1.2} />
            ))}
            <rect x={-slotWidth / 2 + 1} y={4} width={slotWidth - 2} height={1.4} opacity={0.6} />
          </g>
        ))}
      </g>
    );
  }

  const paint = OPEN_ROUTE_PAINT[scene][route.color];
  const symbol = route.color === "any" ? null : SYMBOL_PATHS[route.color];
  return (
    <g
      opacity={opacity}
      {...(claimable && {
        role: "button",
        tabIndex: 0,
        "aria-label": label,
        className: "outline-none focus-visible:[&>line]:stroke-ring",
        onKeyDown: (event: KeyboardEvent) => {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          onSelect(route.id);
        },
      })}
    >
      {claimable && (
        <line
          {...line}
          stroke="var(--map-ink)"
          // The heaviest mark on the map steps back further than the route that it is around.
          strokeOpacity={opacity < 1 ? 0.45 : 1}
          strokeWidth={SLOT_HEIGHT + 6}
        />
      )}
      {slots.map(({ x, y }, i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${angle})`}>
          <rect
            x={-slotWidth / 2}
            y={-SLOT_HEIGHT / 2}
            width={slotWidth}
            height={SLOT_HEIGHT}
            rx={3.5}
            fill={paint.fill}
            stroke={claimable ? "var(--map-paper)" : paint.edge}
            strokeWidth={claimable ? 1.2 : 1.6}
          />
          {symbol && (
            <path
              d={symbol}
              transform="translate(-4.25 -4.25) scale(.85)"
              fill={paint.ink}
              fillOpacity={0.9}
            />
          )}
        </g>
      ))}
    </g>
  );
});

function distanceToLine(px: number, py: number, { x1, y1, x2, y2 }: RouteShape["line"]): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const along = ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy);
  const t = Math.min(1, Math.max(0, along));
  return Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t));
}

/** A small overview that shows where a ticket leads. */
export function TicketMap({ mapId, ticket }: { mapId: MapId; ticket: Ticket }) {
  const { scene } = useScene();
  const map = getMap(mapId);
  const a = map.city.get(ticket.a)!;
  const b = map.city.get(ticket.b)!;
  return (
    <svg
      viewBox={`0 0 ${map.width} ${map.height}`}
      // The ground goes on beyond the map, so that it fills a frame of any shape.
      className="size-full overflow-visible"
      data-scene={scene}
      aria-hidden
    >
      <MapOutline mapId={mapId} night={scene === "night"} />
      <line
        x1={a.x}
        y1={a.y}
        x2={b.x}
        y2={b.y}
        stroke="var(--map-ink)"
        strokeWidth={26}
        strokeDasharray="8 48"
        strokeLinecap="round"
      />
      {[a, b].map((city) => (
        <circle
          key={city.id}
          cx={city.x}
          cy={city.y}
          r={44}
          fill="var(--map-paper)"
          stroke="var(--map-ink)"
          strokeWidth={30}
        />
      ))}
    </svg>
  );
}
