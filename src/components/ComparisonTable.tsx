"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import cities from "@data/cities.json";
import { activeLayerKey, isSameLayer, resolveActiveLayer, type ActiveLayer } from "@/lib/active-layers";
import { sortByKeys } from "@/lib/power-user/sort";
import { resolveSortKeys, type SortSpec } from "@/lib/power-user/resolve-sort-keys";
import type { DatasetTimeContext } from "@/lib/datasets/types";

interface Props {
  selected: ActiveLayer[];
  year?: number | null;
  selectedCityId?: string | null;
  onSelectCity?: (cityId: string) => void;
  sortKeys: SortSpec[];
  onSortKeysChange: (sortKeys: SortSpec[]) => void;
  visibleCityIds?: Set<string> | null;
}

const PAGE_SIZES = [50, 100, 250, 600] as const;

export function ComparisonTable({
  selected,
  year = null,
  selectedCityId = null,
  onSelectCity,
  sortKeys,
  onSortKeysChange,
  visibleCityIds = null,
}: Props) {
  const context: DatasetTimeContext | undefined = useMemo(() => (year !== null ? { year } : undefined), [year]);
  const selectedRowRef = useRef<HTMLTableRowElement>(null);
  const [pageSize, setPageSize] = useState<number>(600);
  const [page, setPage] = useState<number>(0);
  const [density, setDensity] = useState<"compact" | "full">("compact");

  const visibleCities = useMemo(
    () => (visibleCityIds ? cities.filter((c) => visibleCityIds.has(c.id)) : cities),
    [visibleCityIds],
  );

  const sortedCities = useMemo(
    () => sortByKeys(visibleCities, resolveSortKeys(sortKeys, context)),
    [visibleCities, sortKeys, context],
  );

  const totalPages = Math.max(1, Math.ceil(sortedCities.length / pageSize));
  const clampedPage = Math.min(page, totalPages - 1);

  useEffect(() => {
    if (!selectedCityId) return;
    const idx = sortedCities.findIndex((c) => c.id === selectedCityId);
    if (idx >= 0) {
      const targetPage = Math.floor(idx / pageSize);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPage(targetPage);
    }
  }, [selectedCityId, sortedCities, pageSize]);

  useEffect(() => {
    selectedRowRef.current?.scrollIntoView({ block: "nearest" });
  }, [selectedCityId, clampedPage]);

  if (selected.length < 2) {
    return (
      <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-[var(--ms-border)] bg-[var(--ms-surface-elevated)] p-8 text-sm text-[var(--ms-muted)]">
        Select 2+ layers on the left to compare cities.
      </div>
    );
  }

  const columns = selected.map((item) => ({ item, resolved: resolveActiveLayer(item) })).filter((c) => c.resolved);

  function handleHeaderClick(item: ActiveLayer, shiftKey: boolean) {
    setPage(0);
    if (shiftKey) {
      const existingIndex = sortKeys.findIndex((k) => isSameLayer(k.layer, item));
      if (existingIndex === -1) {
        onSortKeysChange([...sortKeys, { layer: item, direction: "asc" }]);
      } else {
        const next = [...sortKeys];
        next[existingIndex] = {
          ...next[existingIndex],
          direction: next[existingIndex].direction === "asc" ? "desc" : "asc",
        };
        onSortKeysChange(next);
      }
      return;
    }
    const isSoleKey = sortKeys.length === 1 && isSameLayer(sortKeys[0].layer, item);
    const direction = isSoleKey && sortKeys[0].direction === "asc" ? "desc" : "asc";
    onSortKeysChange([{ layer: item, direction }]);
  }

  if (visibleCityIds && visibleCityIds.size === 0) {
    return (
      <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-[var(--ms-border)] bg-[var(--ms-surface-elevated)] p-8 text-sm text-[var(--ms-muted)]">
        No cities match your filter.
      </div>
    );
  }

  const start = clampedPage * pageSize;
  const end = Math.min(start + pageSize, sortedCities.length);
  const pageCities = sortedCities.slice(start, end);

  return (
    <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-[var(--ms-border)] bg-[var(--ms-surface-elevated)] shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--ms-border)] bg-[var(--ms-surface-subtle)]/70 px-3 py-2 text-xs text-[var(--ms-muted)]">
        <span className="font-medium tabular-nums text-[var(--ms-neutral)]">
          Showing {start + 1}–{end} of {sortedCities.length} cities
        </span>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setDensity((d) => (d === "compact" ? "full" : "compact"))}
            aria-pressed={density === "full"}
            className="min-h-[30px] rounded border border-[var(--ms-border)] bg-[var(--ms-surface-elevated)] px-2 py-0.5 text-xs font-medium text-[var(--ms-ink)] hover:bg-[var(--ms-surface-subtle)]"
          >
            {density === "compact" ? "Compact cells" : "Full details"}
          </button>
          <label className="flex items-center gap-1.5">
            <span>Rows</span>
            <select
              aria-label="Rows per page"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(0);
              }}
              className="min-h-[30px] rounded border border-[var(--ms-border)] bg-[var(--ms-surface-elevated)] px-1.5 py-0.5 text-xs font-medium text-[var(--ms-ink)]"
            >
              {PAGE_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size >= cities.length ? "All" : size}
                </option>
              ))}
            </select>
          </label>
          {totalPages > 1 && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={clampedPage === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="min-h-[30px] rounded border border-[var(--ms-border)] bg-[var(--ms-surface-elevated)] px-2 py-0.5 font-medium text-[var(--ms-ink)] hover:bg-[var(--ms-surface-subtle)] disabled:cursor-not-allowed disabled:opacity-45"
              >
                Prev
              </button>
              <span className="px-1 tabular-nums text-[var(--ms-neutral)]">
                {clampedPage + 1}/{totalPages}
              </span>
              <button
                type="button"
                disabled={clampedPage >= totalPages - 1}
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                className="min-h-[30px] rounded border border-[var(--ms-border)] bg-[var(--ms-surface-elevated)] px-2 py-0.5 font-medium text-[var(--ms-ink)] hover:bg-[var(--ms-surface-subtle)] disabled:cursor-not-allowed disabled:opacity-45"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="max-h-[68vh] flex-1 overflow-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead className="sticky top-0 z-20 bg-[var(--ms-surface-subtle)] shadow-2xs">
            <tr>
              <th
                scope="col"
                className="sticky left-0 z-30 border-b border-r border-[var(--ms-border)] bg-[var(--ms-surface-subtle)] px-3 py-2.5 font-semibold text-[var(--ms-ink)]"
              >
                City
              </th>
              {columns.map(({ item, resolved }) => {
                const keyIndex = sortKeys.findIndex((k) => isSameLayer(k.layer, item));
                const isSorted = keyIndex !== -1;
                const keyDirection = isSorted ? sortKeys[keyIndex].direction : null;
                const priority = sortKeys.length > 1 && isSorted ? keyIndex + 1 : null;
                const colLabel = `${resolved!.dataset.label}: ${resolved!.layer.label}`;
                return (
                  <th
                    key={activeLayerKey(item)}
                    scope="col"
                    aria-sort={isSorted ? (keyDirection === "asc" ? "ascending" : "descending") : "none"}
                    className="min-w-[170px] border-b border-[var(--ms-border)] px-3 py-2.5 font-semibold text-[var(--ms-ink)]"
                  >
                    <button
                      type="button"
                      onClick={(e) => handleHeaderClick(item, e.shiftKey)}
                      title="Click to sort by this column. Shift-click to add it as a tie-break for the current sort."
                      className="flex items-center gap-1 text-left text-[var(--ms-ink)] hover:underline"
                    >
                      {colLabel}
                      <span aria-hidden className="text-[var(--ms-muted)]">
                        {isSorted ? (keyDirection === "asc" ? "↑" : "↓") : "↕"}
                      </span>
                      {priority !== null && (
                        <span
                          aria-hidden
                          className="rounded-full bg-[var(--ms-primary-soft)] px-1.5 py-0.5 text-[10px] font-semibold leading-tight text-[var(--ms-primary)]"
                        >
                          {priority}
                        </span>
                      )}
                      {priority !== null && <span className="sr-only">(sort priority {priority})</span>}
                    </button>
                    <div className="mt-1 flex items-center gap-2 font-normal text-[var(--ms-muted)]">
                      <a
                        href={resolved!.dataset.methodologyUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`See methodology for ${resolved!.dataset.label}`}
                        title={resolved!.dataset.description}
                        className="font-medium text-[var(--ms-primary)] underline underline-offset-2"
                      >
                        See methodology
                      </a>
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {pageCities.map((city) => {
              const isSelected = selectedCityId === city.id;
              return (
                <tr
                  key={city.id}
                  ref={isSelected ? selectedRowRef : undefined}
                  onClick={() => onSelectCity?.(city.id)}
                  aria-selected={isSelected}
                  className={`border-b border-[var(--ms-border)]/50 transition-colors ${
                    isSelected
                      ? "bg-[var(--ms-primary-soft)]"
                      : "odd:bg-[var(--ms-surface-elevated)] even:bg-[var(--ms-surface)] hover:bg-[var(--ms-surface-subtle)]/70"
                  } ${onSelectCity ? "cursor-pointer" : ""}`}
                >
                  <th
                    scope="row"
                    className={`sticky left-0 z-10 whitespace-nowrap border-r border-[var(--ms-border)]/60 px-3 py-2 font-semibold text-[var(--ms-ink)] ${
                      isSelected ? "bg-[var(--ms-primary-soft)]" : "bg-inherit"
                    }`}
                  >
                    {city.city}, {city.state}
                  </th>
                  {columns.map(({ item, resolved }) => {
                    const result = resolved!.dataset.getValue(city.id, resolved!.layer.id, context);
                    const pct = result ? Math.max(0, Math.min(100, Math.round(result.value))) : 0;
                    return (
                      <td
                        key={activeLayerKey(item)}
                        title={result?.detail}
                        className="px-3 py-2 text-[var(--ms-neutral)] tabular-nums"
                      >
                        {!result ? (
                          <span className="font-medium text-[var(--ms-muted)]">No data</span>
                        ) : density === "full" ? (
                          result.detail
                        ) : (
                          <div className="flex items-center gap-2">
                            <span className="w-7 shrink-0 font-semibold text-[var(--ms-ink)]">{pct}</span>
                            <span
                              aria-hidden
                              className="h-1.5 w-16 shrink-0 overflow-hidden rounded-full bg-[var(--ms-surface-subtle)]"
                            >
                              <span
                                className="block h-full rounded-full bg-[var(--ms-primary)]"
                                style={{ width: `${pct}%` }}
                              />
                            </span>
                            {result.tier && (
                              <span className="truncate text-[11px] text-[var(--ms-muted)]">{result.tier}</span>
                            )}
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
