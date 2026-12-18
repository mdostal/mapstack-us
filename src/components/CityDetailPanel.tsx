"use client";

import { baseColorForIndex } from "@/lib/palette/ramps";
import { resolveActiveLayer, activeLayerKey, type ActiveLayer } from "@/lib/active-layers";
import type { DatasetTimeContext } from "@/lib/datasets/types";
import cities from "@data/cities.json";

const CITY_BY_ID = new Map(cities.map((c) => [c.id, c]));

interface Props {
  cityId: string | null;
  active: ActiveLayer[];
  year: number | null;
  onAddToComparison?: (cityId: string) => void;
  isInComparison?: boolean;
  comparisonAtCap?: boolean;
}

export function CityDetailPanel({ cityId, active, year, onAddToComparison, isInComparison, comparisonAtCap }: Props) {
  if (!cityId) return null;
  const city = CITY_BY_ID.get(cityId);
  if (!city) return null;

  const context: DatasetTimeContext | undefined = year !== null ? { year } : undefined;

  return (
    <div
      data-testid="city-detail"
      className="rounded-lg border border-[var(--ms-border)] bg-[var(--ms-surface-elevated)] p-3.5 text-sm shadow-xs"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-[var(--ms-ink)]">
            {city.city}, {city.state}
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--ms-muted)] tabular-nums">
            Pop {city.pop.toLocaleString()} · Elev {city.elevation_ft.toLocaleString()} ft · {city.koppen}
          </p>
        </div>
        {onAddToComparison && !isInComparison && (
          <button
            type="button"
            onClick={() => onAddToComparison(cityId)}
            disabled={comparisonAtCap}
            title={comparisonAtCap ? "Comparison is full -- remove a city first" : "Add to comparison"}
            className="min-h-[32px] shrink-0 rounded-md border border-[var(--ms-border)] bg-[var(--ms-surface)] px-2.5 py-1 text-xs font-semibold text-[var(--ms-primary)] transition-colors hover:bg-[var(--ms-primary-soft)] disabled:cursor-not-allowed disabled:opacity-45"
          >
            + Compare
          </button>
        )}
        {isInComparison && (
          <span className="shrink-0 rounded-full bg-[var(--ms-primary-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--ms-primary)]">
            In comparison
          </span>
        )}
      </div>

      {active.length === 0 ? (
        <p className="mt-2.5 text-xs leading-relaxed text-[var(--ms-muted)]">
          No layers active. Add a layer or pick a starter stack to inspect scores for {city.city}.
        </p>
      ) : (
        <ul className="mt-3 flex flex-col gap-2 border-t border-[var(--ms-border)] pt-2.5">
          {active.map((item, index) => {
            const resolved = resolveActiveLayer(item);
            if (!resolved) return null;
            const result = resolved.dataset.getValue(cityId, resolved.layer.id, context);
            const color = baseColorForIndex(index, active.length);
            return (
              <li
                key={activeLayerKey(item)}
                data-testid="city-detail-row"
                className="flex items-start gap-2 text-xs"
              >
                <span
                  className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: color }}
                  aria-hidden
                />
                <span className="text-[var(--ms-neutral)] tabular-nums">
                  <span className="font-semibold text-[var(--ms-ink)]">
                    {resolved.dataset.label}: {resolved.layer.label}
                  </span>{" "}
                  — {result ? result.detail : "No data for this layer."}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
