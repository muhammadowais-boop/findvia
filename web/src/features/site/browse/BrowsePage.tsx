"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowDown2, CloseCircle, Element3, Home2, Location, MagicStar, Map1, RowVertical, SearchNormal1, Setting4 } from "iconsax-react";
import { cn } from "@/lib/cn";
import { TabPill } from "@/components/ui/TabPill";
import { Dropdown } from "@/components/ui/Dropdown";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { SiteHeader } from "../SiteHeader";
import { MarketCard } from "../MarketCard";
import { BrowseMap } from "./BrowseMap";
import { applyFilters, BATHS, BEDS, DEFAULT_FILTERS, EXTRAS, PRICES, SORTS, sortListings, TYPES, type Deal, type Filters, type Sort } from "./filters";

const PAD = "px-4 sm:px-6 lg:px-8 2xl:px-12";

/** Compact pill around a native select: accessible, keyboard- and touch-friendly. */
function PillSelect<T extends string>({ value, options, onChange, label, icon, isDefault }: { value: T; options: readonly T[]; onChange: (v: T) => void; label: string; icon?: React.ReactNode; isDefault: boolean }) {
  return (
    <label
      className={cn(
        "relative inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full bg-white pl-3.5 pr-3 text-[14px] ring-1 ring-inset transition-colors focus-within:ring-char-700",
        isDefault ? "text-ink-strong ring-line hover:ring-char-300" : "font-medium text-ink-strong ring-char-700",
      )}
    >
      {icon && <span className="text-ink-muted">{icon}</span>}
      <span className="whitespace-nowrap">{value}</span>
      <ArrowDown2 size={14} color="currentColor" className="text-ink-muted" />
      <select value={value} onChange={(e) => onChange(e.target.value as T)} aria-label={label} className="absolute inset-0 cursor-pointer opacity-0">
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}

export function BrowsePage() {
  const router = useRouter();
  const params = useSearchParams();
  const lg = useMediaQuery("(min-width: 1024px)", true);

  // Initial state from the URL (landing search, nav links and "View on map" all deep-link here).
  const [f, setF] = useState<Filters>(() => {
    const deal: Deal = params.get("deal") === "Rent" ? "Rent" : "Buy";
    const pick = <T extends string>(key: string, list: readonly T[], fallback: T) => (list.includes(params.get(key) as T) ? (params.get(key) as T) : fallback);
    return {
      ...DEFAULT_FILTERS,
      deal,
      q: params.get("q") ?? "",
      type: pick("type", TYPES, "Any type"),
      price: PRICES[deal].includes(params.get("price") ?? "") ? params.get("price")! : PRICES[deal][0],
      beds: pick("beds", BEDS, "Any beds"),
      ai: params.get("ai") ?? "",
    };
  });
  const [mode, setMode] = useState<"classic" | "ai">(params.get("mode") === "ai" ? "ai" : "classic");
  const [draftQ, setDraftQ] = useState(f.q);
  const [draftAi, setDraftAi] = useState(f.ai);
  const [sort, setSort] = useState<Sort>("Recommended");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [showMap, setShowMap] = useState(true);
  const [mobileMap, setMobileMap] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(params.get("focus"));
  const listRef = useRef<HTMLDivElement>(null);

  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => setF((x) => ({ ...x, [k]: v }));
  const results = useMemo(() => sortListings(applyFilters(f, mode), sort), [f, mode, sort]);

  // Keep the URL shareable.
  useEffect(() => {
    const sp = new URLSearchParams();
    sp.set("deal", f.deal);
    if (mode === "ai") {
      sp.set("mode", "ai");
      if (f.ai) sp.set("ai", f.ai);
    } else {
      if (f.q) sp.set("q", f.q);
      if (f.type !== "Any type") sp.set("type", f.type);
      if (f.price !== PRICES[f.deal][0]) sp.set("price", f.price);
      if (f.beds !== "Any beds") sp.set("beds", f.beds);
    }
    router.replace(`/properties?${sp.toString()}`, { scroll: false });
  }, [f, mode, router]);

  // Selecting a marker scrolls its card into view.
  useEffect(() => {
    if (!selectedId) return;
    listRef.current?.querySelector(`[data-listing="${selectedId}"]`)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [selectedId]);

  const submit = () => (mode === "ai" ? set("ai", draftAi.trim()) : set("q", draftQ.trim()));
  const clearAll = () => {
    setF({ ...DEFAULT_FILTERS, deal: f.deal, price: PRICES[f.deal][0] });
    setDraftQ("");
    setDraftAi("");
  };
  const activeExtras = f.extras.length + (f.baths !== "Any baths" ? 1 : 0);
  const mapVisible = lg ? showMap : mobileMap;
  const cols = view === "list" ? (showMap ? "2xl:grid-cols-2" : "lg:grid-cols-2") : showMap ? "sm:grid-cols-2 2xl:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4";

  return (
    <div className="min-h-screen bg-white text-ink-strong lg:flex lg:h-[100svh] lg:flex-col lg:overflow-hidden">
      <SiteHeader deal={f.deal} />

      {/* Sticky search & filter toolbar */}
      <div className={cn("sticky top-[72px] z-40 border-b border-line-soft bg-white/95 py-3 backdrop-blur lg:static", PAD)}>
        <div className="flex flex-wrap items-center gap-2 lg:flex-nowrap">
          <TabPill
            value={f.deal}
            onChange={(d) => setF((x) => ({ ...x, deal: d, price: PRICES[d][0] }))}
            items={[
              { key: "Buy", label: "Buy" },
              { key: "Rent", label: "Rent" },
            ]}
          />
          <TabPill
            value={mode}
            onChange={setMode}
            size="sm"
            items={[
              { key: "classic", label: <span className="flex items-center gap-1.5"><SearchNormal1 size={14} color="currentColor" />Classic</span> },
              { key: "ai", label: <span className="flex items-center gap-1.5"><MagicStar size={14} variant={mode === "ai" ? "Bold" : "Linear"} color="currentColor" className={mode === "ai" ? "text-mustard-500" : ""} />AI Search</span> },
            ]}
          />
          <span className="mx-1 hidden h-6 w-px shrink-0 bg-line sm:block" />

          {mode === "classic" ? (
            <>
              <label className="flex h-11 min-w-[200px] flex-1 items-center gap-2 rounded-full bg-white px-4 ring-1 ring-inset ring-line focus-within:ring-char-700">
                <Location size={16} color="currentColor" className="shrink-0 text-ink-muted" />
                <input
                  value={draftQ}
                  onChange={(e) => setDraftQ(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && submit()}
                  placeholder="City, neighborhood or ZIP"
                  aria-label="Location, neighborhood or ZIP code"
                  className="w-full bg-transparent text-[14px] text-ink-strong outline-none placeholder:text-ink-subtle"
                />
                {draftQ && (
                  <button type="button" aria-label="Clear location" onClick={() => (setDraftQ(""), set("q", ""))} className="text-ink-muted hover:text-ink-strong cursor-pointer">
                    <CloseCircle size={15} color="currentColor" />
                  </button>
                )}
              </label>
              <div className="hidden items-center gap-2 xl:flex">
                <PillSelect label="Property type" icon={<Home2 size={15} color="currentColor" />} value={f.type} options={TYPES} onChange={(v) => set("type", v)} isDefault={f.type === "Any type"} />
                <PillSelect label="Price" value={f.price} options={PRICES[f.deal]} onChange={(v) => set("price", v)} isDefault={f.price === PRICES[f.deal][0]} />
                <PillSelect label="Bedrooms" value={f.beds} options={BEDS} onChange={(v) => set("beds", v)} isDefault={f.beds === "Any beds"} />
                <PillSelect label="Bathrooms" value={f.baths} options={BATHS} onChange={(v) => set("baths", v)} isDefault={f.baths === "Any baths"} />
              </div>
            </>
          ) : (
            <label className="ai-edge flex h-11 min-w-[240px] flex-1 items-center gap-2.5 rounded-full px-4">
              <MagicStar size={17} variant="Bold" color="currentColor" className="shrink-0 text-mustard-500" />
              <input
                value={draftAi}
                onChange={(e) => setDraftAi(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && submit()}
                placeholder="e.g. 3 bed home in Austin with a pool under $6M"
                aria-label="Describe the home you want"
                className="w-full bg-transparent text-[14px] text-ink-strong outline-none placeholder:text-ink-muted"
              />
            </label>
          )}

          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setMoreOpen((o) => !o)}
              aria-expanded={moreOpen}
              className={cn("inline-flex h-11 items-center gap-2 rounded-full bg-white px-4 text-[14px] text-ink-strong ring-1 ring-inset transition-colors cursor-pointer", moreOpen || activeExtras ? "ring-char-700" : "ring-line hover:ring-char-300")}
            >
              <Setting4 size={16} color="currentColor" />
              <span className="hidden sm:inline">Filters</span>
              {activeExtras > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-char-700 px-1 text-[11px] font-semibold text-white">{activeExtras}</span>}
            </button>
          </div>
          <button type="button" onClick={submit} className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-char-700 px-5 text-[14px] font-medium text-white transition-colors hover:bg-char-950 cursor-pointer">
            <SearchNormal1 size={16} color="currentColor" />
            <span className="hidden sm:inline">Search</span>
          </button>
        </div>

        {/* More filters panel */}
        {moreOpen && (
          <div className="animate-fade-up mt-3 rounded-[20px] bg-[#F7F7F8] p-4 ring-1 ring-inset ring-line-soft">
            <div className="flex flex-wrap items-center gap-2 xl:hidden">
              <PillSelect label="Property type" icon={<Home2 size={15} color="currentColor" />} value={f.type} options={TYPES} onChange={(v) => set("type", v)} isDefault={f.type === "Any type"} />
              <PillSelect label="Price" value={f.price} options={PRICES[f.deal]} onChange={(v) => set("price", v)} isDefault={f.price === PRICES[f.deal][0]} />
              <PillSelect label="Bedrooms" value={f.beds} options={BEDS} onChange={(v) => set("beds", v)} isDefault={f.beds === "Any beds"} />
              <PillSelect label="Bathrooms" value={f.baths} options={BATHS} onChange={(v) => set("baths", v)} isDefault={f.baths === "Any baths"} />
            </div>
            <p className="mt-3 text-[13px] font-medium text-ink-muted xl:mt-0">Must have</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {EXTRAS.map((x) => {
                const on = f.extras.includes(x.label);
                return (
                  <button
                    key={x.label}
                    type="button"
                    aria-pressed={on}
                    onClick={() => set("extras", on ? f.extras.filter((e) => e !== x.label) : [...f.extras, x.label])}
                    className={cn("h-9 rounded-full px-3.5 text-[13px] font-medium ring-1 ring-inset transition-colors cursor-pointer", on ? "bg-char-700 text-white ring-char-700" : "bg-white text-ink-strong ring-line hover:ring-char-300")}
                  >
                    {x.label}
                  </button>
                );
              })}
              <button type="button" onClick={clearAll} className="ml-auto h-9 rounded-full px-3.5 text-[13px] font-medium text-ink-muted hover:text-ink-strong cursor-pointer">
                Clear all
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Split view: listings 60% · map 40% */}
      <main className={cn("lg:grid lg:min-h-0 lg:flex-1", showMap ? "lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]" : "lg:grid-cols-1")}>
        <div ref={listRef} className={cn("lg:min-h-0 lg:overflow-y-auto", PAD, "pb-24 pt-6 lg:pb-10", mobileMap && "hidden lg:block")}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-[28px] font-medium leading-[1.1] tracking-[-0.035em] text-ink-strong sm:text-[32px]">Explore properties</h1>
              <p className="mt-1.5 text-[15px] text-ink-muted">Discover homes that match your lifestyle and budget.</p>
            </div>
            <div className="flex items-center gap-2">
              <p className="mr-1 text-[14px] text-ink-muted tabular">
                <span className="font-medium text-ink-strong">{results.length}</span> {results.length === 1 ? "home" : "homes"}
              </p>
              <Dropdown value={sort} options={SORTS} onChange={setSort} size="sm" label="Sort listings" align="right" />
              <TabPill
                value={view}
                onChange={setView}
                size="sm"
                items={[
                  { key: "grid", label: <Element3 size={15} color="currentColor" />, ariaLabel: "Grid view" },
                  { key: "list", label: <RowVertical size={15} color="currentColor" />, ariaLabel: "List view" },
                ]}
              />
              <button
                type="button"
                onClick={() => setShowMap((s) => !s)}
                className="hidden h-9 items-center gap-1.5 rounded-full bg-white px-3 text-[13px] font-medium text-ink-strong ring-1 ring-inset ring-line hover:ring-char-300 lg:inline-flex cursor-pointer"
              >
                <Map1 size={15} color="currentColor" />
                {showMap ? "Hide map" : "Show map"}
              </button>
            </div>
          </div>

          {(f.bounds || f.q || (mode === "ai" && f.ai)) && (
            <div className="mt-4 flex flex-wrap gap-2">
              {f.bounds && <Chip onClear={() => set("bounds", null)}>Map area</Chip>}
              {mode === "classic" && f.q && <Chip onClear={() => (setDraftQ(""), set("q", ""))}>“{f.q}”</Chip>}
              {mode === "ai" && f.ai && <Chip onClear={() => (setDraftAi(""), set("ai", ""))}>AI: “{f.ai}”</Chip>}
            </div>
          )}

          {results.length ? (
            <div className={cn("mt-6 grid gap-x-5 gap-y-7", cols)}>
              {results.map((p) => (
                <MarketCard key={p.id} p={p} view={view} active={p.id === selectedId || p.id === hoverId} onHover={setHoverId} />
              ))}
            </div>
          ) : (
            <div className="mt-16 flex flex-col items-center text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F5F5F5] text-ink-muted">
                <SearchNormal1 size={20} color="currentColor" />
              </span>
              <p className="mt-4 text-[18px] font-medium text-ink-strong">No homes match these filters</p>
              <p className="mt-1 text-[14px] text-ink-muted">Try another area, a wider price range or fewer must-haves.</p>
              <button type="button" onClick={clearAll} className="mt-5 inline-flex h-10 items-center rounded-full px-4 text-[14px] font-medium text-ink-strong ring-1 ring-inset ring-line hover:bg-mist-50 cursor-pointer">
                Clear filters
              </button>
            </div>
          )}
        </div>

        {/* Map — persistent on desktop, toggled on smaller screens */}
        {mapVisible && (
          <aside
            className={cn(
              fullscreen ? "fixed inset-0 z-[70] bg-white p-3" : "lg:min-h-0 lg:py-4 lg:pr-4 2xl:pr-6",
              !fullscreen && !lg && "h-[calc(100svh-150px)] px-3 pb-3 pt-3",
            )}
          >
            <BrowseMap
              listings={results}
              activeId={hoverId}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onSearchArea={(b) => set("bounds", b)}
              fullscreen={fullscreen}
              onFullscreen={setFullscreen}
              areaActive={!!f.bounds}
            />
          </aside>
        )}
      </main>

      {/* Mobile / tablet: list ↔ map toggle */}
      <button
        type="button"
        onClick={() => setMobileMap((m) => !m)}
        className="fixed bottom-5 left-1/2 z-50 inline-flex h-12 -translate-x-1/2 items-center gap-2 rounded-full bg-char-700 px-5 text-[14px] font-medium text-white shadow-[0_14px_30px_-14px_rgba(11,12,16,0.7)] lg:hidden cursor-pointer"
      >
        {mobileMap ? <RowVertical size={16} color="currentColor" /> : <Map1 size={16} color="currentColor" />}
        {mobileMap ? "List view" : "Map view"}
      </button>
    </div>
  );
}

function Chip({ children, onClear }: { children: React.ReactNode; onClear: () => void }) {
  return (
    <span className="inline-flex h-8 items-center gap-1.5 rounded-full bg-mustard-50 pl-3 pr-1 text-[13px] font-medium text-ink-strong ring-1 ring-inset ring-mustard-200">
      {children}
      <button type="button" onClick={onClear} aria-label="Remove filter" className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-white cursor-pointer">
        <CloseCircle size={14} color="currentColor" />
      </button>
    </span>
  );
}
