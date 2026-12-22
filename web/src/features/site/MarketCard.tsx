"use client";

import Link from "next/link";
import { ArrowRight, Buildings2, Heart, Location, Star1 } from "iconsax-react";
import { cn } from "@/lib/cn";
import { useFavorites } from "@/lib/customerStore";
import type { MarketListing } from "@/data/marketplace";
import { listingPhoto } from "./SiteSections";

/** Spec chips: beds and baths only where they apply (never for offices), then area. */
export const specChips = (p: MarketListing) =>
  [p.type !== "Office" && p.beds ? `${p.beds} beds` : "", p.type !== "Office" && p.baths ? `${p.baths} baths` : "", p.area].filter(Boolean) as string[];

function Price({ p, className }: { p: MarketListing; className?: string }) {
  return (
    <p className={cn("shrink-0 font-medium tracking-[-0.02em] text-ink-strong tabular", className)}>
      <span className="text-ink-subtle">$</span>
      {p.price.replace("$", "")}
      {p.priceSuffix && <span className="text-[13px] font-normal text-ink-subtle">{p.priceSuffix}</span>}
    </p>
  );
}

/** The card's information block (shared by grid and list): name + price, location, spec chips, agency + arrow. */
function Details({ p }: { p: MarketListing }) {
  return (
    <>
      <div className="flex items-start justify-between gap-3">
        <h3 className="min-w-0 truncate text-[17px] font-medium leading-6 tracking-[-0.02em] text-ink-strong">{p.name}</h3>
        <Price p={p} className="text-[17px] leading-6" />
      </div>
      <p className="mt-1 flex items-center gap-1 truncate text-[13px] text-ink-muted">
        <Location size={14} color="currentColor" className="shrink-0" />
        <span className="truncate">{p.location}</span>
      </p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {specChips(p).map((c) => (
          <span key={c} className="rounded-full bg-mist-50 px-2.5 py-1 text-[12px] font-medium text-ink ring-1 ring-inset ring-line">
            {c}
          </span>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between gap-3 border-t border-line-soft pt-3">
        <span className="flex min-w-0 items-center gap-2 text-[13px] text-ink-muted">
          <Buildings2 size={15} color="currentColor" className="shrink-0" />
          <span className="truncate">{p.agency}</span>
        </span>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-char-700 text-white transition-colors group-hover:bg-mustard-500 group-hover:text-char-950">
          <ArrowRight size={16} color="currentColor" />
        </span>
      </div>
    </>
  );
}

function SaveButton({ p }: { p: MarketListing }) {
  const { isSaved, toggle } = useFavorites();
  const saved = isSaved(p.id);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(p.id);
      }}
      aria-label={saved ? `Remove ${p.name} from saved homes` : `Save ${p.name}`}
      aria-pressed={saved}
      className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-ink-strong backdrop-blur transition-colors hover:bg-white cursor-pointer"
    >
      <Heart size={17} color="currentColor" variant={saved ? "Bold" : "Linear"} className={saved ? "text-mustard-500" : ""} />
    </button>
  );
}

/**
 * The one customer property card used across the site: the photo fills the card and a white panel inset at its base
 * shows name + price, location, spec chips and the listing agency.
 * `view="list"` lays the same content out horizontally. `active` mirrors the selected / hovered map marker.
 */
export function MarketCard({
  p,
  view = "grid",
  active,
  onHover,
}: {
  p: MarketListing;
  view?: "grid" | "list";
  active?: boolean;
  onHover?: (id: string | null) => void;
}) {
  const featured = !!p.featured;
  const imgCls = "h-full w-full object-cover transition-transform duration-[1200ms] ease-[var(--ease-out-soft)] group-hover:scale-[1.05]";

  if (view === "list") {
    return (
      <Link
        href={`/properties/${p.id}`}
        onMouseEnter={() => onHover?.(p.id)}
        onMouseLeave={() => onHover?.(null)}
        data-listing={p.id}
        className={cn(
          "group flex gap-4 rounded-[24px] bg-white p-2 ring-1 transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-26px_rgba(25,27,35,0.35)]",
          active ? "ring-2 ring-mustard-500" : "ring-line-soft",
        )}
      >
        <div className="relative aspect-[4/3] w-[38%] shrink-0 overflow-hidden rounded-[18px] bg-mist-100">
          <img src={listingPhoto(p)} alt={p.name} loading="lazy" className={imgCls} />
          {featured && <FeaturedChip />}
          <div className="absolute right-3 top-3">
            <SaveButton p={p} />
          </div>
        </div>
        <div className="relative flex min-w-0 flex-1 flex-col justify-center py-2 pr-2">
          <Details p={p} />
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={`/properties/${p.id}`}
      onMouseEnter={() => onHover?.(p.id)}
      onMouseLeave={() => onHover?.(null)}
      data-listing={p.id}
      className={cn(
        "group relative block aspect-[4/5] overflow-hidden rounded-[24px] bg-mist-100 ring-2 transition-[transform,box-shadow] duration-500 ease-[var(--ease-out-soft)] hover:-translate-y-1 hover:shadow-[0_22px_44px_-28px_rgba(25,27,35,0.45)]",
        active ? "-translate-y-1 ring-mustard-500" : "ring-transparent",
      )}
    >
      {/* Photo fills the whole card; every card shares the same frame */}
      <img src={listingPhoto(p)} alt={p.name} loading="lazy" className={cn("absolute inset-0", imgCls)} />
      {featured && <FeaturedChip />}
      <div className="absolute right-3 top-3">
        <SaveButton p={p} />
      </div>

      {/* Information panel, inset at the base of the photo */}
      <div className="absolute inset-x-2 bottom-2 rounded-[18px] bg-white p-4">
        <Details p={p} />
      </div>
    </Link>
  );
}


function FeaturedChip() {
  return (
    <span className="absolute left-3 top-3 inline-flex h-7 items-center gap-1 rounded-full bg-white/95 px-2.5 text-[12px] font-medium text-ink-strong">
      <Star1 size={12} variant="Bold" color="currentColor" className="text-mustard-500" />
      Featured
    </span>
  );
}
