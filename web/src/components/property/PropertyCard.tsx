"use client";

import { ArrowRight, Buildings2, Location, Star1 } from "iconsax-react";
import { cn } from "@/lib/cn";
import { PropertyImage } from "@/components/ui/PropertyImage";
import type { Property } from "@/data/dashboard";
import { branchById, propertyById } from "@/data/catalog";

/**
 * The dashboard's property card — the same design as the customer card (site `MarketCard`, mobile `PropertyCard`):
 * the photo fills the card and a white panel inset at its base shows name + price, location, spec chips and,
 * in the footer, the owning branch with a charcoal arrow. Dashboard extras sit on the photo: badge / status chips
 * top-left and management actions top-right.
 */
export function PropertyCard({
  p,
  badge,
  statusChip,
  actions,
  onOpen,
  className,
}: {
  p: Property;
  /** Mustard highlight chip on the photo, e.g. "Top" or "Featured". */
  badge?: string;
  /** Status chip shown on the photo for non-live listings (Draft, Sold…). */
  statusChip?: React.ReactNode;
  /** Controls in the photo corner (e.g. a kebab menu). */
  actions?: React.ReactNode;
  onOpen?: () => void;
  className?: string;
}) {
  // Dashboard properties carry no branch, so resolve it from the shared catalog.
  const branch = branchById(("branchId" in p && typeof p.branchId === "string" ? p.branchId : propertyById(p.id)?.branchId) ?? "");
  const office = p.type === "Office";
  const chips = [!office && p.beds ? `${p.beds} beds` : "", !office && p.baths ? `${p.baths} baths` : "", p.area].filter(Boolean);

  return (
    <article
      onClick={onOpen}
      className={cn(
        "group relative aspect-[4/5] overflow-hidden rounded-[24px] bg-mist-100 transition-[transform,box-shadow] duration-500 ease-[var(--ease-out-soft)] hover:-translate-y-1 hover:shadow-[0_22px_44px_-28px_rgba(25,27,35,0.45)]",
        onOpen && "cursor-pointer",
        className,
      )}
    >
      {/* Photo fills the whole card */}
      <div className="absolute inset-0">
        <PropertyImage
          src={p.image}
          label={p.imageLabel}
          alt={p.name}
          className="h-full w-full"
          imgClassName="transition-transform duration-[1200ms] ease-[var(--ease-out-soft)] group-hover:scale-[1.05]"
        />
      </div>

      <div className="absolute left-3 top-3 flex gap-1.5">
        {badge && (
          <span className="inline-flex h-7 items-center gap-1 rounded-full bg-white/95 px-2.5 text-[12px] font-medium text-ink-strong">
            <Star1 size={12} variant="Bold" color="currentColor" className="text-mustard-500" />
            {badge}
          </span>
        )}
        {statusChip}
      </div>
      {actions && (
        <div className="absolute right-3 top-3" onClick={(e) => e.stopPropagation()}>
          {actions}
        </div>
      )}

      {/* Information panel, inset at the base of the photo */}
      <div className="absolute inset-x-2 bottom-2 rounded-[18px] bg-white p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="min-w-0 truncate text-[17px] font-medium leading-6 tracking-[-0.02em] text-ink-strong">{p.name}</h3>
          <p className="shrink-0 text-[17px] font-medium leading-6 tracking-[-0.02em] text-ink-strong tabular">
            <span className="text-ink-subtle">$</span>
            {p.price.replace("$", "")}
            {p.priceSuffix && <span className="text-[13px] font-normal text-ink-subtle">{p.priceSuffix}</span>}
          </p>
        </div>
        <p className="mt-1 flex items-center gap-1 truncate text-[13px] text-ink-muted">
          <Location size={14} color="currentColor" className="shrink-0" />
          <span className="truncate">{p.location}</span>
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {chips.map((c) => (
            <span key={c} className="rounded-full bg-mist-50 px-2.5 py-1 text-[12px] font-medium text-ink ring-1 ring-inset ring-line">
              {c}
            </span>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between gap-3 border-t border-line-soft pt-3">
          <span className="flex min-w-0 items-center gap-2 text-[13px] text-ink-muted">
            <Buildings2 size={15} color="currentColor" className="shrink-0" />
            <span className="truncate">{branch ? `${branch.name} branch` : "Unassigned"}</span>
          </span>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-char-700 text-white transition-colors group-hover:bg-mustard-500 group-hover:text-char-950">
            <ArrowRight size={16} color="currentColor" />
          </span>
        </div>
      </div>
    </article>
  );
}
