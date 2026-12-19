"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MultiLayerMap } from "@/components/MultiLayerMap";
import { AppHeader } from "@/components/AppHeader";
import { ActiveLayersList } from "@/components/ActiveLayersList";
import { AddLayerPanel } from "@/components/AddLayerPanel";
import { LayerLegends } from "@/components/LayerLegends";
import { CityDetailPanel } from "@/components/CityDetailPanel";
import { CityComparisonPanel } from "@/components/CityComparisonPanel";
import { CitySearch } from "@/components/CitySearch";
import { YearControl } from "@/components/YearControl";
import { ManageDatasetsPanel } from "@/components/ManageDatasetsPanel";
import { AccordionSection } from "@/components/AccordionSection";
import { InsightsDock } from "@/components/InsightsDock";
import { InsightsPanel } from "@/components/InsightsPanel";
import { CustomBlendPanel } from "@/components/CustomBlendPanel";
import { CityRankingPanel } from "@/components/CityRankingPanel";
import { TrendReportPanel } from "@/components/TrendReportPanel";
import { ChatPanel } from "@/components/ChatPanel";
import { useSharedViewParams } from "@/lib/shared-view-params";
import { getHiddenDatasetIds, setHiddenDatasetIds } from "@/lib/dataset-visibility";
import { DEFAULT_LAYER_CONTROL, type LayerRenderControl } from "@/lib/map-layers";
import { computeBlendValue, type BlendWeights } from "@/lib/custom-blend";
import { isSameLayer, activeLayerKey, resolveActiveLayer, type ActiveLayer } from "@/lib/active-layers";

const MAX_COMPARISON_CITIES = 4;
type SecondaryPanel = "manage" | "blend" | "chat" | null;

