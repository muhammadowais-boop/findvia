"use client";

import { useEffect, useRef, useState } from "react";
import maplibregl, { type Map as MLMap } from "maplibre-gl";
import { MAP_STYLE_URL, addTerrainLayers, collapseAttribution, mapCamera, type MapView } from "@/components/map/terrainMap";
import "maplibre-gl/dist/maplibre-gl.css";
import { ArrowRight, Location, Map1, Maximize4 } from "iconsax-react";
import { cn } from "@/lib/cn";
import Link from "next/link";
import { TabPill } from "@/components/ui/TabPill";
import { marketCities, marketListings, marketTotals } from "@/data/marketplace";
import { SectionHead, WRAP } from "./SiteSections";

type View = MapView;
type City = (typeof marketCities)[number];
const TOP = marketCities[0].id;
const PADDING = { top: 80, right: 56, bottom: 56, left: 56 };
const CITY_BOUNDS: [[number, number], [number, number]] = marketCities.reduce<[[number, number], [number, number]]>(
  ([[w, s], [e, n]], c) => [
    [Math.min(w, c.lon), Math.min(s, c.lat)],
    [Math.max(e, c.lon), Math.max(n, c.lat)],
  ],
  [
    [180, 90],
    [-180, -90],
  ],
);
const camera = mapCamera;

/* ------------------------------------------------------------------ Map panel */

