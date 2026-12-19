"use client";

import { useEffect, useState } from "react";
import { resolveActiveLayer, activeLayerKey, type ActiveLayer } from "@/lib/active-layers";
import { getLayerInsights, type LayerInsights } from "@/lib/db/insights";

interface Props {
  selected: ActiveLayer[];
  year: number | null;
  onSelectCity: (cityId: string) => void;
}

/**
 * SQL-aggregate insights per selected layer (min/avg/max + top-3/bottom-3 US
 * cities from data.sqlite), plus a helpful guided empty state when 0 layers
 * are active so the dock never renders as an unexplained blank box.
 */
export function InsightsPanel({ selected, year, onSelectCity }: Props) {
  const [insights, setInsights] = useState<Record<string, LayerInsights | null>>({});
  const [error, setError] = useState(false);

  useEffect(() => {
    if (selected.length === 0) return;
    let cancelled = false;
    Promise.all(
      selected.map((layer) => getLayerInsights(layer, year).then((result) => [activeLayerKey(layer), result] as const)),
    )
      .then((entries) => {
        if (cancelled) return;
        setInsights(Object.fromEntries(entries));
        setError(false);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("Insights query failed", err);
        setError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [selected, year]);

  if (selected.length === 0) return null;

  if (error) {
    return <p className="text-xs font-medium text-red-700 dark:text-red-400">Insights are unavailable right now.</p>;
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {selected.map((layer) => {
        const resolved = resolveActiveLayer(layer);
        if (!resolved) return null;
        const key = activeLayerKey(layer);
        const layerInsights = insights[key];

        return (
          <div
            key={key}
            className="flex flex-col gap-1.5 rounded-lg border border-[var(--ms-border)] bg-[var(--ms-surface)]/70 p-3 text-xs"
          >
            <span className="font-semibold text-[var(--ms-ink)]">
              {resolved.dataset.label}: {resolved.layer.label}
            </span>
            {layerInsights === undefined ? (
              <span className="text-[var(--ms-muted)]">Loading…</span>
            ) : layerInsights === null ? (
              <span className="text-[var(--ms-muted)]">No data for this selection.</span>
            ) : (
              <>
                <span className="font-mono text-[11px] text-[var(--ms-muted)] tabular-nums">
                  min {layerInsights.min.toFixed(0)} · avg {layerInsights.avg.toFixed(0)} · max{" "}
                  {layerInsights.max.toFixed(0)} · {layerInsights.count} cities
                </span>
                <div className="mt-0.5 flex flex-col gap-0.5">
                  <span className="text-[11px] font-semibold text-[var(--ms-muted)]">Highest:</span>
                  {layerInsights.top.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => onSelectCity(c.id)}
                      aria-label={`View ${c.city}, ${c.state} on the map`}
                      className="rounded px-1 py-0.5 text-left text-[var(--ms-ink)] tabular-nums hover:bg-[var(--ms-surface-subtle)] hover:underline"
                    >
                      {c.city}, {c.state} — {c.value.toFixed(0)}
                    </button>
                  ))}
                </div>
                <div className="mt-0.5 flex flex-col gap-0.5">
                  <span className="text-[11px] font-semibold text-[var(--ms-muted)]">Lowest:</span>
                  {layerInsights.bottom.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => onSelectCity(c.id)}
                      aria-label={`View ${c.city}, ${c.state} on the map`}
                      className="rounded px-1 py-0.5 text-left text-[var(--ms-ink)] tabular-nums hover:bg-[var(--ms-surface-subtle)] hover:underline"
                    >
                      {c.city}, {c.state} — {c.value.toFixed(0)}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
