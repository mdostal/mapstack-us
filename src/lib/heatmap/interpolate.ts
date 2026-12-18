/**
 * Inverse Distance Weighting (IDW) interpolation over the city + county
 * point spine, producing a continuous grid so the map can render a real
 * gradient surface.
 *
 * Uses a flat 2D bucket array (zero string-key allocations) and inline
 * expanding-ring lookup so computing a 96x60 grid over 512..3,311 points
 * stays well under a single 16ms animation frame.
 */

export interface DataPoint {
  x: number;
  y: number;
  value: number;
}

export interface GridCell {
  value: number | null;
}

export interface GridOptions {
  cols: number;
  rows: number;
  width: number;
  height: number;
  /** IDW power parameter -- higher values make the surface hug closer to
   * each sample point (more distinct regional "blobs"); lower values blend
   * more smoothly across the whole map. */
  power?: number;
}

const DEFAULT_POWER = 2.5;
const SPATIAL_BUCKET_COUNT = 20;
const MIN_NEARBY_POINTS = 12;

class SpatialIndex {
  private buckets: Array<DataPoint[] | undefined>;
  private bucketWidth: number;
  private bucketHeight: number;
  private bucketCols: number;
  private bucketRows: number;
  private scratch: DataPoint[] = [];

  constructor(points: DataPoint[], width: number, height: number) {
    this.bucketCols = SPATIAL_BUCKET_COUNT;
    this.bucketRows = SPATIAL_BUCKET_COUNT;
    this.bucketWidth = width / this.bucketCols;
    this.bucketHeight = height / this.bucketRows;
    this.buckets = new Array<DataPoint[] | undefined>(this.bucketCols * this.bucketRows);

    for (let i = 0; i < points.length; i++) {
      const point = points[i];
      const bx = Math.min(this.bucketCols - 1, Math.max(0, Math.floor(point.x / this.bucketWidth)));
      const by = Math.min(this.bucketRows - 1, Math.max(0, Math.floor(point.y / this.bucketHeight)));
      const idx = by * this.bucketCols + bx;
      let bucket = this.buckets[idx];
      if (!bucket) {
        bucket = [];
        this.buckets[idx] = bucket;
      }
      bucket.push(point);
    }
  }

  /** Populates and returns a reusable scratch array with points from an
   * expanding ring of buckets around (x, y) until MIN_NEARBY_POINTS are found. */
  nearby(x: number, y: number): DataPoint[] {
    const bx = Math.min(this.bucketCols - 1, Math.max(0, Math.floor(x / this.bucketWidth)));
    const by = Math.min(this.bucketRows - 1, Math.max(0, Math.floor(y / this.bucketHeight)));
    const maxRadius = Math.max(this.bucketCols, this.bucketRows);
    const cols = this.bucketCols;
    const rows = this.bucketRows;
    const buckets = this.buckets;
    const found = this.scratch;

    for (let radius = 1; radius <= maxRadius; radius++) {
      found.length = 0;
      const minX = Math.max(0, bx - radius);
      const maxX = Math.min(cols - 1, bx + radius);
      const minY = Math.max(0, by - radius);
      const maxY = Math.min(rows - 1, by + radius);

      for (let yy = minY; yy <= maxY; yy++) {
        const rowOffset = yy * cols;
        for (let xx = minX; xx <= maxX; xx++) {
          const bucket = buckets[rowOffset + xx];
          if (bucket) {
            for (let k = 0; k < bucket.length; k++) {
              found.push(bucket[k]);
            }
          }
        }
      }
      if (found.length >= MIN_NEARBY_POINTS) break;
    }

    return found;
  }
}

function interpolateAt(x: number, y: number, points: DataPoint[], halfPower: number): number {
  let weightedSum = 0;
  let weightSum = 0;

  for (let i = 0; i < points.length; i++) {
    const point = points[i];
    const dx = x - point.x;
    const dy = y - point.y;
    const distanceSquared = dx * dx + dy * dy;

    if (distanceSquared < 0.01) {
      return point.value; // effectively on top of a sample point
    }

    // Fast path for default power = 2.5 -> d^2 * sqrt(d^2) avoids general Math.pow
    const weight =
      halfPower === 1.25
        ? 1 / (distanceSquared * Math.sqrt(Math.sqrt(distanceSquared)))
        : 1 / Math.pow(distanceSquared, halfPower);
    weightedSum += weight * point.value;
    weightSum += weight;
  }

  return weightedSum / weightSum;
}

/**
 * Compact flat Float32Array variant used by HeatmapLayer for cheap caching
 * (returns null when points is empty). Indexed by `r * cols + c`.
 */
export function buildInterpolationValues(points: DataPoint[], options: GridOptions): Float32Array | null {
  const { cols, rows, width, height, power = DEFAULT_POWER } = options;
  if (points.length === 0) return null;

  const out = new Float32Array(rows * cols);
  const index = points.length > MIN_NEARBY_POINTS ? new SpatialIndex(points, width, height) : null;
  const cellWidth = width / cols;
  const cellHeight = height / rows;
  const halfPower = power / 2;

  for (let r = 0; r < rows; r++) {
    const cy = (r + 0.5) * cellHeight;
    const rowOffset = r * cols;
    for (let c = 0; c < cols; c++) {
      const cx = (c + 0.5) * cellWidth;
      const nearbyPoints = index ? index.nearby(cx, cy) : points;
      out[rowOffset + c] = interpolateAt(cx, cy, nearbyPoints, halfPower);
    }
  }

  return out;
}

/**
 * Returns a `rows`-by-`cols` matrix of interpolated values across the
 * `width`x`height` coordinate space.
 */
export function buildInterpolationGrid(points: DataPoint[], options: GridOptions): GridCell[][] {
  const { cols, rows } = options;
  const values = buildInterpolationValues(points, options);
  const grid: GridCell[][] = new Array(rows);

  if (!values) {
    for (let r = 0; r < rows; r++) {
      const row: GridCell[] = new Array(cols);
      for (let c = 0; c < cols; c++) row[c] = { value: null };
      grid[r] = row;
    }
    return grid;
  }

  for (let r = 0; r < rows; r++) {
    const row: GridCell[] = new Array(cols);
    const rowOffset = r * cols;
    for (let c = 0; c < cols; c++) {
      row[c] = { value: values[rowOffset + c] };
    }
    grid[r] = row;
  }

  return grid;
}
