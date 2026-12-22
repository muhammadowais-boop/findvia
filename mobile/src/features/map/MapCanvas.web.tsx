import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { View } from "react-native";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { MapCanvasHandle, MapCanvasProps } from "./types";
import { color } from "../../theme/tokens";

/**
 * Real street map on web: MapLibre GL + OpenFreeMap "positron" vector tiles (no API key).
 * Price tags are HTML markers clustered in screen space so they never overlap.
 */
import { mapStyle } from "../../../../web/src/data/mapStyle";
const STYLE = mapStyle() as string;
const CLUSTER_PX = 54;

const css = `
.fv-tag{font:600 12px/1 Geist_600SemiBold,Geist,system-ui;color:#191B23;background:#fff;border-radius:999px;padding:8px 10px;box-shadow:0 6px 16px -6px rgba(25,27,35,.35);border:1px solid #E0E0E3;white-space:nowrap;cursor:pointer;position:relative;transition:transform .2s cubic-bezier(.22,1,.36,1),background .2s}
.fv-tag:after{content:"";position:absolute;left:50%;bottom:-5px;width:8px;height:8px;background:inherit;border-right:1px solid #E0E0E3;border-bottom:1px solid #E0E0E3;transform:translateX(-50%) rotate(45deg)}
.fv-tag[data-active="true"]{background:#DAA21F;border-color:#DAA21F;transform:translateY(-3px) scale(1.06);z-index:2}
.fv-tag[data-active="true"]:after{border-color:#DAA21F}
.fv-cluster{width:40px;height:40px;border-radius:50%;background:#191B23;color:#fff;font:600 13px/40px Geist_600SemiBold,Geist,system-ui;text-align:center;box-shadow:0 0 0 6px rgba(25,27,35,.16);cursor:pointer}
.maplibregl-ctrl-attrib{font:11px Geist_400Regular,system-ui}
`;