export function MapstackApp() {
  const { cityId: selectedCityId, year, setCityId: setSelectedCityId, setYear, queryString } = useSharedViewParams();
  // Ships blank by default: users pick datasets via + Add layer or starter stacks.
  const [active, setActive] = useState<ActiveLayer[]>([]);
  const [previewLayer, setPreviewLayer] = useState<ActiveLayer | null>(null);
  const [hiddenDatasetIds, setHiddenDatasetIdsState] = useState<string[]>(() => getHiddenDatasetIds());
  const [comparisonCityIds, setComparisonCityIds] = useState<string[]>([]);
  const [blendWeights, setBlendWeights] = useState<BlendWeights>({});
  const [blendOverlayOn, setBlendOverlayOn] = useState(false);
  const [layerControls, setLayerControls] = useState<Record<string, LayerRenderControl>>({});
  const [openSecondary, setOpenSecondary] = useState<SecondaryPanel>(null);
  const [recentlyMovedKey, setRecentlyMovedKey] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const moveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      const input = document.getElementById("city-search") as HTMLInputElement | null;
      if (!input) return;
      e.preventDefault();
      input.focus();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  function updateHiddenDatasetIds(ids: string[]) {
    setHiddenDatasetIdsState(ids);
    setHiddenDatasetIds(ids);
  }

  function addLayer(layer: ActiveLayer) {
    setActive((prev) => {
      if (prev.some((a) => isSameLayer(a, layer))) return prev;
      let insertAt = prev.length;
      for (let i = prev.length - 1; i >= 0; i--) {
        if (prev[i].datasetId === layer.datasetId) {
          insertAt = i + 1;
          break;
        }
      }
      const next = [...prev];
      next.splice(insertAt, 0, layer);
      return next;
    });
    setPreviewLayer(null);
    const resolved = resolveActiveLayer(layer);
    if (resolved) setAnnouncement(`Added layer ${resolved.dataset.label}: ${resolved.layer.label}.`);
  }

  function applyStarterStack(layers: ActiveLayer[], label: string) {
    setActive(layers);
    setPreviewLayer(null);
    setAnnouncement(`Loaded ${label} starter stack (${layers.length} layers).`);
  }

  function removeLayer(layer: ActiveLayer) {
    const key = activeLayerKey(layer);
    setActive((prev) => prev.filter((a) => !isSameLayer(a, layer)));
    setLayerControls((prev) => {
      if (!(key in prev)) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
    const resolved = resolveActiveLayer(layer);
    if (resolved) setAnnouncement(`Removed layer ${resolved.dataset.label}: ${resolved.layer.label}.`);
  }

  function reorderLayer(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= active.length) return;
    const moved = active[index];
    const movedKey = activeLayerKey(moved);
    setActive((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
    setRecentlyMovedKey(movedKey);
    if (moveTimerRef.current) clearTimeout(moveTimerRef.current);
    moveTimerRef.current = setTimeout(() => setRecentlyMovedKey(null), 260);
    const resolved = resolveActiveLayer(moved);
    if (resolved) {
      setAnnouncement(
        `Moved ${resolved.dataset.label}: ${resolved.layer.label} to position ${target + 1} of ${active.length}.`,
      );
    }
  }

  const getLayerControl = useCallback(
    (key: string): LayerRenderControl => layerControls[key] ?? DEFAULT_LAYER_CONTROL,
    [layerControls],
  );

  const updateLayerControl = useCallback((key: string, patch: Partial<LayerRenderControl>) => {
    setLayerControls((prev) => ({
      ...prev,
      [key]: { ...(prev[key] ?? DEFAULT_LAYER_CONTROL), ...patch },
    }));
  }, []);

  const isLayerVisible = useCallback((key: string) => getLayerControl(key).visible, [getLayerControl]);

  const toggleLayerVisible = useCallback(
    (layer: ActiveLayer) => {
      const key = activeLayerKey(layer);
      const current = getLayerControl(key);
      updateLayerControl(key, { visible: !current.visible });
    },
    [getLayerControl, updateLayerControl],
  );

  function addToComparison(cityId: string) {
    setComparisonCityIds((prev) => {
      if (prev.includes(cityId) || prev.length >= MAX_COMPARISON_CITIES) return prev;
      return [...prev, cityId];
    });
  }

  function removeFromComparison(cityId: string) {
    setComparisonCityIds((prev) => prev.filter((id) => id !== cityId));
  }

  const previewOverlay = useMemo(() => {
    if (!previewLayer) return null;
    const resolved = resolveActiveLayer(previewLayer);
    if (!resolved) return null;
    const context = year !== null ? { year } : undefined;
    return {
      key: "layer-preview",
      label: `Previewing: ${resolved.dataset.label}: ${resolved.layer.label}`,
      getValue: (cityId: string) => resolved.dataset.getValue(cityId, resolved.layer.id, context)?.value ?? null,
    };
  }, [previewLayer, year]);

  const blendOverlay = useMemo(() => {
    if (!blendOverlayOn || active.length < 2) return null;
    const context = year !== null ? { year } : undefined;
    return {
      key: "custom-blend-overlay",
      label: "Your custom blend",
      getValue: (cityId: string) => computeBlendValue(cityId, active, blendWeights, context),
    };
  }, [blendOverlayOn, active, blendWeights, year]);

  const customOverlays = useMemo(
    () => [previewOverlay, blendOverlay].filter((o): o is NonNullable<typeof o> => o !== null),
    [previewOverlay, blendOverlay],
  );

  function toggleSecondary(panel: Exclude<SecondaryPanel, null>) {
    setOpenSecondary((prev) => (prev === panel ? null : panel));
  }

  return (
    <div className="flex flex-1 flex-col bg-[var(--ms-surface)]">
      <AppHeader
        title="Mapstack"
        subtitle="Pick US datasets, stack transparent layers, and compare 512 cities."
        navItems={[
          { href: `/advanced${queryString}`, label: "Advanced" },
          { href: "/sources", label: "Sources" },
          { href: "/about", label: "About" },
        ]}
      />

      <div aria-live="polite" className="sr-only">
        {announcement}
      </div>

      {/* Responsive priority order:
          Mobile (<md): Map workspace -> Primary layer controls & Add layer -> Insights & comparison
          Desktop (md+): Sticky left sidebar (layer controls + secondary tools + city detail) | Right map + Insights */}
      <main
        id="main-content"
        className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 gap-5 px-4 py-5 sm:px-6 md:grid-cols-[19rem_minmax(0,1fr)] md:items-start md:gap-6 md:py-6"
      >
        {/* Map workspace: first on mobile, top-right on desktop */}
        <div className="order-1 flex min-w-0 flex-col gap-3.5 md:col-start-2 md:row-start-1">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <CitySearch onSelectCity={setSelectedCityId} />
              <YearControl active={active} year={year} onChange={setYear} />
            </div>
            {active.length > 0 && (
              <div className="max-h-44 w-full overflow-y-auto sm:w-64 sm:shrink-0">
                <LayerLegends active={active} getLayerControl={getLayerControl} />
              </div>
            )}
          </div>

          <MultiLayerMap
            active={active}
            year={year}
            onSelectCity={setSelectedCityId}
            selectedCityId={selectedCityId}
            pinnedCityIds={comparisonCityIds}
            customOverlays={customOverlays}
            getLayerControl={getLayerControl}
          />
        </div>

        {/* Layer controls sidebar: immediately below map on mobile, sticky left rail on desktop */}
        <aside
          aria-label="Layer controls"
          className="order-2 flex flex-col gap-3.5 md:col-start-1 md:row-span-2 md:row-start-1 md:self-start"
        >
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-[var(--ms-muted)]">
                Active layers {active.length > 0 ? `(${active.length})` : ""}
              </h2>
              {active.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setActive([]);
                    setLayerControls({});
                    setAnnouncement("Cleared all active layers.");
                  }}
                  className="text-xs font-medium text-[var(--ms-primary)] underline underline-offset-2 hover:opacity-80"
                >
                  Clear all
                </button>
              )}
            </div>
            <ActiveLayersList
              active={active}
              onRemove={removeLayer}
              isVisible={isLayerVisible}
              onToggleVisible={toggleLayerVisible}
              getLayerControl={getLayerControl}
              onUpdateControl={updateLayerControl}
              onReorder={reorderLayer}
              recentlyMovedKey={recentlyMovedKey}
              onApplyStarter={applyStarterStack}
            />
          </div>

          <AddLayerPanel
            active={active}
            onAdd={addLayer}
            previewLayer={previewLayer}
            onPreview={setPreviewLayer}
            hiddenDatasetIds={hiddenDatasetIds}
          />

          <CityDetailPanel
            cityId={selectedCityId}
            active={active}
            year={year}
            onAddToComparison={addToComparison}
            isInComparison={selectedCityId ? comparisonCityIds.includes(selectedCityId) : false}
            comparisonAtCap={comparisonCityIds.length >= MAX_COMPARISON_CITIES}
          />

          <AccordionSection
            title="Manage datasets"
            open={openSecondary === "manage"}
            onToggle={() => toggleSecondary("manage")}
          >
            <ManageDatasetsPanel hiddenIds={hiddenDatasetIds} onChange={updateHiddenDatasetIds} />
          </AccordionSection>

          <AccordionSection
            title="Custom blend & ranking"
            open={openSecondary === "blend"}
            onToggle={() => toggleSecondary("blend")}
          >
            <CustomBlendPanel
              selected={active}
              selectedCityId={selectedCityId}
              year={year}
              weights={blendWeights}
              onWeightsChange={setBlendWeights}
              overlayOn={blendOverlayOn}
              onToggleOverlay={() => setBlendOverlayOn((v) => !v)}
            />
            <div className="mt-3 border-t border-[var(--ms-border)] pt-3">
              <p className="mb-1.5 text-xs font-semibold text-[var(--ms-ink)]">Rank all 512 cities</p>
              <CityRankingPanel active={active} year={year} weights={blendWeights} onSelectCity={setSelectedCityId} />
            </div>
          </AccordionSection>

          <AccordionSection
            title="Chat with the data"
            subtitle="(experimental, bring your own key)"
            open={openSecondary === "chat"}
            onToggle={() => toggleSecondary("chat")}
          >
            <ChatPanel />
          </AccordionSection>
        </aside>

        {/* Comparison & Insights: below controls on mobile, below map on desktop */}
        <div className="order-3 flex min-w-0 flex-col gap-3.5 md:col-start-2 md:row-start-2">
          {comparisonCityIds.length > 0 && (
            <div className="flex flex-col gap-3">
              <CityComparisonPanel
                cityIds={comparisonCityIds}
                active={active}
                year={year}
                onRemove={removeFromComparison}
                onClear={() => setComparisonCityIds([])}
              />
              {comparisonCityIds.length > 1 && (
                <div className="rounded-xl border border-[var(--ms-border)] bg-[var(--ms-surface-elevated)] p-3.5">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--ms-muted)]">
                    Rank the {comparisonCityIds.length} compared cities
                  </p>
                  <CityRankingPanel
                    active={active}
                    year={year}
                    weights={blendWeights}
                    onSelectCity={setSelectedCityId}
                    cityIds={comparisonCityIds}
                  />
                </div>
              )}
              <TrendReportPanel cityIds={comparisonCityIds} active={active} />
            </div>
          )}

          <InsightsDock>
            {active.length === 0 ? (
              <p className="text-xs leading-relaxed text-[var(--ms-muted)]">
                Stack one or more layers to compute live national min / avg / max and highest &amp; lowest US cities across 512 cities.
              </p>
            ) : (
              <InsightsPanel selected={active} year={year} onSelectCity={setSelectedCityId} />
            )}
          </InsightsDock>
        </div>
      </main>
    </div>
  );
}
