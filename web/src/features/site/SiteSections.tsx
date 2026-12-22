"use client";
import { unsplashUrl } from "@/data/photos";

import { useEffect, useMemo, useRef, useState } from "react";
import { CloseCircle, ArrowLeft2, ArrowRight, ArrowRight2, ArrowUp, Crown1, Location, MagicStar, SearchNormal1, Setting4 } from "iconsax-react";
import { cn } from "@/lib/cn";
import { TabPill } from "@/components/ui/TabPill";
import { Logo } from "@/components/brand/Logo";
import { stockPhotos } from "@/data/dashboard";
import { agencies, marketListings, marketPhotos, marketTotals, type MarketListing } from "@/data/marketplace";
import { AgencyLogo } from "./AgencyLogos";
import { MarketCard } from "./MarketCard";
import Link from "next/link";
import { Reveal, useScrollProgress } from "./Reveal";
import { inLifestyle, type Lifestyle } from "@/data/lifestyles";

export const photo = (id: string, w = 1600) => unsplashUrl(id, { w, q: 80 });
export const listingPhoto = (p: MarketListing) => (marketPhotos[p.image] ? photo(marketPhotos[p.image], 900) : (stockPhotos[p.image] ?? "").replace("w=1200", "w=900"));

/** Full-width section padding shared by every block; inner content sits on a 12-column grid. */
export const WRAP = "px-5 sm:px-8 lg:px-12 2xl:px-20";

/* ------------------------------------------------------------------ Type scale (marketing) */

