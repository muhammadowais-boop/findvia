/**
 * Map style for every MapLibre map (dashboard, website, mobile web).
 * Normal runs: OpenFreeMap positron vector tiles + terrain. Shareable static builds set
 * NEXT_PUBLIC_OFFLINE_MAPS / EXPO_PUBLIC_OFFLINE_MAPS = "1": those hosts block map tiles, so the map draws
 * bundled Natural Earth borders (geo/countries.geojson, geo/states.geojson) in positron colours instead.
 * Pins, zoom and pan keep working; streets, labels and terrain are not available offline.
 */
export const OFFLINE_MAPS = process.env.NEXT_PUBLIC_OFFLINE_MAPS === "1" || process.env.EXPO_PUBLIC_OFFLINE_MAPS === "1";
const BASE = process.env.NEXT_PUBLIC_PHOTO_BASE ?? process.env.EXPO_PUBLIC_PHOTO_BASE ?? "/";

export const ONLINE_STYLE_URL = "https://tiles.openfreemap.org/styles/positron";

const geoUrl = (name: string) => new URL(`${BASE}geo/${name}.geojson`, typeof location !== "undefined" ? location.href : "http://localhost/").href;

/** Pass to `new maplibregl.Map({ style: mapStyle() })`. */
export function mapStyle(): string | Record<string, unknown> {
  if (!OFFLINE_MAPS) return ONLINE_STYLE_URL;
  return {
    version: 8,
    sources: {
      countries: { type: "geojson", data: geoUrl("countries") },
      states: { type: "geojson", data: geoUrl("states") },
    },
    layers: [
      { id: "water", type: "background", paint: { "background-color": "#D4DADC" } },
      { id: "land", type: "fill", source: "countries", paint: { "fill-color": "#F2F2F0" } },
      { id: "states", type: "line", source: "states", paint: { "line-color": "#D6D6D9", "line-width": 0.8 } },
      { id: "borders", type: "line", source: "countries", paint: { "line-color": "#BDBDC2", "line-width": 1 } },
    ],
  };
}
