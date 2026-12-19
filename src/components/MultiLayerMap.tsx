"use client";

import { useMemo } from "react";
import { BaseSvgMap, CITY_POINTS } from "@/components/BaseSvgMap";
import { CityMarker } from "@/components/CityMarker";
import { HeatmapLayer } from "@/components/HeatmapLayer";
import { NO_DATA_COLOR, HEATMAP_MARKER_FILL } from "@/lib/palette/ramps";
import { resolveActiveLayer, activeLayerKey, type ActiveLayer } from "@/lib/active-layers";
import { getMapLayerMeta, DEFAULT_LAYER_CONTROL, type LayerRenderControl } from "@/lib/map-layers";

export interface CustomOverlay {
  key: string;
  label: string;
  getValue: (cityId: string) => number | null;
}

interface Props {
  active: ActiveLayer[];
  year: number | null;
  onSelectCity: (cityId: string) => void;
  selectedCityId: string | null;
  pinnedCityIds?: string[];
  customOverlays?: CustomOverlay[];
  getLayerControl?: (key: string) => LayerRenderControl;
}

interface CachedLayerData {
  key: string;
  color: string;
  points: Array<{ x: number; y: number; value: number }>;
}

interface RenderedLayer extends CachedLayerData {
  control: LayerRenderControl;
}

const DEFAULT_CONTROL_FN = () => DEFAULT_LAYER_CONTROL;

/**
 * Multi-layer US map: each active layer renders as an independent continuous
 * gradient surface stacked in the user's chosen order.
 *
 * Layer point extraction is memoized separately from display controls
 * (visible/opacity/inverted) so dragging opacity or toggling invert never
 * recomputes IDW grids or city lookups.
 */
export function MultiLayerMap({
  active,
  year,
  onSelectCity,
  selectedCityId,
  pinnedCityIds,
  customOverlays = [],
  getLayerControl = DEFAULT_CONTROL_FN,
}: Props) {
  const layerData = useMemo<CachedLayerData[]>(() => {
    const context = year !== null ? { year } : undefined;
    const meta = getMapLayerMeta(active, customOverlays);

    return meta
      .map((m): CachedLayerData | null => {
        let points: Array<{ x: number; y: number; value: number }>;
        if (m.isCustom) {
          const overlay = customOverlays.find((o) => o.key === m.key);
          points = CITY_POINTS.map((point) => {
            const value = overlay?.getValue(point.city.id) ?? null;
            return value !== null ? { x: point.x, y: point.y, value } : null;
          }).filter((p): p is { x: number; y: number; value: number } => p !== null);
        } else {
          const activeItem = active.find((a) => activeLayerKey(a) === m.key);
          const resolvedLayer = activeItem ? resolveActiveLayer(activeItem) : null;
          if (!resolvedLayer) return null;
          points = CITY_POINTS.map((point) => {
            const result = resolvedLayer.dataset.getValue(point.city.id, resolvedLayer.layer.id, context);
            return result ? { x: point.x, y: point.y, value: result.value } : null;
          }).filter((p): p is { x: number; y: number; value: number } => p !== null);
        }
        return { key: m.key, color: m.color, points };
      })
      .filter((l): l is CachedLayerData => l !== null);
  }, [active, year, customOverlays]);

  const layers = useMemo<RenderedLayer[]>(() => {
    return layerData
      .map((item) => {
        const control = getLayerControl(item.key);
        if (!control.visible) return null;
        return { ...item, control };
      })
      .filter((l): l is RenderedLayer => l !== null);
  }, [layerData, getLayerControl]);

  return (
    <BaseSvgMap
      ariaLabel={layers.length === 0 ? "Map (no layers visible)" : `Map showing ${layers.length} visible layer(s)`}
      onSelectCity={onSelectCity}
      selectedCityId={selectedCityId}
      pinnedCityIds={pinnedCityIds}
      heatmap={
        layers.length > 0 ? (
          <>
            {layers.map((layer) => (
              <HeatmapLayer
                key={layer.key}
                points={layer.points}
                color={layer.color}
                inverted={layer.control.inverted}
                opacity={layer.control.opacity / 100}
              />
            ))}
          </>
        ) : undefined
      }
      renderMarker={(point, isSelected, onSelect, keyboard) => (
        <CityMarker
          point={point}
          isSelected={isSelected}
          fill={layers.length > 0 ? HEATMAP_MARKER_FILL : NO_DATA_COLOR}
          radius={isSelected ? 4.5 : 2.6}
          tooltip={layers.length > 0 ? `${layers.length} layer${layers.length === 1 ? "" : "s"} visible` : undefined}
          onSelect={onSelect}
          tabIndex={keyboard?.tabIndex}
          onKeyDownExtra={keyboard?.onKeyDownExtra}
        />
      )}
    />
  );
}
