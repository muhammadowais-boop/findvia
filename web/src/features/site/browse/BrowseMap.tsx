"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import maplibregl, { type Map as MLMap } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { CloseCircle, Maximize4, SearchStatus } from "iconsax-react";
import { cn } from "@/lib/cn";
import { listingPlaces, type MarketListing } from "@/data/marketplace";
import { listingPhoto } from "../SiteSections";
import { shortPrice } from "./filters";

import { mapStyle } from "@/data/mapStyle";
const STYLE_URL = mapStyle() as string;
const CLUSTER_PX = 56;
const US_BOUNDS: [[number, number], [number, number]] = [
  [-125, 24],
  [-66, 50],
];

type Marker = { kind: "one"; p: MarketListing } | { kind: "many"; ps: MarketListing[] };

/**
 * Listing map (MapLibre + OpenFreeMap, no key). White price markers that group into charcoal
 * count clusters when they crowd at lower zoom; the selected / hovered home turns mustard and
 * shows a small preview. "Search this area" appears after the user moves the map.
 */
export function BrowseMap({
  listings,
  activeId,
  selectedId,
  onSelect,
  onSearchArea,
  fullscreen,
  onFullscreen,
  areaActive,
}: {
  listings: MarketListing[];
  activeId: string | null;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onSearchArea: (b: [number, number, number, number]) => void;
  fullscreen: boolean;
  onFullscreen: (v: boolean) => void;
  areaActive: boolean;
}) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<MLMap | null>(null);
  const markers = useRef<maplibregl.Marker[]>([]);
  const [ready, setReady] = useState(false);
  const [moved, setMoved] = useState(false);
  const [preview, setPreview] = useState<{ x: number; y: number } | null>(null);
  const latest = useRef({ listings, onSelect, selectedId, activeId });
  latest.current = { listings, onSelect, selectedId, activeId };

  // Build the map once.
  useEffect(() => {
    if (!el.current) return;
    const m = new maplibregl.Map({ container: el.current, style: STYLE_URL, bounds: US_BOUNDS, fitBoundsOptions: { padding: 40 }, attributionControl: { compact: true } });
    map.current = m;
    m.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-right");
    m.on("load", () => {
      el.current?.querySelector(".maplibregl-ctrl-attrib")?.classList.remove("maplibregl-compact-show");
      setReady(true);
    });
    // Only user gestures (not our own fitBounds) offer "Search this area".
    const userMove = (e: { originalEvent?: unknown }) => e.originalEvent && setMoved(true);
    m.on("dragend", userMove);
    m.on("zoomend", userMove);
    m.on("click", () => latest.current.onSelect(null));
    return () => {
      m.remove();
      map.current = null;
    };
  }, []);

  // Rebuild markers (with screen-space clustering) whenever the view or the listings change.
  useEffect(() => {
    const m = map.current;
    if (!m || !ready) return;
    const draw = () => {
      markers.current.forEach((mk) => mk.remove());
      markers.current = [];
      const pts = latest.current.listings
        .filter((p) => listingPlaces[p.id])
        .map((p) => ({ p, px: m.project([listingPlaces[p.id].lng, listingPlaces[p.id].lat]) }));
      const groups: { ps: MarketListing[]; x: number; y: number }[] = [];
      for (const { p, px } of pts) {
        const g = groups.find((g) => Math.hypot(g.x - px.x, g.y - px.y) < CLUSTER_PX);
        if (g) g.ps.push(p);
        else groups.push({ ps: [p], x: px.x, y: px.y });
      }
      for (const g of groups) {
        const item: Marker = g.ps.length === 1 ? { kind: "one", p: g.ps[0] } : { kind: "many", ps: g.ps };
        const node = document.createElement("button");
        node.type = "button";
        // MapLibre owns the wrapper transform; our hover/active transforms live on the inner button.
        const wrap = document.createElement("div");
        wrap.appendChild(node);
        if (item.kind === "one") {
          const pl = listingPlaces[item.p.id];
          node.className = "findvia-price";
          node.dataset.id = item.p.id;
          node.dataset.active = String(item.p.id === latest.current.selectedId || item.p.id === latest.current.activeId);
          node.textContent = shortPrice(item.p);
          node.setAttribute("aria-label", `${item.p.name}, ${item.p.price}${item.p.priceSuffix ?? ""}`);
          node.onclick = (e) => {
            e.stopPropagation();
            latest.current.onSelect(item.p.id);
          };
          markers.current.push(new maplibregl.Marker({ element: wrap, anchor: "bottom" }).setLngLat([pl.lng, pl.lat]).addTo(m));
        } else {
          const lngs = item.ps.map((p) => listingPlaces[p.id].lng);
          const lats = item.ps.map((p) => listingPlaces[p.id].lat);
          const center: [number, number] = [lngs.reduce((a, b) => a + b, 0) / lngs.length, lats.reduce((a, b) => a + b, 0) / lats.length];
          node.className = "findvia-cluster";
          node.dataset.ids = item.ps.map((p) => p.id).join(",");
          node.textContent = String(item.ps.length);
          node.setAttribute("aria-label", `${item.ps.length} homes — zoom in`);
          node.onclick = (e) => {
            e.stopPropagation();
            m.fitBounds(
              [
                [Math.min(...lngs), Math.min(...lats)],
                [Math.max(...lngs), Math.max(...lats)],
              ],
              { padding: 90, maxZoom: 14, duration: 900 },
            );
          };
          markers.current.push(new maplibregl.Marker({ element: wrap, anchor: "center" }).setLngLat(center).addTo(m));
        }
      }
    };
    draw();
    m.on("zoomend", draw);
    m.on("moveend", draw);
    return () => {
      m.off("zoomend", draw);
      m.off("moveend", draw);
    };
  }, [ready, listings]);

  // Frame the current results (unless the user is searching a drawn area).
  useEffect(() => {
    const m = map.current;
    if (!m || !ready || areaActive) return;
    const pls = listings.map((p) => listingPlaces[p.id]).filter(Boolean);
    if (!pls.length) return;
    m.fitBounds(
      [
        [Math.min(...pls.map((p) => p.lng)), Math.min(...pls.map((p) => p.lat))],
        [Math.max(...pls.map((p) => p.lng)), Math.max(...pls.map((p) => p.lat))],
      ],
      { padding: { top: 90, bottom: 60, left: 60, right: 60 }, maxZoom: 12, duration: 700 },
    );
    setMoved(false);
  }, [ready, listings, areaActive]);

  // Highlight state + preview position follow hover/selection.
  useEffect(() => {
    markers.current.forEach((mk) => {
      const n = mk.getElement().firstElementChild as HTMLElement | null;
      if (!n) return;
      if (n.dataset.id) n.dataset.active = String(n.dataset.id === selectedId || n.dataset.id === activeId);
      if (n.dataset.ids) n.dataset.active = String(!!activeId && n.dataset.ids.split(",").includes(activeId));
    });
  }, [activeId, selectedId, listings]);

  const selected = listings.find((p) => p.id === selectedId) ?? null;
  useEffect(() => {
    const m = map.current;
    if (!m || !selected) {
      setPreview(null);
      return;
    }
    const pl = listingPlaces[selected.id];
    const place = () => {
      const pt = m.project([pl.lng, pl.lat]);
      setPreview({ x: pt.x, y: pt.y });
    };
    const b = m.getBounds();
    if (!b.contains([pl.lng, pl.lat])) m.easeTo({ center: [pl.lng, pl.lat], duration: 600 });
    place();
    m.on("move", place);
    return () => {
      m.off("move", place);
    };
  }, [selected]);

  // Resize when entering / leaving full screen.
  useEffect(() => {
    const t = setTimeout(() => map.current?.resize(), 60);
    return () => clearTimeout(t);
  }, [fullscreen]);

  return (
    <div className="relative h-full w-full overflow-hidden rounded-[24px] bg-[#EDEDEF] ring-1 ring-line">
      {/* MapLibre forces position:relative on its container, so size it inside an absolute box. */}
      <div className="absolute inset-0">
        <div ref={el} className="h-full w-full" />
      </div>

      {moved && (
        <button
          type="button"
          onClick={() => {
            const b = map.current?.getBounds();
            if (b) onSearchArea([b.getWest(), b.getSouth(), b.getEast(), b.getNorth()]);
            setMoved(false);
          }}
          className="animate-pop-in absolute left-1/2 top-4 z-10 inline-flex h-10 -translate-x-1/2 items-center gap-2 rounded-full bg-char-700 px-4 text-[14px] font-medium text-white shadow-[0_10px_24px_-12px_rgba(11,12,16,0.6)] hover:bg-char-950 cursor-pointer"
        >
          <SearchStatus size={16} color="currentColor" />
          Search this area
        </button>
      )}

      <button
        type="button"
        onClick={() => onFullscreen(!fullscreen)}
        aria-label={fullscreen ? "Exit full screen map" : "Full screen map"}
        className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white text-ink-strong ring-1 ring-inset ring-line hover:bg-mist-50 cursor-pointer"
      >
        {fullscreen ? <CloseCircle size={18} color="currentColor" /> : <Maximize4 size={17} color="currentColor" />}
      </button>

      {selected && preview && (
        <div className="pointer-events-none absolute z-20" style={{ left: preview.x, top: preview.y }}>
          <div className="animate-pop-in pointer-events-auto absolute bottom-[46px] left-0 w-[260px] -translate-x-1/2 overflow-hidden rounded-[18px] bg-white shadow-[0_18px_40px_-18px_rgba(11,12,16,0.5)] ring-1 ring-line">
            <div className="relative h-[120px]">
              <img src={listingPhoto(selected)} alt="" className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => onSelect(null)}
                aria-label="Close preview"
                className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-ink-strong hover:bg-white cursor-pointer"
              >
                <CloseCircle size={15} color="currentColor" />
              </button>
            </div>
            <div className="p-3">
              <p className="truncate text-[15px] font-medium text-ink-strong">{selected.name}</p>
              <p className="truncate text-[12.5px] text-ink-muted">{selected.location}</p>
              <div className="mt-2 flex items-center justify-between gap-2">
                <p className="text-[16px] font-medium text-ink-strong tabular">
                  {selected.price}
                  {selected.priceSuffix && <span className="text-[12px] font-normal text-ink-muted">{selected.priceSuffix}</span>}
                </p>
                <Link href={`/properties/${selected.id}`} className="inline-flex h-8 items-center rounded-full bg-char-700 px-3 text-[12.5px] font-medium text-white hover:bg-char-950">
                  View property
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
      <span className={cn("sr-only")} aria-live="polite">
        {selected ? `${selected.name} selected` : ""}
      </span>
    </div>
  );
}