function TerrainMap({ view, focus, onSelect }: { view: View; focus: string | null; onSelect: (id: string | null) => void }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<MLMap | null>(null);
  const pins = useRef<Record<string, HTMLButtonElement>>({});
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  const reduced = useRef(false);

  // Build the map once.
  useEffect(() => {
    if (!el.current) return;
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const m = new maplibregl.Map({
      container: el.current,
      style: MAP_STYLE_URL,
      bounds: CITY_BOUNDS,
      fitBoundsOptions: { padding: PADDING },
      ...camera("3d", false),
      maxPitch: 75,
      attributionControl: { compact: true },
      cooperativeGestures: true,
    });
    map.current = m;
    m.addControl(new maplibregl.NavigationControl({ visualizePitch: true, showCompass: true }), "bottom-left");
    m.on("error", (e) => {
      // Ignore individual tile hiccups; only flag a failed style.
      if (!m.isStyleLoaded() && String(e.error?.message ?? "").length) setError(true);
    });

    m.on("load", () => {
      // Terrain, hillshade, 3D buildings and sky (shared with the dashboard sales map).
      addTerrainLayers(m);

      // Circular count markers.
      marketCities.forEach((city) => {
        const wrap = document.createElement("div");
        const b = document.createElement("button");
        b.type = "button";
        b.className = "findvia-pin";
        b.textContent = String(city.homes);
        b.setAttribute("aria-label", `${city.name}: ${city.homes} homes`);
        b.dataset.top = String(city.id === TOP);
        b.onclick = (ev) => {
          ev.stopPropagation();
          onSelectRef.current(city.id);
        };
        wrap.appendChild(b);
        pins.current[city.id] = b;
        new maplibregl.Marker({ element: wrap, anchor: "center" }).setLngLat([city.lon, city.lat]).addTo(m);
      });
      // Start the credits collapsed behind the ⓘ button so they never cover the map on small screens.
      collapseAttribution(el.current);
      setReady(true);
    });

    return () => {
      m.remove();
      map.current = null;
      pins.current = {};
    };
  }, []);

  // Camera: fly into the selected city, or back out to all markets; keep markers in sync.
  useEffect(() => {
    Object.entries(pins.current).forEach(([id, b]) => (b.dataset.active = String(id === focus)));
    const m = map.current;
    if (!m || !ready) return;
    const c = marketCities.find((x) => x.id === focus);
    const dur = reduced.current ? 0 : undefined;
    if (c) m.flyTo({ center: [c.lon, c.lat], zoom: view === "3d" ? 14.2 : 12, ...camera(view, true), duration: dur ?? 2600, curve: 1.5, essential: true });
    else m.fitBounds(CITY_BOUNDS, { padding: PADDING, ...camera(view, false), duration: dur ?? 1800 });
  }, [focus, view, ready]);

  return (
    <>
      {/* MapLibre sets position:relative on its container, so size it inside an absolute wrapper. */}
      <div className="absolute inset-0">
        <div ref={el} className="h-full w-full" />
      </div>
      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#EDEDEF] p-6 pt-16 text-center">
          <div className="max-w-[420px]">
            <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink-strong ring-1 ring-inset ring-line">
              <Map1 size={20} color="currentColor" />
            </span>
            <p className="mt-4 text-[18px] font-medium text-ink-strong">The map couldn’t load</p>
            <p className="mt-2 text-[14px] leading-6 text-ink-muted">Check your connection and refresh. Markets are still listed on the left.</p>
          </div>
        </div>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ Section */

const listingsIn = (c: City) => marketListings.filter((p) => p.location.endsWith(c.name));

export function MarketMap() {
  const [view, setView] = useState<View>("3d");
  const [focus, setFocus] = useState<string | null>(null);
  const f = marketCities.find((c) => c.id === focus);
  const homes = f ? listingsIn(f).slice(0, 3) : [];

  return (
    <section className={cn("bg-gradient-to-b from-[#F5F2EB] to-[#EDEDEF] py-24 lg:py-32", WRAP)}>
      <div className="grid grid-cols-10 items-center gap-y-10 lg:gap-x-12">
        {/* City list — 30% */}
        <div className="col-span-10 lg:col-span-3">
          <SectionHead title="Explore homes across the US" sub={`${marketTotals.homes} homes in ${marketCities.length} of the country’s most active markets. Choose a city to zoom in.`} />
          <ul className="mt-8 border-t border-line">
            {marketCities.map((c) => {
              const on = focus === c.id;
              return (
                <li key={c.id} className="border-b border-line">
                  <button
                    type="button"
                    onClick={() => setFocus(on ? null : c.id)}
                    aria-pressed={on}
                    className={cn(
                      "flex w-full items-center gap-3 px-3 py-3 text-left text-[15px] text-ink-strong transition-colors cursor-pointer",
                      on ? "bg-mustard-50 shadow-[inset_2px_0_0_#DAA21F]" : "hover:bg-white/70",
                    )}
                  >
                    <Location size={16} variant={on ? "Bold" : "Linear"} color="currentColor" className={on ? "text-mustard-500" : "text-ink-muted"} />
                    <span className={cn(on && "font-medium")}>{c.name}</span>
                    <span className="ml-auto text-[14px] text-ink-muted tabular">{c.homes} homes</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <Link href="/properties" className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-char-700 px-5 text-[15px] font-medium text-white transition-colors hover:bg-char-950">
            Browse all properties
            <ArrowRight size={16} color="currentColor" />
          </Link>
        </div>

        {/* Map — 70% */}
        <div className="col-span-10 lg:col-span-7">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] bg-[#EDEDEF] ring-1 ring-line sm:aspect-[16/10]">
            <TerrainMap view={view} focus={focus} onSelect={setFocus} />

            {/* Controls */}
            <div className="pointer-events-none absolute left-4 right-4 top-4 z-10 flex items-center justify-between gap-2">
              <div className="pointer-events-auto">
                <TabPill value={view} onChange={setView} size="sm" items={[{ key: "3d", label: "3D" }, { key: "2d", label: "2D" }]} />
              </div>
              {focus && (
                <button
                  type="button"
                  onClick={() => setFocus(null)}
                  className="pointer-events-auto inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-3.5 text-[13px] font-medium text-ink-strong ring-1 ring-inset ring-line hover:bg-mist-50 cursor-pointer"
                >
                  <Maximize4 size={14} color="currentColor" />
                  All markets
                </button>
              )}
            </div>

            {/* Selected city: available homes */}
            {f && (
              <div key={f.id} className="animate-pop-in absolute bottom-4 left-4 right-4 z-10 rounded-[20px] bg-white p-3 ring-1 ring-line sm:left-auto sm:w-[360px]">
                <div className="flex items-center justify-between gap-3 px-1">
                  <div>
                    <p className="text-[16px] font-medium text-ink-strong">{f.name}</p>
                    <p className="text-[13px] text-ink-muted tabular">{f.homes} homes for sale and rent</p>
                  </div>
                  <Link href={`/properties?q=${encodeURIComponent(f.name)}`} className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-char-700 px-3.5 text-[13px] font-medium text-white hover:bg-char-950">
                    View all
                    <ArrowRight size={14} color="currentColor" />
                  </Link>
                </div>
                {homes.length > 0 && (
                  <ul className="mt-2.5 space-y-1 border-t border-line-soft pt-2.5">
                    {homes.map((p) => (
                      <li key={p.id} className="flex items-center justify-between gap-3 px-1 py-1 text-[13px]">
                        <span className="min-w-0 truncate text-ink-strong">
                          {p.name} <span className="text-ink-muted">· {p.location.split(",")[0]}</span>
                        </span>
                        <span className="shrink-0 font-medium text-ink-strong tabular">
                          {p.price}
                          {p.priceSuffix && <span className="font-normal text-ink-muted">{p.priceSuffix}</span>}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