export function SectionHead({ title, sub, className }: { title: string; sub?: string; className?: string }) {
  return (
    <div className={className}>
      <h2 className="text-[30px] font-medium leading-[1.1] tracking-[-0.035em] text-ink-strong sm:text-[34px] lg:text-[40px]">{title}</h2>
      {sub && <p className="mt-3 max-w-[560px] text-[15px] leading-6 text-ink-muted sm:text-[16px] sm:leading-7">{sub}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ Featured properties (white) */


export function FeaturedProperties({
  deal,
  setDeal,
  onAsk,
  lifestyle,
  onClearLifestyle,
}: {
  deal: "Buy" | "Rent";
  setDeal: (d: "Buy" | "Rent") => void;
  onAsk: (q: string) => void;
  /** Lifestyle picked in the "Explore by lifestyle" section narrows the grid to its neighborhoods. */
  lifestyle?: Lifestyle | null;
  onClearLifestyle?: () => void;
}) {
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return marketListings
      .filter((p) => p.deal === (deal === "Buy" ? "sale" : "rent"))
      .filter((p) => !needle || `${p.name} ${p.location} ${p.type} ${p.agency}`.toLowerCase().includes(needle))
      .filter((p) => !lifestyle || inLifestyle(lifestyle, p.location))
      .sort((a, b) => b.inquiries - a.inquiries)
      .slice(0, 8);
  }, [deal, q, lifestyle]);

  return (
    <section id="listings" className={cn("relative isolate scroll-mt-20 overflow-hidden bg-white py-24 lg:py-32", WRAP)}>
      {/* Faint warm light behind the heading */}
      <div aria-hidden className="pointer-events-none absolute -left-48 -top-56 -z-10 h-[560px] w-[820px] bg-[radial-gradient(closest-side,rgba(232,213,166,0.32),rgba(232,213,166,0))]" />
      <Reveal className="grid grid-cols-12 items-end gap-6">
        <SectionHead
          className="col-span-12 lg:col-span-6"
          title="Featured homes"
          sub={`A selection of the ${marketTotals.homes} homes listed on Findvia by ${marketTotals.agencies} agencies.`}
        />
        <div className="col-span-12 flex flex-col gap-3 sm:flex-row sm:items-center lg:col-span-6 lg:justify-end">
          <TabPill value={deal} onChange={setDeal} items={[{ key: "Buy", label: "Buy" }, { key: "Rent", label: "Rent" }]} />
          <div className="flex flex-1 items-center gap-2 lg:max-w-[340px]">
            <label className="flex h-11 flex-1 items-center gap-2 rounded-full bg-white px-4 ring-1 ring-inset ring-line focus-within:ring-char-700">
              <SearchNormal1 size={16} color="currentColor" className="text-ink-muted" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="City, neighborhood or agency" aria-label="Filter featured homes" className="w-full bg-transparent text-[14px] outline-none placeholder:text-ink-subtle" />
            </label>
            <button type="button" aria-label="More filters" className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink-strong ring-1 ring-inset ring-line hover:bg-mist-50 cursor-pointer">
              <Setting4 size={17} color="currentColor" />
            </button>
          </div>
        </div>
      </Reveal>

      {lifestyle && (
        <div className="mt-8 flex items-center gap-2 text-[14px] text-ink-muted">
          Showing
          <span className="inline-flex h-8 items-center gap-1.5 rounded-full bg-mustard-50 pl-3 pr-1 font-medium text-ink-strong ring-1 ring-inset ring-mustard-200">
            {lifestyle.title}
            <button type="button" onClick={onClearLifestyle} aria-label={`Clear ${lifestyle.title}`} className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-white cursor-pointer">
              <CloseCircle size={15} color="currentColor" />
            </button>
          </span>
        </div>
      )}

      {list.length ? (
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {list.map((p, i) => (
            <Reveal key={p.id} delay={(i % 4) * 90} className="flex">
              <div className="w-full">
                <MarketCard p={p} />
              </div>
            </Reveal>
          ))}
        </div>
      ) : (
        <p className="mt-12 text-center text-[16px] text-ink-muted">No featured homes match “{q}”. Try another city or agency.</p>
      )}

      {/* Findvia AI card (same look as the mobile app): champagne-to-white gradient, prompts, charcoal CTA */}
      <div className="relative mt-12 overflow-hidden rounded-[28px] p-6 ring-1 ring-inset ring-[#EFE3C4] sm:p-8 lg:p-10" style={{ background: "linear-gradient(160deg,#F3E8CC 0%,#FBF7EE 55%,#FFFFFF 100%)" }}>
        <div className="grid grid-cols-12 items-center gap-8">
          <div className="col-span-12 lg:col-span-5">
            <span className="inline-flex h-8 items-center gap-1.5 rounded-full bg-white/75 px-3 text-[13px] font-medium text-mustard-700 ring-1 ring-inset ring-mustard-200">
              <MagicStar size={15} variant="Bold" color="currentColor" />
              Findvia AI
            </span>
            <h3 className="mt-4 text-[30px] font-medium leading-[1.1] tracking-[-0.03em] text-ink-strong sm:text-[36px]">
              Describe it.
              <br />
              We’ll find it.
            </h3>
            <p className="mt-3 max-w-[380px] text-[15px] leading-6 text-ink-muted">Tell Findvia AI the city, budget and lifestyle you want — it searches every listing for you.</p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => onAsk("")} className="inline-flex h-12 items-center gap-2 rounded-full bg-char-700 px-6 text-[15px] font-medium text-white transition-colors hover:bg-char-950 cursor-pointer">
                <MagicStar size={17} variant="Bold" color="currentColor" className="text-mustard-500" />
                Open AI Search
              </button>
              <Link
                href={`/properties?deal=${deal}`}
                className="group inline-flex h-12 items-center gap-2 rounded-full bg-white/70 px-5 text-[15px] font-medium text-ink-strong ring-1 ring-inset ring-line transition-colors hover:bg-white"
              >
                Browse all {deal === "Buy" ? "homes" : "rentals"}
                <ArrowRight size={16} color="currentColor" className="transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
          <div className="col-span-12 flex flex-col gap-2.5 lg:col-span-7">
            {AI_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => onAsk(q)}
                className="group flex min-h-[60px] items-center gap-3 rounded-[18px] bg-white/80 px-5 text-left text-[15px] text-ink-strong ring-1 ring-inset ring-line-soft transition-colors hover:bg-white hover:ring-line cursor-pointer"
              >
                <span className="flex-1">{q}</span>
                <ArrowRight size={18} color="currentColor" className="shrink-0 transition-transform group-hover:translate-x-0.5" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ Findvia AI prompts (same as the mobile app) */

const AI_PROMPTS = ["Find a home in Austin under $600,000.", "Show me apartments in New York.", "Find a coastal home with an ocean view."];

/* ------------------------------------------------------------------ Trusted agencies (white) */

export function FeaturedAgencies() {
  const rail = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const update = () => {
    const el = rail.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
  };
  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  // Move by one card (card width + 20px gap)
  const step = (dir: number) => {
    const el = rail.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (el && card) el.scrollBy({ left: dir * (card.offsetWidth + 20), behavior: "smooth" });
  };

  return (
    <section className={cn("relative isolate overflow-hidden bg-ivory py-24 lg:py-28", WRAP)}>
      {/* Background: brokerage office photo under a light warm-ivory overlay */}
      <img src={photo("1497366811353-6870744d04b2", 2000)} alt="" aria-hidden className="absolute inset-0 -z-10 h-full w-full object-cover" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(248,245,237,0.94)_0%,rgba(248,245,237,0.82)_50%,rgba(248,245,237,0.94)_100%)]" />

      <Reveal className="grid grid-cols-12 items-end gap-6">
        <div className="col-span-12 lg:col-span-8">
          <p className="text-[13px] font-medium uppercase tracking-[0.18em] text-mustard-700">Agency directory</p>
          <h2 className="mt-3 text-[30px] font-medium leading-[1.1] tracking-[-0.035em] text-ink-strong sm:text-[34px] lg:text-[40px]">Trusted agencies on Findvia</h2>
          <p className="mt-3 max-w-[560px] text-[15px] leading-6 text-[#55555C] sm:text-[16px] sm:leading-7">Licensed local agencies list their homes here. Browse an agency’s listings or contact them directly.</p>
        </div>
        <div className="col-span-12 flex items-center gap-2 lg:col-span-4 lg:justify-end">
          <a href="#top" className="mr-auto inline-flex h-11 items-center gap-2 rounded-full px-5 text-[15px] font-medium text-ink-strong ring-1 ring-inset ring-line bg-white/70 transition-colors hover:bg-white lg:mr-2">
            List your agency
          </a>
          {[-1, 1].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => step(d)}
              disabled={d < 0 ? edge.start : edge.end}
              aria-label={d < 0 ? "Previous agencies" : "Next agencies"}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink-strong ring-1 ring-inset ring-line transition-colors hover:bg-char-700 hover:text-white hover:ring-char-700 disabled:pointer-events-none disabled:opacity-35 cursor-pointer"
            >
              {d < 0 ? <ArrowLeft2 size={16} color="currentColor" /> : <ArrowRight2 size={16} color="currentColor" />}
            </button>
          ))}
        </div>
      </Reveal>

      <div ref={rail} onScroll={update} className="agency-rail -my-3 mt-7 flex snap-x snap-mandatory gap-5 overflow-x-auto py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {agencies.map((a) => {
          return (
            <Link
              key={a.id}
              href={`/properties?q=${encodeURIComponent(a.name)}`}
              className="group relative flex w-[calc(100%-24px)] shrink-0 snap-start items-center gap-4 rounded-[20px] bg-white p-4 ring-1 ring-inset ring-[#E0E0E3] transition-[transform,box-shadow] duration-300 ease-[var(--ease-out-soft)] hover:-translate-y-0.5 hover:ring-[#D2D2D6] sm:w-[calc((100%-20px)/2)] xl:w-[calc((100%-40px)/3)]"
            >
              <AgencyLogo id={a.id} name={a.name} size="lg" />
              <div className="min-w-0 flex-1">
                <h3 className={cn("truncate text-[18px] font-medium leading-6 tracking-[-0.02em] text-ink-strong", a.premium && "pr-7")}>{a.name}</h3>
                <p className="mt-1.5 text-[14px] text-ink-muted tabular">
                  <span className="font-medium text-ink-strong">{a.forSale}</span> for Sale
                  <span className="mx-2 text-line">|</span>
                  <span className="font-medium text-ink-strong">{a.forRent}</span> for Rent
                </p>
                <p className="mt-2 flex items-center gap-1.5 text-[14px] text-ink-muted">
                  <Location size={15} variant="Bold" color="currentColor" className="shrink-0 text-mustard-500" />
                  <span className="truncate">{a.base}</span>
                </p>
              </div>
              {a.premium && (
                <span title="Premium agency" aria-label="Premium agency" className="absolute right-4 top-4 flex h-6 w-6 items-center justify-center rounded-full bg-mustard-50 ring-1 ring-inset ring-mustard-200">
                  <Crown1 size={12} variant="Bold" color="currentColor" className="text-mustard-500" />
                </span>
              )}
            </Link>
          );
        })}
      </div>

      <div className="mt-10 flex justify-center">
        <Link href="/properties" className="inline-flex h-12 items-center gap-2 rounded-full bg-char-700 px-6 text-[15px] font-medium text-white transition-colors hover:bg-char-950">
          Browse all agencies
          <ArrowRight size={16} color="currentColor" />
        </Link>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ Final CTA (photo) */

