import type { Map as MLMap, StyleSpecification } from "maplibre-gl";

/**
 * Findvia's shared 3D map setup (used by the landing-page market map and the dashboard sales map).
 * Key-free MapLibre GL with
 *  - OpenFreeMap "positron" vector tiles (light, neutral base that suits the Findvia palette),
 *  - real elevation from the AWS Open Data terrain tiles (Terrarium encoding) + soft hillshade,
 *  - 3D building extrusions from the OpenMapTiles building layer when zoomed into a city.
 */
import { mapStyle, OFFLINE_MAPS } from "@/data/mapStyle";
/** Map style (online tiles, or bundled borders in static builds). */
export const MAP_STYLE_URL = mapStyle() as string;
const TERRAIN_TILES = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png";

export type MapView = "3d" | "2d";

/** Camera for the overview (zoomedIn=false) or a city close-up. */
export const mapCamera = (view: MapView, zoomedIn: boolean) => (view === "3d" ? { pitch: zoomedIn ? 62 : 42, bearing: zoomedIn ? -24 : -8 } : { pitch: 0, bearing: 0 });

/** Call inside the map's "load" handler: adds terrain, hillshade, 3D buildings and the soft sky. */
export function addTerrainLayers(m: MLMap) {
  if (OFFLINE_MAPS) return; // no terrain/buildings without remote tiles
  const style = m.getStyle() as StyleSpecification;
  const firstSymbol = style.layers.find((l) => l.type === "symbol")?.id;

  m.addSource("terrain-dem", { type: "raster-dem", tiles: [TERRAIN_TILES], encoding: "terrarium", tileSize: 256, maxzoom: 14, attribution: "Terrain © Mapzen, AWS Open Data" });
  m.addSource("hillshade-dem", { type: "raster-dem", tiles: [TERRAIN_TILES], encoding: "terrarium", tileSize: 256, maxzoom: 14 });
  m.addLayer(
    {
      id: "findvia-hillshade",
      type: "hillshade",
      source: "hillshade-dem",
      paint: { "hillshade-exaggeration": 0.38, "hillshade-shadow-color": "#8E8E96", "hillshade-highlight-color": "#FFFFFF", "hillshade-accent-color": "#B9BABF" },
    },
    firstSymbol,
  );
  m.setTerrain({ source: "terrain-dem", exaggeration: 1.5 });

  m.addLayer(
    {
      id: "findvia-buildings",
      type: "fill-extrusion",
      source: "openmaptiles",
      "source-layer": "building",
      minzoom: 13,
      paint: {
        "fill-extrusion-color": ["interpolate", ["linear"], ["coalesce", ["get", "render_height"], 8], 0, "#ECECEF", 120, "#D2D3D7"],
        "fill-extrusion-height": ["coalesce", ["get", "render_height"], 8],
        "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0],
        "fill-extrusion-opacity": 0.92,
      },
    },
    firstSymbol,
  );
  m.setSky?.({ "sky-color": "#EEF0F4", "horizon-color": "#F5F5F5", "fog-color": "#F5F5F5", "sky-horizon-blend": 0.6, "horizon-fog-blend": 0.6, "fog-ground-blend": 0.4 });
}

/** Start the credits collapsed behind the ⓘ button so they never cover the map. */
export const collapseAttribution = (container: HTMLElement | null) => container?.querySelector(".maplibregl-ctrl-attrib")?.classList.remove("maplibregl-compact-show");
