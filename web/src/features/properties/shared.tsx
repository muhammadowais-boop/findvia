"use client";

import { ArchiveBook, Edit2, Eye, EyeSlash, TickCircle } from "iconsax-react";
import type { PropertyRecord } from "@/data/catalog";
import type { ListingStatus } from "@/data/dashboard";

export const propertyTypes = ["Villa", "Apartment", "Townhouse", "Penthouse", "Office"] as const;

/** "$4.85M" / "$985,000" / "$5,800" → number, for sorting by price. */
export function priceValue(p: PropertyRecord) {
  const m = p.price.replace(/[$,\s]/g, "").match(/^([\d.]+)([MK]?)$/i);
  if (!m) return 0;
  const unit = m[2].toUpperCase();
  return parseFloat(m[1]) * (unit === "M" ? 1_000_000 : unit === "K" ? 1_000 : 1);
}

/** US formatting: $2.4M from a million up, otherwise $850,000 / $3,500. */
export function formatPrice(n: number) {
  if (n >= 1_000_000) return `$${+(n / 1_000_000).toFixed(2)}M`;
  return `$${n.toLocaleString("en-US")}`;
}

export const specLine = (p: PropertyRecord) =>
  [p.beds && `${p.beds} bd`, p.baths && `${p.baths} ba`, p.area].filter(Boolean).join(" · ");

/** Status actions available for a listing, in the order shown in menus. */
export function statusActions(
  p: PropertyRecord,
  handlers: { onView?: () => void; onEdit: () => void; onStatus: (s: ListingStatus) => void },
) {
  const items: { label: string; icon: React.ReactNode; onClick: () => void; danger?: boolean }[] = [];
  if (handlers.onView) items.push({ label: "View details", icon: <ArchiveBook size={15} color="currentColor" />, onClick: handlers.onView });
  items.push({ label: "Edit listing", icon: <Edit2 size={15} color="currentColor" />, onClick: handlers.onEdit });
  if (p.status === "Published") {
    items.push({ label: "Unpublish", icon: <EyeSlash size={15} color="currentColor" />, onClick: () => handlers.onStatus("Unpublished") });
    items.push({
      label: p.deal === "sale" ? "Mark as sold" : "Mark as rented",
      icon: <TickCircle size={15} color="currentColor" />,
      onClick: () => handlers.onStatus(p.deal === "sale" ? "Sold" : "Rented"),
    });
  } else {
    items.push({ label: p.status === "Draft" ? "Publish" : "Republish", icon: <Eye size={15} color="currentColor" />, onClick: () => handlers.onStatus("Published") });
  }
  if (p.status !== "Draft") items.push({ label: "Move to drafts", icon: <ArchiveBook size={15} color="currentColor" />, onClick: () => handlers.onStatus("Draft"), danger: true });
  return items;
}

export const statusToast: Record<ListingStatus, string> = {
  Published: "Listing published to the app",
  Unpublished: "Listing hidden from the app",
  Draft: "Listing moved to drafts",
  Sold: "Marked as sold",
  Rented: "Marked as rented",
};
