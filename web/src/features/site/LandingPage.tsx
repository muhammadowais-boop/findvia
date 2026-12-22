"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CloseCircle, MagicStar } from "iconsax-react";
import { cn } from "@/lib/cn";
import { marketTotals } from "@/data/marketplace";
import { SearchCard, type SearchDeal, type SearchMode } from "./SearchCard";
import { FeaturedAgencies, FeaturedProperties, FinalCta, SiteFooter, WRAP } from "./SiteSections";
import { MarketMap } from "./MarketMap";
import { HeroCollage } from "./HeroCollage";
import { SiteHeader } from "./SiteHeader";
import { LifestyleSection } from "./LifestyleSection";
import type { Lifestyle } from "@/data/lifestyles";

export function LandingPage() {
  const [deal, setDeal] = useState<SearchDeal>("Buy");
  const [mode, setMode] = useState<SearchMode>("classic");
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [lifestyle, setLifestyle] = useState<Lifestyle | null>(null);
  const listDeal = deal === "Rent" ? "Rent" : "Buy";

  const heroRef = useRef<HTMLElement>(null);

  const router = useRouter();
  const search = (summary: string, params: URLSearchParams) => {
    setResult(summary);
    router.push(`/properties?${params.toString()}`);
  };
  const ask = (q: string) => {
    setMode("ai");
    setQuery(q);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div id="top" className="min-h-screen bg-white text-ink-strong">
      <SiteHeader overlay deal={deal} onDeal={setDeal} />

      {/* Hero — full-screen, edge-to-edge animated backdrop; centred headline + search stay still on top */}
      <section ref={heroRef} className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-char-950 lg:h-[100svh] lg:min-h-[720px]">
        <HeroCollage className="absolute inset-0 -z-20" />
        {/* One even charcoal veil (~30%) keeps type legible without re-grading the photography */}
        <div className="absolute inset-0 -z-10 bg-[#191B23]/28" />
        {/* Soft cinematic vignette and a whisper of warm light; content contrast without flattening the photo */}
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(120%_95%_at_50%_42%,rgba(11,12,16,0)_55%,rgba(11,12,16,0.38)_100%)]" />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(55%_45%_at_50%_55%,rgba(11,12,16,0.18),rgba(11,12,16,0))]" />

        <div className={cn("flex flex-1 flex-col justify-center pb-10 pt-[104px] sm:pb-14", WRAP)}>
          <div className="mx-auto w-full max-w-[1180px] text-center">
            <h1 className="animate-hero-rise text-balance text-[32px] font-medium leading-[1.1] tracking-[-0.03em] [text-shadow:0_2px_28px_rgba(11,12,16,0.28)] sm:text-[52px] lg:text-[64px]">
              <span className="block text-white">Find your next home.</span>
              <span className="block text-[#E8D5A6]">Discover your next chapter.</span>
            </h1>
            <p className="animate-hero-rise mx-auto mt-5 max-w-[560px] text-balance text-[16px] font-normal leading-7 text-[#E5E5E5] sm:text-[18px] sm:leading-8" style={{ animationDelay: "120ms" }}>
              Explore exceptional properties and find a place that feels like yours.
            </p>

            <div className="animate-hero-rise mt-10 text-left" style={{ animationDelay: "240ms" }}>
              <SearchCard
                deal={deal}
                setDeal={setDeal}
                mode={mode}
                setMode={setMode}
                query={query}
                setQuery={setQuery}
                onSearch={search}
                className="rounded-[28px] bg-white/[0.94] p-4 shadow-[0_12px_32px_-20px_rgba(11,12,16,0.35)] sm:p-5"
                aside={
                  <p className="text-[14px] text-ink-muted tabular">
                    <span className="font-medium text-ink-strong">{marketTotals.homes}</span> homes · {marketTotals.agencies} agencies · {marketTotals.states} states
                  </p>
                }
              />
            </div>
          </div>
        </div>
      </section>

      {result && (
        <div className={cn("bg-white pt-10", WRAP)}>
          <div className="animate-pop-in mx-auto flex w-fit max-w-full items-center gap-2 rounded-full bg-char-700 py-2 pl-4 pr-2 text-[14px] text-white">
            {mode === "ai" && <MagicStar size={15} variant="Bold" color="currentColor" className="shrink-0 text-mustard-400" />}
            <span className="truncate">
              {deal} · {result}
            </span>
            <button type="button" aria-label="Clear search" onClick={() => setResult(null)} className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/15 hover:bg-white/25 cursor-pointer">
              <CloseCircle size={15} color="currentColor" />
            </button>
          </div>
        </div>
      )}

      <FeaturedProperties deal={listDeal} setDeal={(d) => setDeal(d)} onAsk={ask} lifestyle={lifestyle} onClearLifestyle={() => setLifestyle(null)} />
      <LifestyleSection
        onSelect={(l) => {
          setLifestyle(l);
          document.getElementById("listings")?.scrollIntoView({ behavior: "smooth" });
        }}
      />
      <div id="agencies" className="scroll-mt-20">
        <FeaturedAgencies />
      </div>
      <div id="map" className="scroll-mt-20">
        <MarketMap />
      </div>
      <FinalCta />
      <SiteFooter />
    </div>
  );
}
