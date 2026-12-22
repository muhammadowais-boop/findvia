"use client";

import { ArrowRight, Buildings2, Chart, Eye, Location, MessageText1, Star1 } from "iconsax-react";
import { cn } from "@/lib/cn";
import { PropertyImage } from "@/components/ui/PropertyImage";
import type { Property } from "@/data/dashboard";
import { branchById, propertyById } from "@/data/catalog";
import { cardEngagement } from "@/data/analytics";

/**
 * The dashboard's property card — the same design as the customer card (site `MarketCard`, mobile `PropertyCard`):
 * the photo fills the card and a white panel inset at its base shows name + price, location, spec chips and,
 * in the footer, the owning branch with a charcoal arrow. Dashboard extras sit on the photo: badge / status chips
 * top-left and management actions top-right, and engagement pills (impressions · views · inquiries) floating on the photo above the panel.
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
  const stats = cardEngagement(p);
  const compact = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "")}K` : String(n));
  // Floating pills on the photo (same style as the app's map tags): white for reach, mustard for inquiries.
  const metrics = [
    { label: "impressions", value: stats.impressions, Icon: Chart, accent: false },
    { label: "views", value: stats.views, Icon: Eye, accent: false },
    { label: "inquiries", value: stats.inquiries, Icon: MessageText1, accent: true },
  ];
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

      {/* Engagement pills on the photo + information panel, stacked at the base of the photo */}
      <div className="absolute inset-x-2 bottom-2 flex flex-col gap-2">
      {/* Two staggered rows on every card: reach (impressions · views) on top, the mustard inquiries pill below */}
      <ul aria-label="Engagement this month" className="flex flex-wrap gap-1.5 px-1">
        {metrics.map(({ label, value, Icon, accent }) => [
          accent ? <li key={`${label}-break`} aria-hidden className="h-0 basis-full" /> : null,
          <li
            key={label}
            title={`${value.toLocaleString("en-US")} ${label} this month`}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-medium shadow-[0_6px_16px_-8px_rgba(25,27,35,0.45)]",
              accent ? "bg-mustard-500 text-char-950" : "bg-white text-ink-strong",
            )}
          >
            <Icon size={14} color="currentColor" className="shrink-0" />
            <span className="tabular">{compact(value)}</span>
            <span className={accent ? "text-char-950/75" : "text-ink-muted"}>{label}</span>
          </li>,
        ])}
      </ul>
      <div className="rounded-[18px] bg-white p-4">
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
      </div>
    </article>
  );
}