export const MapCanvas = forwardRef<MapCanvasHandle, MapCanvasProps>(function MapCanvas({ points, selectedId, onSelect, onMoveEnd, compact, zoom = 13 }, ref) {
  const host = useRef<HTMLDivElement | null>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const markers = useRef<maplibregl.Marker[]>([]);
  const ready = useRef(false);
  const sized = useRef(false);
  const latest = useRef({ points, selectedId, onSelect, onMoveEnd });
  latest.current = { points, selectedId, onSelect, onMoveEnd };

  const fit = () => {
    const m = map.current;
    const pts = latest.current.points;
    if (!m || !pts.length) return;
    if (pts.length === 1) {
      m.jumpTo({ center: [pts[0].lng, pts[0].lat], zoom });
      return;
    }
    const b = new maplibregl.LngLatBounds();
    pts.forEach((p) => b.extend([p.lng, p.lat]));
    m.fitBounds(b, { padding: { top: 140, bottom: 220, left: 50, right: 50 }, maxZoom: 13, duration: 0 });
  };

  const draw = () => {
    const m = map.current;
    if (!m) return;
    markers.current.forEach((mk) => mk.remove());
    markers.current = [];
    const { points: pts, selectedId: sel } = latest.current;
    // Greedy screen-space clustering
    const groups: { pts: typeof pts; x: number; y: number }[] = [];
    for (const p of pts) {
      const s = m.project([p.lng, p.lat]);
      const g = compact || p.id === sel ? undefined : groups.find((q) => !q.pts.some((x) => x.id === sel) && Math.hypot(q.x - s.x, q.y - s.y) < CLUSTER_PX);
      if (g) g.pts.push(p);
      else groups.push({ pts: [p], x: s.x, y: s.y });
    }
    for (const g of groups) {
      const wrap = document.createElement("div");
      const el = document.createElement("div");
      wrap.appendChild(el);
      if (g.pts.length > 1) {
        el.className = "fv-cluster";
        el.textContent = String(g.pts.length);
        el.setAttribute("aria-label", `${g.pts.length} homes`);
        const b = new maplibregl.LngLatBounds();
        g.pts.forEach((p) => b.extend([p.lng, p.lat]));
        el.onclick = (e) => {
          e.stopPropagation();
          m.fitBounds(b, { padding: 90, maxZoom: 15, duration: 600 });
        };
        const c = b.getCenter();
        markers.current.push(new maplibregl.Marker({ element: wrap }).setLngLat(c).addTo(m));
      } else {
        const p = g.pts[0];
        el.className = "fv-tag";
        el.textContent = p.label;
        el.dataset.active = String(p.id === sel);
        el.setAttribute("role", "button");
        el.setAttribute("aria-label", `${p.label}, select property`);
        if (!compact)
          el.onclick = (e) => {
            e.stopPropagation();
            latest.current.onSelect?.(p.id);
          };
        markers.current.push(new maplibregl.Marker({ element: wrap, anchor: "bottom", offset: [0, -4] }).setLngLat([p.lng, p.lat]).addTo(m));
      }
    }
  };

  useEffect(() => {
    if (!document.getElementById("fv-map-css")) {
      const s = document.createElement("style");
      s.id = "fv-map-css";
      s.textContent = css;
      document.head.appendChild(s);
    }
    const first = latest.current.points[0];
    const m = new maplibregl.Map({
      container: host.current!,
      style: STYLE,
      center: first ? [first.lng, first.lat] : [-96, 38],
      zoom: first ? zoom : 3.4,
      attributionControl: { compact: true },
      interactive: !compact,
      dragRotate: false,
      pitchWithRotate: false,
    });
    map.current = m;
    m.on("load", () => {
      host.current?.querySelector(".maplibregl-ctrl-attrib")?.classList.remove("maplibregl-compact-show");
      // 3D buildings, shown when the map is tilted
      try {
        m.addLayer({
          id: "fv-3d",
          type: "fill-extrusion",
          source: "openmaptiles",
          "source-layer": "building",
          minzoom: 13,
          layout: { visibility: "none" },
          paint: { "fill-extrusion-color": "#E4E1DA", "fill-extrusion-height": ["coalesce", ["get", "render_height"], 10], "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0], "fill-extrusion-opacity": 0.85 },
        });
      } catch {
        /* style without building data */
      }
      m.resize();
      if (!compact) fit();
      draw();
      ready.current = true;
    });
    m.on("zoomend", draw);
    m.on("moveend", (e: { originalEvent?: unknown }) => {
      draw();
      const b = m.getBounds();
      latest.current.onMoveEnd?.({ n: b.getNorth(), s: b.getSouth(), e: b.getEast(), w: b.getWest() }, !!e.originalEvent);
    });
    m.on("click", () => latest.current.onSelect?.(null));
    const ro = new ResizeObserver(() => {
      m.resize();
      // First real size: fit results now that the container has dimensions
      if (!sized.current && host.current && host.current.clientWidth > 0 && ready.current) {
        sized.current = true;
        if (!compact) fit();
      }
    });
    ro.observe(host.current!);
    return () => {
      ro.disconnect();
      m.remove();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const key = points.map((p) => p.id).join(",");
  // Results changed (filters): refit to the new set
  useEffect(() => {
    if (!ready.current) return;
    if (!compact) fit();
    draw();
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (ready.current) draw();
  }, [selectedId]); // eslint-disable-line react-hooks/exhaustive-deps

  useImperativeHandle(ref, () => ({
    zoomIn: () => map.current?.zoomIn(),
    zoomOut: () => map.current?.zoomOut(),
    fit,
    set3D: (on) => {
      const m = map.current;
      if (!m) return;
      if (m.getLayer("fv-3d")) m.setLayoutProperty("fv-3d", "visibility", on ? "visible" : "none");
      m.easeTo({ pitch: on ? 58 : 0, zoom: on ? Math.max(m.getZoom(), 15) : m.getZoom(), duration: 700 });
    },
    locate: () => {
      navigator.geolocation?.getCurrentPosition(
        (pos) => map.current?.flyTo({ center: [pos.coords.longitude, pos.coords.latitude], zoom: 12 }),
        () => fit(),
        { timeout: 6000 },
      );
    },
  }));

  return (
    <View style={{ flex: 1, backgroundColor: color.lineSoft }}>
      <div ref={host} style={{ position: "absolute", inset: 0 }} />
    </View>
  );
});
