import type { StateId } from "@/data/dashboard";

/**
 * Stylised contiguous-USA geometry for the hex dot map.
 * Coastline, borders and state outlines are simplified (lon, lat) polygons, projected with
 * Albers equal-area conic (the standard US map projection) — accurate enough for a dot-matrix
 * visual, not for GIS.
 */
type Ring = [number, number][];

const OUTLINE: Ring = [
  // Canadian border, west → east
  [-124.7, 48.4], [-123.2, 48.25], [-122.8, 49.0], [-95.15, 49.0], [-95.15, 49.38], [-94.6, 48.7], [-93.0, 48.6],
  [-91.0, 48.2], [-89.6, 48.0],
  // Lake Superior south shore
  [-92.1, 46.7], [-90.4, 46.6], [-88.4, 46.95], [-87.6, 46.5], [-85.0, 46.75], [-84.5, 46.45], [-84.7, 45.85],
  // Lake Huron, Lake Erie, Lake Ontario, St Lawrence
  [-83.5, 45.1], [-83.3, 44.3], [-83.9, 43.9], [-82.6, 43.9], [-82.5, 43.0], [-83.1, 42.3], [-83.5, 41.75],
  [-81.7, 41.5], [-79.8, 42.2], [-79.0, 42.9], [-79.0, 43.3], [-76.2, 43.5], [-76.3, 44.2], [-75.0, 45.0],
  [-71.5, 45.0], [-71.1, 45.3], [-70.8, 46.0], [-70.0, 46.7], [-69.2, 47.45], [-68.2, 47.35], [-67.8, 47.1],
  [-67.8, 45.7], [-67.0, 44.9],
  // Atlantic coast
  [-68.8, 44.4], [-70.2, 43.6], [-70.7, 42.9], [-70.6, 42.6], [-71.0, 42.3], [-70.0, 42.0], [-69.95, 41.7],
  [-70.6, 41.5], [-71.4, 41.4], [-72.9, 41.25], [-73.6, 41.0], [-72.3, 41.1], [-71.86, 41.07], [-72.9, 40.7],
  [-74.0, 40.55], [-74.0, 40.1], [-74.9, 38.95], [-75.1, 38.6], [-75.2, 38.0], [-75.9, 37.15], [-76.0, 36.9],
  [-75.5, 35.3], [-76.5, 34.7], [-77.9, 33.9], [-79.2, 33.2], [-80.9, 32.1], [-81.4, 30.7], [-81.3, 29.9],
  [-80.6, 28.4], [-80.0, 26.7], [-80.15, 25.8], [-80.4, 25.2],
  // Gulf coast
  [-81.1, 25.15], [-81.8, 26.1], [-82.6, 27.5], [-82.8, 28.2], [-83.7, 29.9], [-84.4, 30.0], [-85.4, 29.7],
  [-86.5, 30.4], [-87.6, 30.3], [-88.4, 30.4], [-89.6, 30.2], [-89.2, 29.1], [-90.2, 29.1], [-91.3, 29.3],
  [-92.3, 29.6], [-93.8, 29.7], [-94.8, 29.3], [-96.4, 28.4], [-97.2, 27.6], [-97.4, 26.0],
  // Mexican border (Rio Grande, then the land border)
  [-98.2, 26.1], [-99.2, 26.9], [-99.5, 27.5], [-100.3, 28.3], [-101.4, 29.8], [-102.4, 29.8], [-103.1, 29.0],
  [-104.4, 29.6], [-104.9, 30.6], [-106.5, 31.75], [-108.2, 31.78], [-108.2, 31.33], [-111.07, 31.33],
  [-114.8, 32.5], [-114.7, 32.72], [-117.1, 32.53],
  // Pacific coast
  [-117.3, 33.2], [-118.3, 33.75], [-118.5, 34.0], [-119.2, 34.15], [-120.6, 34.55], [-120.6, 35.1],
  [-121.9, 36.3], [-121.9, 36.6], [-122.4, 37.2], [-122.5, 37.8], [-123.0, 38.0], [-123.7, 38.9], [-123.8, 39.8],
  [-124.4, 40.4], [-124.1, 41.0], [-124.2, 42.0], [-124.5, 42.8], [-124.0, 44.6], [-123.9, 46.2], [-124.1, 46.9],
];

/** Lake Michigan sits inside the outline, so it is cut out separately. */
const LAKE_MICHIGAN: Ring = [
  [-85.6, 45.8], [-86.6, 45.9], [-87.6, 44.8], [-87.6, 44.1], [-87.9, 43.0], [-87.6, 41.9], [-87.0, 41.65],
  [-86.4, 42.2], [-86.2, 43.0], [-86.5, 44.0], [-86.0, 44.8], [-85.4, 45.3],
];

