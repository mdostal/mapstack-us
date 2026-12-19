"use client";

import { useMemo, useRef, useState } from "react";
import { DATASETS } from "@/lib/datasets/registry";
import { isSameLayer, activeLayerKey, type ActiveLayer } from "@/lib/active-layers";
import { DATASET_DOMAINS, getDatasetDomain, type DatasetDomainId } from "@/lib/dataset-categories";

interface Props {
  active: ActiveLayer[];
  onAdd: (layer: ActiveLayer) => void;
  previewLayer: ActiveLayer | null;
  onPreview: (layer: ActiveLayer | null) => void;
  hiddenDatasetIds?: string[];
}

/**
 * Primary layer discovery and preview-before-commit flow.
 * Adds domain filtering + keyword search across all 41 datasets while keeping
 * every dataset tab immediately visible under "All" (preserving keyboard
 * tablist navigation and direct tab access).
 */
export function AddLayerPanel({ active, onAdd, previewLayer, onPreview, hiddenDatasetIds }: Props) {
  const [open, setOpen] = useState(false);
  const [domain, setDomain] = useState<DatasetDomainId>("all");
  const [query, setQuery] = useState("");
  const visibleDatasets = useMemo(
    () => (hiddenDatasetIds && hiddenDatasetIds.length > 0 ? DATASETS.filter((d) => !hiddenDatasetIds.includes(d.id)) : DATASETS),
    [hiddenDatasetIds],
  );

  const filteredDatasets = useMemo(() => {
    const q = query.trim().toLowerCase();
    return visibleDatasets.filter((d) => {
      if (domain !== "all" && getDatasetDomain(d.id) !== domain) return false;
      if (!q) return true;
      if (d.label.toLowerCase().includes(q) || d.description.toLowerCase().includes(q)) return true;
      return d.layers.some((l) => l.label.toLowerCase().includes(q));
    });
  }, [visibleDatasets, domain, query]);

  const [selectedDatasetId, setDatasetId] = useState<string>(DATASETS[0].id);
  const dataset = filteredDatasets.find((d) => d.id === selectedDatasetId) ?? filteredDatasets[0];
  const datasetId = dataset?.id ?? "";

  const previewedLabel = previewLayer
    ? DATASETS.find((d) => d.id === previewLayer.datasetId)?.layers.find((l) => l.id === previewLayer.layerId)?.label
    : null;

  function togglePanel() {
    setOpen((v) => {
      if (v) onPreview(null);
      return !v;
    });
  }

  function selectDataset(id: string) {
    setDatasetId(id);
    onPreview(null);
  }

  const categoryTabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  function handleCategoryTabKeyDown(e: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      nextIndex = (index + 1) % filteredDatasets.length;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      nextIndex = (index - 1 + filteredDatasets.length) % filteredDatasets.length;
    } else if (e.key === "Home") {
      nextIndex = 0;
    } else if (e.key === "End") {
      nextIndex = filteredDatasets.length - 1;
    }
    if (nextIndex === null) return;
    e.preventDefault();
    selectDataset(filteredDatasets[nextIndex].id);
    categoryTabRefs.current[nextIndex]?.focus();
  }

  function togglePreview(candidate: ActiveLayer) {
    onPreview(previewLayer && isSameLayer(previewLayer, candidate) ? null : candidate);
  }

  return (
    <div className="overflow-hidden rounded-lg border border-[var(--ms-primary)]/40 bg-[var(--ms-surface-elevated)] shadow-xs">
      <button
        type="button"
        onClick={togglePanel}
        aria-expanded={open}
        className={`flex min-h-[44px] w-full items-center justify-between px-3.5 py-2.5 text-sm font-semibold transition-colors ${
          open
            ? "bg-[var(--ms-primary-soft)] text-[var(--ms-primary)]"
            : "bg-[var(--ms-primary)] text-[var(--ms-primary-ink)] hover:bg-[var(--ms-primary-hover)]"
        }`}
      >
        <span>+ Add layer</span>
        <span aria-hidden className="text-base leading-none">
          {open ? "−" : "+"}
        </span>
      </button>

      {open && visibleDatasets.length === 0 && (
        <p className="border-t border-[var(--ms-border)] p-3 text-xs text-[var(--ms-muted)]">
          Every dataset is hidden. Re-enable one in &quot;Manage datasets&quot; below to add a layer.
        </p>
      )}

      {open && visibleDatasets.length > 0 && (
        <div className="flex flex-col border-t border-[var(--ms-border)]">
          {/* Quick search + domain filter */}
          <div className="flex flex-col gap-2 border-b border-[var(--ms-border)] bg-[var(--ms-surface)]/70 p-3">
            <div className="relative">
              <label htmlFor="dataset-filter-input" className="sr-only">
                Filter datasets and layers
              </label>
              <input
                id="dataset-filter-input"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter 41 datasets or layers…"
                className="w-full rounded-md border border-[var(--ms-border)] bg-[var(--ms-surface-elevated)] px-2.5 py-1.5 text-xs text-[var(--ms-ink)] placeholder:text-[var(--ms-muted)]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear dataset filter"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded px-1 text-xs font-medium text-[var(--ms-muted)] hover:text-[var(--ms-ink)]"
                >
                  ✕
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1" role="group" aria-label="Filter by topic">
              {DATASET_DOMAINS.map((item) => {
                const selected = domain === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setDomain(item.id)}
                    className={`rounded-full px-2 py-1 text-[11px] font-medium transition-colors ${
                      selected
                        ? "bg-[var(--ms-primary)] text-[var(--ms-primary-ink)]"
                        : "border border-[var(--ms-border)] bg-[var(--ms-surface-elevated)] text-[var(--ms-neutral)] hover:bg-[var(--ms-surface-subtle)]"
                    }`}
                  >
                    {item.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between px-3 pt-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--ms-muted)]">
              Step 1 — Dataset ({filteredDatasets.length})
            </p>
          </div>

          {filteredDatasets.length === 0 ? (
            <p className="px-3 py-3 text-xs text-[var(--ms-muted)]">
              No datasets match &quot;{query}&quot;.{" "}
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setDomain("all");
                }}
                className="font-medium text-[var(--ms-primary)] underline"
              >
                Reset filter
              </button>
            </p>
          ) : (
            <>
              <div
                role="tablist"
                aria-label="Dataset category to add a layer from"
                className="flex max-h-44 flex-wrap gap-1.5 overflow-y-auto px-3 py-2"
              >
                {filteredDatasets.map((d, index) => (
                  <button
                    key={d.id}
                    ref={(el) => {
                      categoryTabRefs.current[index] = el;
                    }}
                    id={`layer-category-tab-${d.id}`}
                    type="button"
                    role="tab"
                    aria-selected={datasetId === d.id}
                    aria-controls="layer-category-panel"
                    tabIndex={datasetId === d.id ? 0 : -1}
                    onClick={() => selectDataset(d.id)}
                    onKeyDown={(e) => handleCategoryTabKeyDown(e, index)}
                    className={`shrink-0 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      datasetId === d.id
                        ? "bg-[var(--ms-primary)] text-[var(--ms-primary-ink)] shadow-xs"
                        : "border border-[var(--ms-border)] bg-[var(--ms-surface)] text-[var(--ms-neutral)] hover:border-[var(--ms-border-strong)] hover:bg-[var(--ms-surface-subtle)]"
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>

              <div
                id="layer-category-panel"
                role="tabpanel"
                aria-labelledby={dataset ? `layer-category-tab-${dataset.id}` : undefined}
                className="flex flex-col gap-2 border-t border-[var(--ms-border)] bg-[var(--ms-surface)]/80 p-3"
              >
                <div className="flex flex-col gap-0.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--ms-muted)]">
                    Step 2 — Layer in {dataset?.label}
                  </p>
                  {dataset?.description && (
                    <p className="text-[11px] leading-snug text-[var(--ms-muted)]">{dataset.description}</p>
                  )}
                </div>

                <div className="flex max-h-52 flex-col gap-1.5 overflow-y-auto pr-0.5">
                  {dataset?.layers.map((layer) => {
                    const candidate: ActiveLayer = { datasetId, layerId: layer.id };
                    const alreadyActive = active.some((a) => isSameLayer(a, candidate));
                    const isPreviewed =
                      !alreadyActive && previewLayer !== null && isSameLayer(previewLayer, candidate);
                    return (
                      <button
                        key={activeLayerKey(candidate)}
                        type="button"
                        disabled={alreadyActive}
                        aria-pressed={isPreviewed}
                        onClick={() => togglePreview(candidate)}
                        aria-label={alreadyActive ? `${layer.label} (already added)` : layer.label}
                        className={`flex min-h-[36px] items-center justify-between rounded-md border px-2.5 py-1.5 text-left text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-55 ${
                          isPreviewed
                            ? "border-[var(--ms-primary)] bg-[var(--ms-primary)] text-[var(--ms-primary-ink)]"
                            : "border-[var(--ms-border)] bg-[var(--ms-surface-elevated)] text-[var(--ms-ink)] hover:border-[var(--ms-border-strong)] hover:bg-[var(--ms-surface-subtle)]"
                        }`}
                      >
                        <span aria-hidden>{layer.label}</span>
                        {alreadyActive && (
                          <span aria-hidden className="text-[11px] font-semibold text-[var(--ms-muted)]">
                            Added
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  disabled={previewLayer === null}
                  onClick={() => previewLayer && onAdd(previewLayer)}
                  className="mt-1 min-h-[40px] rounded-md bg-[var(--ms-primary)] px-3 py-2 text-xs font-semibold text-[var(--ms-primary-ink)] transition-colors hover:bg-[var(--ms-primary-hover)] disabled:cursor-not-allowed disabled:border disabled:border-[var(--ms-border)] disabled:bg-[var(--ms-surface-subtle)] disabled:text-[var(--ms-muted)]"
                >
                  {previewedLabel ? `Add ${previewedLabel}` : `Pick a layer above to preview it on the map`}
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
