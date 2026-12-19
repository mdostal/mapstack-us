"use client";

import type { ActiveLayer } from "@/lib/active-layers";
import { getMapLayerMeta, type CustomOverlayMeta, type LayerRenderControl } from "@/lib/map-layers";

interface Props {
  active: ActiveLayer[];
  customOverlays: CustomOverlayMeta[];
  getControl: (key: string) => LayerRenderControl;
  onChange: (key: string, patch: Partial<LayerRenderControl>) => void;
}

/**
 * Compact, horizontally-scrollable strip of per-layer map controls above the
 * map on /advanced. High-contrast AA+ tokens, Meridian Copper highlight for
 * inverted layers, and tabular-nums opacity readout.
 */
export function MapLayerControls({ active, customOverlays, getControl, onChange }: Props) {
  const layers = getMapLayerMeta(active, customOverlays);
  if (layers.length === 0) return null;

  return (
    <div className="flex min-w-0 gap-2.5 overflow-x-auto pb-1.5" aria-label="Map layer controls">
      {layers.map((layer, index) => {
        const control = getControl(layer.key);
        return (
          <div
            key={layer.key}
            role="group"
            aria-label={layer.label}
            className={`flex w-56 flex-shrink-0 flex-col gap-1.5 rounded-lg border p-2.5 text-xs shadow-xs transition-opacity duration-150 motion-reduce:transition-none ${
              control.inverted
                ? "border-[var(--ms-secondary)] bg-[var(--ms-secondary-soft)]/70"
                : "border-[var(--ms-border)] bg-[var(--ms-surface-elevated)]"
            } ${control.visible ? "" : "opacity-60"}`}
          >
            <div className="flex items-center gap-1.5">
              <span
                aria-hidden
                className="inline-flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white"
                style={{ backgroundColor: layer.color }}
              >
                {index + 1}
              </span>
              <span className="flex-1 truncate font-semibold text-[var(--ms-ink)]" title={layer.label}>
                {layer.label}
              </span>
              {layer.isCustom && (
                <span
                  className="flex-shrink-0 font-bold text-[var(--ms-secondary)]"
                  title="A custom overlay you defined -- not one of the shipped/validated scores"
                >
                  *
                </span>
              )}
            </div>
            {control.inverted && (
              <span className="flex-shrink-0 self-start rounded-full bg-[var(--ms-secondary-soft)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--ms-secondary-ink)]">
                ⇅ Inverted — dark = low/good
              </span>
            )}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onChange(layer.key, { visible: !control.visible })}
                aria-pressed={control.visible}
                aria-label={`${control.visible ? "Hide" : "Show"} ${layer.label} on the map`}
                className="min-h-[30px] rounded border border-[var(--ms-border)] bg-[var(--ms-surface)] px-2 py-0.5 font-medium text-[var(--ms-neutral)] hover:border-[var(--ms-border-strong)] hover:text-[var(--ms-ink)]"
              >
                {control.visible ? "Shown" : "Hidden"}
              </button>
              <button
                type="button"
                onClick={() => onChange(layer.key, { inverted: !control.inverted })}
                aria-pressed={control.inverted}
                title="Flip this layer's color direction: dark = low/good instead of dark = high/concerning"
                className={`min-h-[30px] rounded border px-2 py-0.5 font-semibold transition-colors ${
                  control.inverted
                    ? "border-[var(--ms-secondary)] bg-[var(--ms-secondary)] text-white dark:text-slate-950"
                    : "border-[var(--ms-border)] bg-[var(--ms-surface)] text-[var(--ms-neutral)] hover:border-[var(--ms-border-strong)] hover:text-[var(--ms-ink)]"
                }`}
              >
                {control.inverted ? "Inverted ✓" : "Invert"}
              </button>
            </div>
            <label className="flex items-center gap-1.5 text-[var(--ms-muted)]">
              <span className="flex-shrink-0 font-medium">Opacity</span>
              <input
                type="range"
                min={10}
                max={100}
                value={control.opacity}
                onChange={(e) => onChange(layer.key, { opacity: Number(e.target.value) })}
                aria-label={`${layer.label} opacity`}
                className="w-full accent-[var(--ms-primary)]"
              />
              <span className="w-8 flex-shrink-0 text-right font-medium tabular-nums text-[var(--ms-ink)]">
                {control.opacity}%
              </span>
            </label>
          </div>
        );
      })}
    </div>
  );
}
