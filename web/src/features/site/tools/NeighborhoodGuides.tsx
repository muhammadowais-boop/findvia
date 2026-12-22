"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowRight2, Bus, Calculator, CloseCircle, Profile2User, Routing, SearchNormal1, Shop, VolumeSlash } from "iconsax-react";
import { cn } from "@/lib/cn";
import { marketListings, type MarketListing } from "@/data/marketplace";
import { neighbourhoods, type Neighbourhood } from "@/data/neighbourhoods";
import { listingPhoto } from "../SiteSections";
import { ToolLabel, ToolShell } from "./ToolShell";

type Guide = { key: string; name: string; city: string; info: Neighbourhood; homes: MarketListing[] };

const SCORES = [
  { k: "walk", label: "Walkability", Icon: Routing },
  { k: "transit", label: "Transit", Icon: Bus },
  { k: "family", label: "Family", Icon: Profile2User },
  { k: "quiet", label: "Quiet streets", Icon: VolumeSlash },
  { k: "essentials", label: "Essentials", Icon: Shop },
] as const;

/** Every neighborhood with a written guide, with the published Findvia homes in it. */
function useGuides(): Guide[] {
  return useMemo(() => {
    const published = marketListings.filter((p) => p.status === "Published");
    return Object.entries(neighbourhoods)
      .map(([key, info]) => {
        const [name, city] = key.split(", ");
        return { key, name, city, info, homes: published.filter((p) => p.location === key) };
      })
      .filter((g) => g.homes.length > 0);
  }, []);
}

