"use client";

import { GradientLegend } from "@/components/GradientLegend";
import { baseColorForIndex, intensityColor } from "@/lib/palette/ramps";
import { resolveActiveLayer, activeLayerKey, type ActiveLayer } from "@/lib/active-layers";
import { DEFAULT_LAYER_CONTROL, type LayerRenderControl } from "@/lib/map-layers";

interface Props {
  active: ActiveLayer[];
  getLayerControl?: (key: string) => LayerRenderControl;
}

/** Per-layer gradient legends reflecting each layer's hue, stack order, and
 * invert state so stacked multi-layer overlays stay readable. */
export function LayerLegends({ active, getLayerControl }: Props) {
  if (active.length === 0) return null;

  return (
    <div className="flex flex-col gap-2.5 rounded-lg border border-[var(--ms-border)] bg-[var(--ms-surface-elevated)] p-2.5">
      {active.map((item, index) => {
        const resolved = resolveActiveLayer(item);
        if (!resolved) return null;
        const key = activeLayerKey(item);
        const control = getLayerControl ? getLayerControl(key) : DEFAULT_LAYER_CONTROL;
        const color = baseColorForIndex(index, active.length);
        return (
          <div key={key} className={control.visible ? "" : "opacity-55"}>
            <GradientLegend
              label={`${resolved.dataset.label}: ${resolved.layer.label} concern`}
              colorForValue={(value) => intensityColor(color, control.inverted ? 100 - value : value)}
              lowLabel={resolved.layer.legendLow}
              highLabel={resolved.layer.legendHigh}
              inverted={control.inverted}
            />
          </div>
        );
      })}
    </div>
  );
}