/** States the agency trades in. Edges that run along a coast are pushed offshore; the outline clips them. */
const STATES: Record<StateId, Ring> = {
  california: [[-126, 42], [-120, 42], [-120, 39], [-114.6, 35.1], [-114.1, 34.3], [-114.7, 32.7], [-117.1, 32.5], [-126, 32.5]],
  texas: [
    [-106.65, 32.0], [-103.06, 32.0], [-103.04, 36.5], [-100.0, 36.5], [-100.0, 34.56], [-99.2, 34.4], [-97.0, 33.8],
    [-95.0, 33.9], [-94.04, 33.55], [-94.04, 31.0], [-93.8, 29.6], [-93.8, 25.0], [-106.65, 25.0],
  ],
  florida: [[-87.6, 31.0], [-85.0, 31.0], [-84.86, 30.7], [-81.4, 30.7], [-79.0, 30.7], [-79.0, 24.0], [-87.6, 24.0]],
  "new-york": [
    [-79.76, 42.0], [-79.76, 46.0], [-73.34, 46.0], [-73.34, 45.0], [-73.27, 42.75], [-73.5, 42.05], [-73.66, 41.0],
    [-71.5, 41.3], [-71.5, 40.3], [-74.26, 40.45], [-74.2, 40.64], [-73.92, 41.0], [-74.7, 41.35], [-75.36, 42.0],
  ],
  arizona: [[-114.05, 37.0], [-109.05, 37.0], [-109.05, 31.33], [-111.07, 31.33], [-114.8, 32.5], [-114.7, 32.72], [-114.1, 34.3], [-114.6, 35.1], [-114.05, 36.2]],
  illinois: [
    [-90.64, 42.5], [-87.8, 42.5], [-87.52, 41.7], [-87.53, 39.35], [-87.6, 38.7], [-88.05, 37.85], [-88.1, 37.45],
    [-89.15, 37.0], [-89.5, 37.3], [-90.2, 38.0], [-90.18, 38.7], [-90.7, 39.2], [-91.42, 40.38], [-91.1, 40.8],
    [-90.95, 41.5], [-90.2, 41.8],
  ],
  georgia: [
    [-85.6, 35.0], [-83.1, 35.0], [-83.1, 34.7], [-82.2, 33.6], [-81.4, 32.6], [-80.9, 32.0], [-80.0, 32.0],
    [-80.0, 30.7], [-81.4, 30.7], [-82.0, 30.6], [-84.86, 30.7], [-85.0, 31.0], [-85.1, 32.0],
  ],
};

/* Albers equal-area conic, USGS parameters for the contiguous US. */
const rad = Math.PI / 180;
const P1 = 29.5 * rad;
const P2 = 45.5 * rad;
const LAT0 = 37.5 * rad;
const LON0 = -96 * rad;
const N = (Math.sin(P1) + Math.sin(P2)) / 2;
const C = Math.cos(P1) ** 2 + 2 * N * Math.sin(P1);
const RHO0 = Math.sqrt(C - 2 * N * Math.sin(LAT0)) / N;
const SCALE = 1000; // map units per radian-ish

function fwd(lon: number, lat: number) {
  const rho = Math.sqrt(C - 2 * N * Math.sin(lat * rad)) / N;
  const theta = N * (lon * rad - LON0);
  return { x: SCALE * rho * Math.sin(theta), y: -SCALE * (RHO0 - rho * Math.cos(theta)) };
}

function inv(x: number, y: number) {
  const px = x / SCALE;
  const py = RHO0 + y / SCALE; // y is screen-down
  const rho = Math.sqrt(px * px + py * py);
  const theta = Math.atan2(px, py);
  const lat = Math.asin((C - (rho * N) ** 2) / (2 * N)) / rad;
  const lon = (LON0 + theta / N) / rad;
  return { lon, lat };
}

/* Bounds of the projected outline → view box origin at (0, 0). */
const PROJ = OUTLINE.map(([lon, lat]) => fwd(lon, lat));
const MIN_X = Math.min(...PROJ.map((p) => p.x));
const MIN_Y = Math.min(...PROJ.map((p) => p.y));
const MAX_X = Math.max(...PROJ.map((p) => p.x));
const MAX_Y = Math.max(...PROJ.map((p) => p.y));

export const VIEW_W = Math.round(MAX_X - MIN_X);
export const VIEW_H = Math.round(MAX_Y - MIN_Y);
export const STEP = VIEW_W / 74; // dot pitch in view units (~74 dots coast to coast)
export const DOT_R = STEP * 0.34;

/** (lon, lat) → map units, same projection as the dot grid. */
export const project = (lon: number, lat: number) => {
  const p = fwd(lon, lat);
  return { x: p.x - MIN_X, y: p.y - MIN_Y };
};

function inRing(ring: Ring, lon: number, lat: number) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

const STATE_IDS = Object.keys(STATES) as StateId[];
const stateAt = (lon: number, lat: number): StateId | null => STATE_IDS.find((id) => inRing(STATES[id], lon, lat)) ?? null;

/** A dot belongs to one of the agency's states, or `null` for the rest of the country. */
export type Dot = { x: number; y: number; e: StateId | null };

/** Hex-offset grid of dots that fall inside the contiguous US, each tagged with its state. */
export const DOTS: Dot[] = (() => {
  const out: Dot[] = [];
  const rowH = STEP * 0.866;
  for (let r = 0, y = STEP / 2; y < VIEW_H; r++, y += rowH) {
    for (let x = STEP / 2 + (r % 2 ? STEP / 2 : 0); x < VIEW_W; x += STEP) {
      const { lon, lat } = inv(x + MIN_X, y + MIN_Y);
      if (inRing(OUTLINE, lon, lat) && !inRing(LAKE_MICHIGAN, lon, lat)) out.push({ x, y, e: stateAt(lon, lat) });
    }
  }
  return out;
})();

/** Visual centre of each state's dots — used to anchor markers. */
export const CENTROIDS = DOTS.reduce(
  (acc, d) => {
    if (!d.e) return acc;
    const c = (acc[d.e] ??= { x: 0, y: 0, n: 0 });
    c.x += d.x;
    c.y += d.y;
    c.n += 1;
    return acc;
  },
  {} as Record<StateId, { x: number; y: number; n: number }>,
);
for (const k in CENTROIDS) {
  const c = CENTROIDS[k as StateId];
  c.x /= c.n;
  c.y /= c.n;
}
