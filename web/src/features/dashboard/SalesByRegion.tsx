"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import maplibregl, { type Map as MLMap } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { MAP_STYLE_URL, addTerrainLayers, collapseAttribution, mapCamera } from "@/components/map/terrainMap";
import { cn } from "@/lib/cn";
import { Card } from "@/components/ui/Card";
import { Dropdown } from "@/components/ui/Dropdown";
import { usStates, regionRanges, salesByRegion, type StateId, type RegionRange } from "@/data/dashboard";
import { splitCounts, subAreas } from "./subAreas";

/* Graduated golden breakdown, strongest → weakest, then charcoal for "Others". */
const SEG = [
  { bg: "#C9971C", fg: "text-white", sub: "text-white/80" },
  { bg: "#EDBF4A", fg: "text-char-700", sub: "text-char-700/70" },
  { bg: "#F6E2AE", fg: "text-char-700", sub: "text-char-700/60" },
  { bg: "#FBF1D8", fg: "text-char-700", sub: "text-char-700/60" },
  { bg: "#26282F", fg: "text-white", sub: "text-white/75" },
];

/* Marker diameter: area proportional to properties sold, with a floor so small counts stay legible. */
const D_MAX = 46;
const D_MIN = 22;
/* Regions below this many sales show as small grey dots (as in the reference) to keep the map readable. */
const MIN_FOR_MARKER = 5;
const DOT_D = 9;

const fmt = (m: number) => (m >= 100 ? m.toFixed(0) : m.toFixed(1));

