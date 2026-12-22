import type { StateId } from "@/data/dashboard";
import { project } from "./usMap";

/**
 * Texas cities where the agency's Austin branch sold properties.
 * `share` splits the state's total; counts are allocated so they always add up exactly.
 */
export const subAreas: { state: StateId; name: string; share: number; at: { x: number; y: number }; lng: number; lat: number }[] = [
  { state: "texas", name: "Austin", share: 0.34, at: project(-97.74, 30.27), lng: -97.74, lat: 30.27 },
  { state: "texas", name: "Houston", share: 0.2, at: project(-95.37, 29.76), lng: -95.37, lat: 29.76 },
  { state: "texas", name: "Dallas", share: 0.16, at: project(-96.8, 32.78), lng: -96.8, lat: 32.78 },
  { state: "texas", name: "San Antonio", share: 0.15, at: project(-98.49, 29.42), lng: -98.49, lat: 29.42 },
  { state: "texas", name: "El Paso", share: 0.08, at: project(-106.44, 31.76), lng: -106.44, lat: 31.76 },
  { state: "texas", name: "Lubbock", share: 0.07, at: project(-101.85, 33.58), lng: -101.85, lat: 33.58 },
];

/** Largest-remainder split of `total` across the given shares. */
export function splitCounts(total: number, shares: number[]) {
  const raw = shares.map((s) => s * total);
  const out = raw.map(Math.floor);
  let left = total - out.reduce((a, b) => a + b, 0);
  raw
    .map((r, i) => [r - Math.floor(r), i] as const)
    .sort((a, b) => b[0] - a[0])
    .forEach(([, i]) => left-- > 0 && out[i]++);
  return out;
}
