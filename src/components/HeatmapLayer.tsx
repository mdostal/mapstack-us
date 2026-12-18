"use client";

import { memo, useEffect, useMemo, useRef } from "react";
import statePaths from "@data/us_state_paths.json";
import { buildInterpolationValues, type DataPoint } from "@/lib/heatmap/interpolate";
import { intensityColor } from "@/lib/palette/ramps";

const { viewBox, paths } = statePaths as { viewBox: string; paths: Record<string, string> };
const [, , VB_WIDTH, VB_HEIGHT] = viewBox.split(" ").map(Number);

// One compound clip region covering every state's landmass, cached once per
// browser session so painting never re-parses 51 SVG state paths.
const CLIP_PATH_D = Object.values(paths).join(" ");
let cachedClipPath: Path2D | null = null;
function getClipPath(): Path2D {
  if (!cachedClipPath) {
    cachedClipPath = new Path2D(CLIP_PATH_D);
  }
  return cachedClipPath;
}

const COLS = 96;
const ROWS = 60;

interface Props {
  points: DataPoint[];
  /** Stable hex base color (fast path: builds a 101-entry color lookup table
   * and avoids re-running IDW interpolation on opacity or unrelated state changes). */
  color?: string;
  /** Flip the ramp so dark = low/good instead of dark = high/concerning. */
  inverted?: boolean;
  /** Backward-compatible custom color mapper for callers that don't pass `color`. */
  colorForValue?: (value: number) => string;
  opacity?: number;
  power?: number;
}

/**
 * Renders a continuous interpolated gradient surface clipped to US states.
 * Split into two memoized stages:
 *   1) Float32Array IDW interpolation keyed ONLY on (points, power)
 *   2) Fast imperative canvas paint keyed on (values, color, inverted, colorForValue)
 * Opacity changes are pure GPU-composited CSS transitions — zero JS/canvas work.
 */
export const HeatmapLayer = memo(function HeatmapLayer({
  points,
  color,
  inverted = false,
  colorForValue,
  opacity = 1,
  power,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const values = useMemo(() => {
    if (points.length === 0) return null;
    return buildInterpolationValues(points, {
      cols: COLS,
      rows: ROWS,
      width: VB_WIDTH,
      height: VB_HEIGHT,
      power,
    });
  }, [points, power]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (canvas.width !== VB_WIDTH) canvas.width = VB_WIDTH;
    if (canvas.height !== VB_HEIGHT) canvas.height = VB_HEIGHT;
    ctx.clearRect(0, 0, VB_WIDTH, VB_HEIGHT);
    if (!values) return;

    // Precompute a 101-bucket LUT when using a base hex color so we avoid
    // 5,760 per-cell string allocations during canvas fill.
    let lut: string[] | null = null;
    if (color) {
      lut = new Array<string>(101);
      for (let i = 0; i <= 100; i++) {
        lut[i] = intensityColor(color, inverted ? 100 - i : i);
      }
    }

    ctx.save();
    ctx.clip(getClipPath());

    const cellWidth = VB_WIDTH / COLS;
    const cellHeight = VB_HEIGHT / ROWS;

    let idx = 0;
    for (let r = 0; r < ROWS; r++) {
      const y = r * cellHeight - 0.5;
      for (let c = 0; c < COLS; c++) {
        const value = values[idx++];
        if (Number.isNaN(value)) continue;
        if (lut) {
          const bucket = value <= 0 ? 0 : value >= 100 ? 100 : Math.round(value);
          ctx.fillStyle = lut[bucket];
        } else if (colorForValue) {
          ctx.fillStyle = colorForValue(value);
        } else {
          continue;
        }
        ctx.fillRect(c * cellWidth - 0.5, y, cellWidth + 1, cellHeight + 1);
      }
    }

    ctx.restore();
  }, [values, color, inverted, colorForValue]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      data-testid="heatmap-canvas"
      style={{ opacity, aspectRatio: "auto" }}
      className="pointer-events-none absolute inset-0 h-full w-full rounded-lg transition-opacity duration-200 motion-reduce:transition-none [filter:blur(3px)]"
    />
  );
});
