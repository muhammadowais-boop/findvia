"use client";

import { cn } from "@/lib/cn";
import { PropertyImage } from "@/components/ui/PropertyImage";
import { StatusChip } from "@/components/ui/StatusChip";
import { PropertyCard } from "@/components/property/PropertyCard";
import { ActionMenu } from "@/components/ui/ModuleKit";
import { branchById, type PropertyRecord } from "@/data/catalog";
import type { ListingStatus } from "@/data/dashboard";
import { statusActions } from "./shared";

/* Dot colour for non-live listings shown on the photo. */
const STATUS_DOT: Record<ListingStatus, string> = { Published: "bg-success", Draft: "bg-white/60", Unpublished: "bg-char-300", Sold: "bg-mustard-500", Rented: "bg-mustard-500" };

type Handlers = { onOpen: (p: PropertyRecord) => void; onEdit: (p: PropertyRecord) => void; onStatus: (p: PropertyRecord, s: ListingStatus) => void };

/** Grid view — the same property card as the dashboard, plus status and management actions. */
export function PropertyGrid({ items, ...h }: { items: PropertyRecord[] } & Handlers) {
  return (
    <div className="grid grid-cols-1 gap-[var(--spacing-gap)] md:grid-cols-2 xl:grid-cols-3">
      {items.map((p) => (
        <PropertyCard
          key={p.id}
          p={p}
          onOpen={() => h.onOpen(p)}
          badge={p.featured ? "Featured" : undefined}
          statusChip={
            p.status !== "Published" ? (
              <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-char-700 px-3 text-xs font-medium text-white">
                <span className={cn("h-1.5 w-1.5 rounded-full", STATUS_DOT[p.status])} />
                {p.status}
              </span>
            ) : undefined
          }
          actions={<ActionMenu light items={statusActions(p, { onView: () => h.onOpen(p), onEdit: () => h.onEdit(p), onStatus: (s) => h.onStatus(p, s) })} />}
          className={cn(p.status !== "Published" && "[&_img]:saturate-[0.6]")}
        />
      ))}
    </div>
  );
}

const th = "pb-3 text-left text-[13px] font-normal text-ink-muted whitespace-nowrap";
const td = "py-3 align-middle transition-colors duration-200 group-hover:bg-panel";

/** Table view — dense comparison across listings, same row language as the dashboard table. */
export function PropertyTable({ items, ...h }: { items: PropertyRecord[] } & Handlers) {
  return (
    <div className="overflow-x-auto rounded-[24px] card-edge p-6 max-sm:p-4">
      <table className="w-full min-w-[900px] table-fixed border-separate border-spacing-0">
        <colgroup>
          <col />
          <col className="w-[132px]" />
          <col className="w-[132px]" />
          <col className="w-[140px]" />
          <col className="w-[120px]" />
          <col className="w-[84px]" />
          <col className="w-[84px]" />
          <col className="w-[56px]" />
        </colgroup>
        <thead>
          <tr>
            <th className={cn(th, "pl-3")}>Property</th>
            <th className={th}>Type</th>
            <th className={th}>Price</th>
            <th className={th}>Branch</th>
            <th className={th}>Status</th>
            <th className={cn(th, "text-right")}>Views</th>
            <th className={cn(th, "text-right")}>Inquiries</th>
            <th className={th} />
          </tr>
        </thead>
        <tbody>
          {items.map((p) => (
            <tr key={p.id} className="group cursor-pointer" onClick={() => h.onOpen(p)}>
              <td className={cn(td, "rounded-l-[16px] pl-3")}>
                <div className="flex min-w-0 items-center gap-3">
                  <PropertyImage src={p.image} label={p.imageLabel} alt={p.name} className="h-12 w-16 shrink-0 rounded-[12px]" />
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-medium text-ink-strong">{p.name}</p>
                    <p className="mt-0.5 truncate text-[12.5px] text-ink-muted">
                      {p.location} · {p.ref}
                    </p>
                  </div>
                </div>
              </td>
              <td className={td}>
                <p className="text-[13px] text-ink-strong">{p.type}</p>
                <p className="mt-0.5 text-xs text-ink-muted">{p.deal === "sale" ? "For sale" : "For rent"}</p>
              </td>
              <td className={cn(td, "text-[13px] font-medium text-ink-strong tabular")}>
                {p.price}
                {p.priceSuffix && <span className="font-normal text-ink-subtle">{p.priceSuffix}</span>}
              </td>
              <td className={cn(td, "text-[13px] text-ink")}>{branchById(p.branchId)?.name}</td>
              <td className={td}>
                <StatusChip status={p.status} />
              </td>
              <td className={cn(td, "text-right text-[13px] text-ink tabular")}>{p.views.toLocaleString()}</td>
              <td className={cn(td, "text-right text-[13px] text-ink tabular")}>{p.inquiries}</td>
              <td className={cn(td, "rounded-r-[16px] pr-2")}>
                <div className="flex justify-end">
                  <ActionMenu items={statusActions(p, { onView: () => h.onOpen(p), onEdit: () => h.onEdit(p), onStatus: (s) => h.onStatus(p, s) })} />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