export function FinalCta() {
  const [ref, p] = useScrollProgress<HTMLElement>();
  return (
    <section ref={ref} className="relative isolate overflow-hidden bg-char-950">
      <img
        src={photo("1568605114967-8130f3a36994", 2400)}
        alt=""
        className="absolute inset-0 -z-10 h-full w-full object-cover will-change-transform"
        style={{ transform: `translateY(${p * -36}px) scale(1.1)`, filter: "contrast(1.05) saturate(1.05)" }}
      />
      {/* Charcoal overlay warmed with a soft gold tone */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-char-950/90 via-char-950/60 to-char-950/15" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_12%_70%,rgba(218,162,31,0.18),rgba(218,162,31,0))]" />
      <div className={cn("grid grid-cols-12 py-28 lg:py-40", WRAP)}>
        <Reveal className="col-span-12 md:col-span-9 lg:col-span-7">
          <h2 className="text-[36px] font-medium leading-[1.05] tracking-[-0.04em] text-white sm:text-[48px] lg:text-[56px]">
            Get new homes in your inbox <span className="text-champagne">before the weekend rush.</span>
          </h2>
          <p className="mt-5 max-w-[520px] text-[16px] leading-7 text-white/80 sm:text-[18px] sm:leading-8">Save a search and Findvia sends you new listings that match — from every agency, as soon as they go live.</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <a href="#top" className="group inline-flex h-12 items-center gap-2 rounded-full bg-mustard-500 px-6 text-[15px] font-semibold text-char-950 transition-colors hover:bg-mustard-400">
              Create a home alert
              <ArrowRight size={16} color="currentColor" className="transition-transform group-hover:translate-x-0.5" />
            </a>
            <a href="#top" className="inline-flex h-12 items-center rounded-full px-6 text-[15px] font-medium text-white ring-1 ring-inset ring-white/50 transition-colors hover:bg-white/10">
              List with Findvia
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ Footer (charcoal) */

const FOOTER = [
  { title: "Buy", links: ["Homes for sale", "New listings", "Open houses", "Mortgage calculator"] },
  { title: "Rent", links: ["Apartments for rent", "Houses for rent", "Rent affordability"] },
  { title: "Tools", links: ["Construction costs", "Area converter", "Neighborhood guides", "All tools"] },
  { title: "Findvia", links: ["About", "For agencies", "Careers", "Contact"] },
];

/** Footer links that have a real page; everything else scrolls to the top. */
const FOOTER_HREF: Record<string, string> = {
  "Homes for sale": "/properties?deal=Buy",
  "Apartments for rent": "/properties?deal=Rent",
  "Houses for rent": "/properties?deal=Rent",
  "Mortgage calculator": "/tools/mortgage-calculator",
  "Construction costs": "/tools/construction-cost",
  "Area converter": "/tools/area-converter",
  "Neighborhood guides": "/tools/neighborhood-guides",
  "All tools": "/tools",
  "For agencies": process.env.NEXT_PUBLIC_DASHBOARD_URL || "/",
};

export function SiteFooter() {
  return (
    <footer className={cn("bg-gradient-to-b from-char-700 to-graphite pb-8 pt-20 text-white", WRAP)}>
      <div className="grid grid-cols-12 gap-y-10">
        <div className="col-span-12 lg:col-span-4">
          <Logo height={30} tone="light" />
          <p className="mt-4 max-w-[320px] text-[14px] leading-6 text-white/60">Homes for sale and rent from local agencies across the United States.</p>
          <span aria-hidden className="mt-6 block h-px w-12 bg-mustard-500" />
        </div>
        <div className="col-span-12 grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
          {FOOTER.map((c) => (
            <div key={c.title}>
              <p className="text-[14px] font-medium text-champagne">{c.title}</p>
              <ul className="mt-4 space-y-2.5">
                {c.links.map((l) => (
                  <li key={l}>
                    <a href={FOOTER_HREF[l] ?? "#top"} className="text-[14px] text-white/60 transition-colors hover:text-champagne">
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-14 flex flex-col justify-between gap-3 border-t border-white/10 pt-6 text-[13px] text-white/50 md:flex-row">
        <p>© 2026 Findvia · Equal Housing Opportunity</p>
        <p className="flex gap-5">
          {["Privacy", "Terms", "Fair housing", "Accessibility"].map((l) => (
            <a key={l} href="#top" className="hover:text-white">
              {l}
            </a>
          ))}
        </p>
      </div>
    </footer>
  );
}