export function SalesByRegion() {
  const [range, setRange] = useState<RegionRange>("This year");
  const [hover, setHover] = useState<StateId | null>(null);
  const [barHover, setBarHover] = useState<StateId[] | null>(null);

  const { value, sold } = salesByRegion[range];
  const totalValue = Object.values(value).reduce((a, b) => a + b, 0);
  const ranked = useMemo(() => [...usStates].sort((a, b) => value[b.id] - value[a.id]), [value]);
  const top = ranked[0];
  const maxSold = Math.max(...Object.values(sold), 1);
  const pct = (v: number) => (totalValue ? Math.round((v / totalValue) * 100) : 0);
  const isDot = (id: StateId) => sold[id] < MIN_FOR_MARKER && id !== top.id;
  const diameter = (n: number) => Math.max(D_MIN, Math.round(D_MAX * Math.sqrt(n / maxSold)));

  // Bottom breakdown: top four + everything else.
  const segments = [
    ...ranked.slice(0, 4).map((e) => ({ key: e.id as string, label: e.name.length > 10 ? e.short : e.name, v: value[e.id], ids: [e.id] })),
    { key: "others", label: "Others", v: ranked.slice(4).reduce((a, e) => a + value[e.id], 0), ids: ranked.slice(4).map((e) => e.id) },
  ];


  // Markers drawn smallest-last-on-top so big circles never hide small ones.
  const markers = usStates.filter((e) => sold[e.id] > 0).sort((a, b) => sold[b.id] - sold[a.id]);

  // City dots inside a state (Texas), counts adding up to the state total.
  const [areaHover, setAreaHover] = useState<number | null>(null);
  const areaCounts = splitCounts(sold.texas, subAreas.map((a) => a.share));
  const maxArea = Math.max(...areaCounts, 1);

  const pins: Pin[] = [
    ...markers.map((e) => {
      const dot = isDot(e.id);
      return {
        id: e.id,
        label: e.name,
        sub: `${sold[e.id]} properties sold, $${fmt(value[e.id])}M`,
        lng: STATE_LNGLAT[e.id][0],
        lat: STATE_LNGLAT[e.id][1],
        d: dot ? DOT_D : diameter(sold[e.id]),
        kind: dot ? ("dot" as const) : e.id === top.id ? ("top" as const) : ("lead" as const),
        text: dot ? undefined : String(sold[e.id]),
        ids: [e.id],
      };
    }),
    ...subAreas
      .map((a, i) => ({ a, i, n: areaCounts[i] }))
      .filter((x) => x.n > 0)
      .map(({ a, i, n }) => ({
        id: `city-${i}`,
        label: a.name,
        sub: `${n} properties sold`,
        lng: a.lng,
        lat: a.lat,
        d: Math.round(8 + 6 * Math.sqrt(n / maxArea)),
        kind: "city" as const,
        ids: ["texas" as StateId],
      })),
  ];

  return (
    <Card className="flex flex-1 flex-col">
      <div className="flex items-center justify-between gap-3">
        <h2 className="whitespace-nowrap text-[17px] font-medium leading-6 tracking-[-0.015em] text-ink-strong">Property sales by region</h2>
        <Dropdown value={range} options={regionRanges} onChange={setRange} size="sm" label="Sales period" />
      </div>

      {/* 3D map — same engine as the website's market map; markers show properties sold */}
      <SalesMap
        pins={pins}
        hover={hover ?? (areaHover !== null ? `city-${areaHover}` : null)}
        onHover={(id) => {
          if (id?.startsWith("city-")) {
            setHover(null);
            setAreaHover(Number(id.slice(5)));
          } else {
            setAreaHover(null);
            setHover(id as StateId | null);
          }
        }}
        focus={barHover}
        renderTip={(id) => {
          if (id.startsWith("city-")) {
            const i = Number(id.slice(5));
            return (
              <>
                <p className="text-[18px] font-medium leading-6 tracking-[-0.02em] tabular">
                  {areaCounts[i]}
                  <span className="ml-1 text-[12px] font-normal tracking-normal text-ink-muted">sold</span>
                </p>
                <p className="mt-0.5 text-[12px] text-ink-muted">{subAreas[i].name} · Texas</p>
              </>
            );
          }
          const e = usStates.find((x) => x.id === id)!;
          return (
            <>
              <div className="flex items-center gap-2.5">
                <p className="text-[22px] font-medium leading-7 tracking-[-0.03em] tabular">
                  <span className="mr-0.5 text-[15px] font-normal tracking-normal text-ink-muted">$</span>
                  {fmt(value[e.id])}
                  <span className="text-ink-muted">M</span>
                </p>
                <span className="tip-pill tabular">{pct(value[e.id])}%</span>
              </div>
              <p className="mt-0.5 text-[12px] text-ink-muted tabular">
                {e.name} · {sold[e.id]} properties sold
              </p>
            </>
          );
        }}
      />

      {/* Sales breakdown */}
      <div onMouseLeave={() => setBarHover(null)}>
        <div className="grid grid-cols-5">
          {segments.map((s) => (
            <p key={s.key} className="truncate border-l border-line pb-2 pl-1.5 text-[11.5px] text-ink-muted first:border-l-0 first:pl-0">
              {s.label}
            </p>
          ))}
        </div>
        <div className="grid grid-cols-5 overflow-hidden rounded-[12px]">
          {segments.map((s, i) => (
            <button
              key={s.key}
              type="button"
              aria-label={`${s.label}: $${fmt(s.v)}M, ${pct(s.v)}% of sales`}
              onMouseEnter={() => setBarHover(s.ids)}
              onFocus={() => setBarHover(s.ids)}
              onBlur={() => setBarHover(null)}
              className={cn(
                "flex h-14 flex-col items-center justify-center gap-1 px-0.5 tabular transition-opacity duration-200 cursor-pointer",
                barHover && barHover !== s.ids && "opacity-45",
              )}
              style={{ background: SEG[i].bg }}
            >
              {s.v > 0 ? (
                <>
                  <span className={cn("whitespace-nowrap text-[11px] font-semibold leading-none tracking-[-0.02em]", SEG[i].fg)}>${fmt(s.v)}M</span>
                  <span className={cn("text-[11px] font-medium leading-none", SEG[i].sub)}>{pct(s.v)}%</span>
                </>
              ) : (
                <span className={cn("text-[12px] font-semibold opacity-60", SEG[i].fg)}>—</span>
              )}
            </button>
          ))}
        </div>
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------------ 3D sales map (shared website map engine) */

/** Marker position per state (geographic centre, nudged so Texas clears its city dots). */
const STATE_LNGLAT: Record<StateId, [number, number]> = {
  california: [-119.6, 37.2],
  texas: [-100.4, 31.9],
  florida: [-81.6, 28.3],
  "new-york": [-75.4, 42.9],
  arizona: [-111.8, 34.3],
  illinois: [-89.3, 40.1],
  georgia: [-83.5, 32.7],
};
const US_BOUNDS: [[number, number], [number, number]] = [
  [-124.5, 25.2],
  [-71.5, 45.2],
];

type Pin = { id: string; label: string; sub?: string; lng: number; lat: number; d: number; kind: "top" | "lead" | "dot" | "city"; text?: string; ids: StateId[] };

const PIN_STYLE: Record<Pin["kind"], string> = {
  top: "background:#DAA21F;color:#191B23;border:2px solid #fff;box-shadow:0 6px 14px -6px rgba(25,27,35,.45)",
  lead: "background:#26282F;color:#fff;border:2px solid #fff;box-shadow:0 6px 14px -6px rgba(25,27,35,.45)",
  dot: "background:#B2B2B7;border:1.5px solid #fff;box-shadow:0 3px 8px -3px rgba(25,27,35,.4)",
  city: "background:#4A4C55;border:2px solid #fff;box-shadow:0 3px 8px -3px rgba(25,27,35,.45)",
};

function SalesMap({
  pins,
  hover,
  onHover,
  focus,
  renderTip,
}: {
  pins: Pin[];
  hover: string | null;
  onHover: (id: string | null) => void;
  focus: StateId[] | null;
  renderTip: (id: string) => React.ReactNode;
}) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<MLMap | null>(null);
  const markers = useRef<Record<string, { m: maplibregl.Marker; b: HTMLButtonElement; pin: Pin }>>({});
  const [ready, setReady] = useState(false);
  const [pt, setPt] = useState<{ x: number; y: number } | null>(null);
  const onHoverRef = useRef(onHover);
  onHoverRef.current = onHover;

  useEffect(() => {
    if (!el.current) return;
    const m = new maplibregl.Map({
      container: el.current,
      style: MAP_STYLE_URL,
      bounds: US_BOUNDS,
      fitBoundsOptions: { padding: { top: 36, right: 28, bottom: 24, left: 28 } },
      ...mapCamera("3d", false),
      maxPitch: 75,
      attributionControl: { compact: true },
      cooperativeGestures: true,
    });
    map.current = m;
    m.addControl(new maplibregl.NavigationControl({ visualizePitch: true, showCompass: true }), "bottom-left");
    m.on("load", () => {
      addTerrainLayers(m);
      collapseAttribution(el.current);
      // The card is close to square: tilt a little further and zoom in so the US fills it (all markets stay in view).
      m.jumpTo({ zoom: m.getZoom() + 0.12, pitch: 46, center: [-98.4, 38.6] });
      setReady(true);
    });
    const ro = new ResizeObserver(() => m.resize());
    ro.observe(el.current);
    return () => {
      ro.disconnect();
      m.remove();
      map.current = null;
      markers.current = {};
    };
  }, []);

  // (Re)build markers when the data changes.
  const key = pins.map((p) => `${p.id}:${p.d}:${p.text ?? ""}:${p.kind}`).join("|");
  useEffect(() => {
    const m = map.current;
    if (!m || !ready) return;
    Object.values(markers.current).forEach(({ m: mk }) => mk.remove());
    markers.current = {};
    pins.forEach((p, i) => {
      const wrap = document.createElement("div");
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", p.sub ? `${p.label}: ${p.sub}` : p.label);
      b.style.cssText = `${PIN_STYLE[p.kind]};width:${p.d}px;height:${p.d}px;border-radius:999px;display:flex;align-items:center;justify-content:center;font:600 ${p.d >= 36 ? 15 : p.d >= 28 ? 13 : 11}px/1 var(--font-geist-sans),Geist,system-ui;font-variant-numeric:tabular-nums;cursor:pointer;transition:transform .2s cubic-bezier(.22,1,.36,1),opacity .2s;z-index:${10 + i}`;
      if (p.text) b.textContent = p.text;
      b.onmouseenter = b.onfocus = () => onHoverRef.current(p.id);
      b.onmouseleave = b.onblur = () => onHoverRef.current(null);
      wrap.appendChild(b);
      markers.current[p.id] = { m: new maplibregl.Marker({ element: wrap, anchor: "center" }).setLngLat([p.lng, p.lat]).addTo(m), b, pin: p };
    });
  }, [key, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  // Hover lift + dimming from the breakdown bar.
  useEffect(() => {
    Object.entries(markers.current).forEach(([id, { b, pin }]) => {
      b.style.transform = hover === id ? "scale(1.12)" : "scale(1)";
      b.style.opacity = focus && !pin.ids.some((s) => focus.includes(s)) ? "0.35" : "1";
      b.parentElement!.style.zIndex = hover === id ? "40" : "";
    });
  }, [hover, focus, key]);

  // Keep the tooltip pinned to the hovered marker while the camera moves.
  useEffect(() => {
    const m = map.current;
    const target = hover ? markers.current[hover]?.pin : null;
    if (!m || !target) {
      setPt(null);
      return;
    }
    const place = () => {
      const p = m.project([target.lng, target.lat]);
      setPt({ x: p.x, y: p.y - target.d / 2 - 10 });
    };
    place();
    m.on("move", place);
    return () => {
      m.off("move", place);
    };
  }, [hover]);

  return (
    <div className="relative mt-3 min-h-[340px] flex-1 overflow-hidden rounded-[18px] bg-[#EDEDEF] ring-1 ring-inset ring-line-soft">
      {/* MapLibre sets position:relative on its container, so size it inside an absolute wrapper. */}
      <div className="absolute inset-0">
        <div ref={el} className="h-full w-full" />
      </div>
      {hover && pt && (
        <div className="pointer-events-none absolute z-40 -translate-x-1/2 -translate-y-full" style={{ left: `clamp(90px, ${pt.x}px, calc(100% - 90px))`, top: pt.y }}>
          <div role="tooltip" data-arrow="bottom" className="glass-tip animate-pop-in whitespace-nowrap">
            {renderTip(hover)}
          </div>
        </div>
      )}
    </div>
  );
}
