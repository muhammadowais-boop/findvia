"use client";

import { useCallback, useEffect, useState } from "react";
import type { InquiryRecord } from "@/data/catalog";

/**
 * Customer-side prototype state shared across the public pages (and read by the agency dashboard):
 * favorites, the last-used contact details and submitted inquiries. Persisted in localStorage.
 */
const FAV_KEY = "findvia:favorites";
const PROFILE_KEY = "findvia:customer";
export const INQUIRY_KEY = "findvia:inquiries";
const EVT = "findvia:store";

const read = <T,>(key: string, fallback: T): T => {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};
const write = (key: string, value: unknown) => {
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent(EVT, { detail: key }));
};

/** Saved homes, synchronised between every card, map preview and details page. */
export function useFavorites() {
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => {
    const sync = () => setIds(read<string[]>(FAV_KEY, []));
    sync();
    window.addEventListener(EVT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  const toggle = useCallback((id: string) => {
    const now = read<string[]>(FAV_KEY, []);
    write(FAV_KEY, now.includes(id) ? now.filter((x) => x !== id) : [...now, id]);
  }, []);
  return { isSaved: (id: string) => ids.includes(id), toggle, count: ids.length };
}

export type CustomerProfile = { name: string; email: string; phone: string };
export const readProfile = () => read<CustomerProfile | null>(PROFILE_KEY, null);

/** Submits a marketplace inquiry: remembers the contact details and queues it for the agency dashboard. */
export function submitInquiry(input: { propertyId: string; intent: "Buy" | "Rent"; message: string } & CustomerProfile) {
  write(PROFILE_KEY, { name: input.name, email: input.email, phone: input.phone });
  const initials = input.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
  const record: InquiryRecord = {
    id: `w${Date.now()}`,
    customer: input.name,
    initials: initials || "FV",
    propertyId: input.propertyId,
    intent: input.intent,
    channel: "App",
    time: "Just now",
    stage: "New",
    message: input.message,
    email: input.email,
    phone: input.phone,
    budget: "—",
    received: "Just now",
    notes: [],
  };
  write(INQUIRY_KEY, [record, ...read<InquiryRecord[]>(INQUIRY_KEY, [])]);
  return record;
}

/** Inquiries sent from the marketplace (newest first). */
export const readInquiries = () => read<InquiryRecord[]>(INQUIRY_KEY, []);
