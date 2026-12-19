"use client";

import { useCallback, useState, type KeyboardEvent, type ReactNode } from "react";
import statePaths from "@data/us_state_paths.json";
import cities from "@data/cities.json";
import { projectLatLon } from "@/lib/geo/projection";
import { dodgePoints } from "@/lib/geo/dodge";

const { viewBox, paths } = statePaths as {
  viewBox: string;
  paths: Record<string, string>;
};

export const CITY_POINTS = cities
  .map((city) => {
    const xy = projectLatLon(city.lat, city.lon);
    if (!xy) return null;
    return { city, x: xy[0], y: xy[1] };
  })
  .filter((p): p is { city: (typeof cities)[number]; x: number; y: number } => p !== null);

export type CityPoint = (typeof CITY_POINTS)[number];

const MIN_MARKER_SEPARATION = 6;
const MARKER_POINTS = dodgePoints(CITY_POINTS, MIN_MARKER_SEPARATION);

export interface MarkerKeyboardProps {
  tabIndex: number;
  onKeyDownExtra: (e: KeyboardEvent<SVGCircleElement>) => void;
}

interface Props {
  ariaLabel: string;
  renderMarker: (
    point: CityPoint,
    isSelected: boolean,
    onSelect: () => void,
    keyboard?: MarkerKeyboardProps,
  ) => ReactNode;
  onSelectCity: (cityId: string) => void;
  selectedCityId: string | null;
  pinnedCityIds?: string[];
  heatmap?: ReactNode;
}

/** High-contrast callout pill rendered above all markers so selected and
 * compared cities are legible at desktop and mobile sizes alike. */
function SelectedCityCallout({ point }: { point: CityPoint }) {
  const { city, x, y } = point;
  const label = `${city.city}, ${city.state}`;
  const charWidth = 5.8;
  const paddingX = 8;
  const boxWidth = Math.max(48, label.length * charWidth + paddingX * 2);
  const boxHeight = 19;
  const leaderLength = 15;
  const flipBelow = y < boxHeight + leaderLength + 4;
  const boxY = flipBelow ? y + leaderLength : y - leaderLength - boxHeight;
  const [viewMinX, , viewW] = viewBox.split(" ").map(Number);
  let boxX = x - boxWidth / 2;
  boxX = Math.max(viewMinX + 3, Math.min(boxX, viewMinX + viewW - boxWidth - 3));

  return (
    <g pointerEvents="none" aria-hidden="true">
      <line
        x1={x}
        y1={y}
        x2={x}
        y2={flipBelow ? boxY : boxY + boxHeight}
        stroke="#1E3A5F"
        strokeWidth={1.3}
        className="dark:stroke-sky-200"
      />
      <rect
        x={boxX}
        y={boxY}
        width={boxWidth}
        height={boxHeight}
        rx={4}
        fill="#1E3A5F"
        stroke="#FFFFFF"
        strokeWidth={0.8}
        className="dark:fill-slate-100 dark:stroke-slate-900"
      />
      <text
        x={boxX + boxWidth / 2}
        y={boxY + boxHeight / 2}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={10.5}
        fill="#FFFFFF"
        className="dark:fill-slate-950"
        style={{ fontWeight: 600 }}
      >
        {label}
      </text>
    </g>
  );
}

/** Finds the nearest city marker in the requested arrow direction so keyboard
 * users can navigate the US map spatially with Arrow keys (1 Tab stop total
 * via roving tabindex instead of 512 Tab stops). */
function findDirectionalNeighbor(currentIndex: number, key: string): number | null {
  if (key === "Home") return 0;
  if (key === "End") return MARKER_POINTS.length - 1;

  const origin = MARKER_POINTS[currentIndex];
  if (!origin) return null;

  let bestIndex = -1;
  let bestScore = Infinity;

  for (let i = 0; i < MARKER_POINTS.length; i++) {
    if (i === currentIndex) continue;
    const p = MARKER_POINTS[i];
    const dx = p.x - origin.x;
    const dy = p.y - origin.y;

    let primary = 0;
    let secondary = 0;
    if (key === "ArrowRight") {
      if (dx <= 0.5) continue;
      primary = dx;
      secondary = Math.abs(dy);
    } else if (key === "ArrowLeft") {
      if (dx >= -0.5) continue;
      primary = -dx;
      secondary = Math.abs(dy);
    } else if (key === "ArrowDown") {
      if (dy <= 0.5) continue;
      primary = dy;
      secondary = Math.abs(dx);
    } else if (key === "ArrowUp") {
      if (dy >= -0.5) continue;
      primary = -dy;
      secondary = Math.abs(dx);
    } else {
      return null;
    }

    // Prefer markers aligned along the travel axis while staying close.
    const score = primary + secondary * 2.2;
    if (score < bestScore) {
      bestScore = score;
      bestIndex = i;
    }
  }

  return bestIndex >= 0 ? bestIndex : null;
}

export function BaseSvgMap({ ariaLabel, renderMarker, onSelectCity, selectedCityId, pinnedCityIds, heatmap }: Props) {
  const calloutIds = new Set<string>(pinnedCityIds ?? []);
  if (selectedCityId) calloutIds.add(selectedCityId);
  const calloutPoints = MARKER_POINTS.filter((p) => calloutIds.has(p.city.id));

  const [focusedCityId, setFocusedCityId] = useState<string | null>(null);

  const activeTabCityId =
    focusedCityId ?? selectedCityId ?? (MARKER_POINTS.length > 0 ? MARKER_POINTS[0].city.id : null);

  const handleMarkerKeyDown = useCallback((index: number, e: KeyboardEvent<SVGCircleElement>) => {
    if (
      e.key !== "ArrowRight" &&
      e.key !== "ArrowLeft" &&
      e.key !== "ArrowUp" &&
      e.key !== "ArrowDown" &&
      e.key !== "Home" &&
      e.key !== "End"
    ) {
      return;
    }
    const nextIndex = findDirectionalNeighbor(index, e.key);
    if (nextIndex === null) return;
    e.preventDefault();
    const nextPoint = MARKER_POINTS[nextIndex];
    setFocusedCityId(nextPoint.city.id);
    const target = e.currentTarget.ownerSVGElement?.querySelector<SVGCircleElement>(`[data-city-id="${nextPoint.city.id}"]`);
    target?.focus();
  }, []);

  return (
    <div
      data-testid="map-frame"
      className="relative aspect-[8/5] w-full overflow-hidden rounded-xl border border-[var(--ms-border)] bg-[var(--ms-surface-elevated)] shadow-xs"
    >
      {heatmap}
      <svg viewBox={viewBox} role="group" aria-label={ariaLabel} className="relative h-full w-full">
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth={0.85}
          className="text-slate-400 dark:text-slate-600"
          aria-hidden="true"
        >
          {Object.entries(paths).map(([code, d]) => (
            <path key={code} d={d} />
          ))}
        </g>
        <g>
          {MARKER_POINTS.map((point, index) => {
            const isSelected = calloutIds.has(point.city.id);
            const isTabStop = point.city.id === activeTabCityId;
            return (
              <g key={point.city.id}>
                {renderMarker(
                  point,
                  isSelected,
                  () => {
                    setFocusedCityId(point.city.id);
                    onSelectCity(point.city.id);
                  },
                  {
                    tabIndex: isTabStop ? 0 : -1,
                    onKeyDownExtra: (e) => handleMarkerKeyDown(index, e),
                  },
                )}
              </g>
            );
          })}
        </g>
        {calloutPoints.map((point) => (
          <SelectedCityCallout key={point.city.id} point={point} />
        ))}
      </svg>
    </div>
  );
}