function GuideDialog({ g, onClose }: { g: Guide; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-char-950/50 p-3 sm:items-center" onClick={onClose}>
      <div role="dialog" aria-modal aria-label={`${g.name} guide`} onClick={(e) => e.stopPropagation()} className="animate-pop-in max-h-[92vh] w-full max-w-[620px] overflow-y-auto rounded-[24px] bg-white">
        <div className="relative h-52 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={listingPhoto(g.homes[0])} alt="" className="h-full w-full object-cover" />
          <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-char-950/75 to-transparent" />
          <div className="absolute bottom-4 left-5 text-white">
            <p className="text-[26px] font-medium tracking-[-0.03em]">{g.name}</p>
            <p className="text-[14px] text-white/80">{g.city}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-ink-strong cursor-pointer">
            <CloseCircle size={20} color="currentColor" />
          </button>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-[15px] leading-7 text-ink">{g.info.about}</p>
          <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-5">
            {SCORES.map(({ k, label, Icon }) => (
              <div key={k} className="rounded-[14px] p-3 ring-1 ring-inset ring-line">
                <Icon size={18} color="currentColor" className="text-ink-strong" />
                <p className="mt-2 text-[16px] font-semibold text-ink-strong tabular">
                  {g.info.scores[k].toFixed(1)}
                  <span className="text-[12px] font-normal text-ink-muted"> /10</span>
                </p>
                <p className="text-[12px] text-ink-muted">{label}</p>
              </div>
            ))}
          </div>
          <Link
            href={`/properties?q=${encodeURIComponent(g.name)}`}
            className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-char-700 text-[14px] font-medium text-white transition-colors hover:bg-char-950"
          >
            See {g.homes.length} {g.homes.length === 1 ? "home" : "homes"} in {g.name}
            <ArrowRight size={16} color="currentColor" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export function NeighborhoodGuides() {
  const guides = useGuides();
  const cities = useMemo(() => ["All cities", ...Array.from(new Set(guides.map((g) => g.city))).sort()], [guides]);
  const [city, setCity] = useState("All cities");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Guide | null>(null);

  const shown = guides.filter((g) => (city === "All cities" || g.city === city) && (!q.trim() || g.name.toLowerCase().includes(q.trim().toLowerCase())));

  return (
    <ToolShell
      slug="neighborhood-guides"
      title="Explore Neighborhoods"
      subtitle="See what everyday life looks like in the neighborhoods where Findvia agencies list homes."
      width="max-w-[1000px]"
      below={
        <>
          {/* Cross-promo banner */}
          <Link href="/tools/mortgage-calculator" className="group mx-auto flex max-w-[1000px] flex-col gap-3 rounded-[20px] bg-ivory p-4 ring-1 ring-inset ring-mustard-100 sm:flex-row sm:items-center sm:p-5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-white text-mustard-700 ring-1 ring-inset ring-mustard-100">
              <Calculator size={22} color="currentColor" />
            </span>
            <p className="flex-1 text-[16px] text-ink-strong">
              Estimate your <span className="font-semibold text-mustard-700">monthly payment</span> before you buy
            </p>
            <span className="inline-flex h-10 items-center gap-1.5 self-start rounded-full bg-white px-4 text-[14px] font-medium text-ink-strong ring-1 ring-inset ring-line transition-colors group-hover:bg-char-700 group-hover:text-white sm:self-auto">
              Mortgage calculator <ArrowRight size={15} color="currentColor" />
            </span>
          </Link>

          <div id="guides" className="mt-10 flex scroll-mt-24 items-end justify-between gap-3">
            <h2 className="text-[22px] font-medium tracking-[-0.02em] text-ink-strong">
              {city === "All cities" ? "All neighborhoods" : `Neighborhoods in ${city}`}
              <span className="ml-2 text-[15px] font-normal text-ink-muted">{shown.length}</span>
            </h2>
          </div>
          {shown.length === 0 ? (
            <p className="mt-6 rounded-[20px] bg-white p-8 text-center text-[15px] text-ink-muted ring-1 ring-inset ring-line-soft">No neighborhoods match “{q}”. Try another name or city.</p>
          ) : (
            <div className="mt-4 grid auto-rows-[200px] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {shown.map((g, i) => (
                <button
                  key={g.key}
                  type="button"
                  onClick={() => setOpen(g)}
                  className={cn("group relative overflow-hidden rounded-[22px] text-left cursor-pointer", i % 5 === 0 && "sm:row-span-2")}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={listingPhoto(g.homes[0])} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-[var(--ease-out-soft)] group-hover:scale-[1.06]" />
                  <span aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(25,27,35,0.55)_0%,rgba(25,27,35,0.05)_45%,rgba(25,27,35,0.6)_100%)]" />
                  <span className="absolute left-4 top-4 right-4 text-white">
                    <span className="block text-[22px] font-semibold leading-tight tracking-[-0.03em]">{g.name}</span>
                    <span className="mt-0.5 block text-[13px] text-white/80">{g.city}</span>
                  </span>
                  <span className="absolute bottom-4 left-4 inline-flex items-center gap-1 text-[15px] font-medium text-white">
                    Explore <ArrowRight2 size={14} color="currentColor" className="transition-transform group-hover:translate-x-0.5" />
                  </span>
                  <span className="absolute bottom-4 right-4 rounded-full bg-white/90 px-2.5 py-1 text-[12px] font-medium text-ink-strong">
                    {g.homes.length} {g.homes.length === 1 ? "home" : "homes"}
                  </span>
                </button>
              ))}
            </div>
          )}
          {open && <GuideDialog g={open} onClose={() => setOpen(null)} />}
        </>
      }
    >
      {/* Search card */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          document.getElementById("guides")?.scrollIntoView({ behavior: "smooth" });
        }}
        className="grid grid-cols-1 items-end gap-4 sm:grid-cols-[200px_minmax(0,1fr)_auto]"
      >
        <label className="block">
          <ToolLabel>City</ToolLabel>
          <select value={city} onChange={(e) => setCity(e.target.value)} className="mt-1.5 h-12 w-full cursor-pointer rounded-[12px] bg-mist-50 px-3.5 text-[15px] font-medium text-mustard-700 outline-none ring-1 ring-inset ring-line focus:ring-2 focus:ring-char-700">
            {cities.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <ToolLabel>Neighborhood</ToolLabel>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search neighborhoods"
            className="mt-1.5 h-12 w-full rounded-[12px] bg-mist-50 px-3.5 text-[15px] text-ink-strong outline-none ring-1 ring-inset ring-line placeholder:text-ink-subtle focus:ring-2 focus:ring-char-700"
          />
        </label>
        <button type="submit" className="inline-flex h-12 items-center justify-center gap-2 rounded-[12px] bg-char-700 px-6 text-[15px] font-medium text-white transition-colors hover:bg-char-950 cursor-pointer">
          <SearchNormal1 size={18} color="currentColor" />
          Search
        </button>
      </form>
    </ToolShell>
  );
}
