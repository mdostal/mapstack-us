"use client";

import { baseColorForIndex } from "@/lib/palette/ramps";
import { resolveActiveLayer, activeLayerKey, type ActiveLayer } from "@/lib/active-layers";
import { DEFAULT_LAYER_CONTROL, type LayerRenderControl } from "@/lib/map-layers";
import { STARTER_STACKS } from "@/lib/dataset-categories";

interface Props {
  active: ActiveLayer[];
  onRemove: (layer: ActiveLayer) => void;
  isVisible: (key: string) => boolean;
  onToggleVisible: (layer: ActiveLayer) => void;
  getLayerControl?: (key: string) => LayerRenderControl;
  onUpdateControl?: (key: string, patch: Partial<LayerRenderControl>) => void;
  onReorder?: (index: number, delta: -1 | 1) => void;
  recentlyMovedKey?: string | null;
  onApplyStarter?: (layers: ActiveLayer[], label: string) => void;
}

export function ActiveLayersList({
  active,
  onRemove,
  isVisible,
  onToggleVisible,
  getLayerControl,
  onUpdateControl,
  onReorder,
  recentlyMovedKey,
  onApplyStarter,
}: Props) {
  if (active.length === 0) {
    return (
      <div className="flex flex-col gap-2.5 rounded-lg border border-dashed border-[var(--ms-border)] bg-[var(--ms-surface-elevated)] p-3">
        <p className="text-xs leading-relaxed text-[var(--ms-muted)]">
          No layers on the map yet -- add one below to get started.
        </p>
        {onApplyStarter && (
          <div className="flex flex-col gap-1.5 border-t border-[var(--ms-border)] pt-2.5">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--ms-muted)]">
              Or try a starter stack
            </span>
            <div className="flex flex-col gap-1.5">
              {STARTER_STACKS.map((stack) => (
                <button
                  key={stack.id}
                  type="button"
                  onClick={() => onApplyStarter(stack.layers, stack.label)}
                  className="flex min-h-[40px] flex-col rounded-md border border-[var(--ms-border)] bg-[var(--ms-surface)] px-2.5 py-1.5 text-left transition-colors hover:border-[var(--ms-primary)] hover:bg-[var(--ms-primary-soft)]/50"
                >
                  <span className="text-xs font-semibold text-[var(--ms-ink)]">{stack.label}</span>
                  <span className="text-[11px] text-[var(--ms-muted)]">{stack.description}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <ul data-testid="active-layers-list" className="flex flex-col gap-2">
      {active.map((item, index) => {
        const resolved = resolveActiveLayer(item);
        if (!resolved) return null;
        const color = baseColorForIndex(index, active.length);
        const key = activeLayerKey(item);
        const control = getLayerControl ? getLayerControl(key) : { ...DEFAULT_LAYER_CONTROL, visible: isVisible(key) };
        const visible = control.visible;
        const label = `${resolved.dataset.label}: ${resolved.layer.label}`;
        const isRecentlyMoved = recentlyMovedKey === key;

        return (
          <li
            key={key}
            data-testid="active-layers-row"
            className={`ms-layer-enter flex flex-col gap-2 rounded-lg border p-2.5 text-xs shadow-xs transition-opacity duration-150 motion-reduce:transition-none ${
              isRecentlyMoved ? "ms-layer-reorder" : ""
            } ${
              control.inverted
                ? "border-[var(--ms-secondary)] bg-[var(--ms-secondary-soft)]/60"
                : "border-[var(--ms-border)] bg-[var(--ms-surface-elevated)]"
            } ${visible ? "" : "opacity-60"}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex min-w-0 items-center gap-2">
                <span
                  className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white shadow-xs"
                  style={{ backgroundColor: color }}
                  aria-hidden
                >
                  {index + 1}
                </span>
                <span className="truncate font-medium text-[var(--ms-ink)]" title={label}>
                  {label}
                </span>
              </span>

              <span className="flex shrink-0 items-center gap-1">
                {onReorder && active.length > 1 && (
                  <>
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => onReorder(index, -1)}
                      aria-label={`Move ${label} up`}
                      title="Move layer up in stack"
                      className="inline-flex h-7 w-7 items-center justify-center rounded border border-[var(--ms-border)] text-[var(--ms-neutral)] hover:bg-[var(--ms-surface-subtle)] disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
                        <path d="M4 10l4-4 4 4" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      disabled={index === active.length - 1}
                      onClick={() => onReorder(index, 1)}
                      aria-label={`Move ${label} down`}
                      title="Move layer down in stack"
                      className="inline-flex h-7 w-7 items-center justify-center rounded border border-[var(--ms-border)] text-[var(--ms-neutral)] hover:bg-[var(--ms-surface-subtle)] disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
                        <path d="M4 6l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => onToggleVisible(item)}
                  aria-pressed={visible}
                  aria-label={`${visible ? "Hide" : "Show"} ${label} on the map`}
                  title={visible ? "Hide on the map (keeps it in this list)" : "Show on the map"}
                  className="inline-flex h-7 w-7 items-center justify-center rounded border border-[var(--ms-border)] text-[var(--ms-neutral)] hover:bg-[var(--ms-surface-subtle)] hover:text-[var(--ms-ink)]"
                >
                  {visible ? (
                    <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                      <path d="M1.5 8s2.4-4 6.5-4 6.5 4 6.5 4-2.4 4-6.5 4-6.5-4-6.5-4Z" />
                      <circle cx="8" cy="8" r="1.8" />
                    </svg>
                  ) : (
                    <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                      <path d="M2 2l12 12M6.3 6.3A2 2 0 0 0 9.7 9.7M3.5 4.8C2.2 6 1.5 8 1.5 8s2.4 4 6.5 4c1.3 0 2.4-.3 3.4-.9M6.2 4.2A6.9 6.9 0 0 1 8 4c4.1 0 6.5 4 6.5 4a11 11 0 0 1-1.9 2.3" strokeLinecap="round" />
                    </svg>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onRemove(item)}
                  aria-label={`Remove ${label}`}
                  title={`Remove ${label}`}
                  className="inline-flex h-7 w-7 items-center justify-center rounded border border-[var(--ms-border)] text-[var(--ms-muted)] hover:border-red-400 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950/50 dark:hover:text-red-300"
                >
                  <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
                    <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" strokeLinecap="round" />
                  </svg>
                </button>
              </span>
            </div>

            {onUpdateControl && (
              <div className="flex items-center gap-2 border-t border-[var(--ms-border)]/70 pt-2">
                <label className="flex min-w-0 flex-1 items-center gap-1.5 text-[11px] font-medium text-[var(--ms-muted)]">
                  <span className="shrink-0">Opacity</span>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    value={control.opacity}
                    onChange={(e) => onUpdateControl(key, { opacity: Number(e.target.value) })}
                    aria-label={`${label} opacity`}
                    className="h-1.5 w-full accent-[var(--ms-primary)]"
                  />
                  <span className="w-8 shrink-0 text-right tabular-nums text-[var(--ms-ink)]">
                    {control.opacity}%
                  </span>
                </label>
                <button
                  type="button"
                  onClick={() => onUpdateControl(key, { inverted: !control.inverted })}
                  aria-pressed={control.inverted}
                  aria-label={`Invert ${label} color scale`}
                  title="Flip color direction: dark = lower values instead of higher"
                  className={`shrink-0 rounded border px-2 py-1 text-[11px] font-semibold transition-colors ${
                    control.inverted
                      ? "border-[var(--ms-secondary)] bg-[var(--ms-secondary)] text-white dark:text-slate-950"
                      : "border-[var(--ms-border)] bg-[var(--ms-surface)] text-[var(--ms-neutral)] hover:border-[var(--ms-border-strong)]"
                  }`}
                >
                  {control.inverted ? "Inverted ✓" : "Invert"}
                </button>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
