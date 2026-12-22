import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { defaultFilters, type Deal, type Filters } from "../data/search";

export type Customer = { name: string; email: string; phone: string; photo?: string };

/** Customer-visible inquiry — same core fields as the dashboard's InquiryRecord, without CRM notes. */
export type MyInquiry = {
  id: string;
  propertyId: string;
  agency: string;
  intent: "Buy" | "Rent";
  message: string;
  name: string;
  email: string;
  phone: string;
  sentAt: string; // ISO
  status: "Sent" | "Viewed by agency" | "Agency replied";
};

type State = {
  onboarded: boolean;
  user: Customer | null;
  pendingVerify: Customer | null;
  favorites: string[];
  inquiries: MyInquiry[];
  filters: Filters;
  notifications: { newListings: boolean; priceDrops: boolean; inquiryUpdates: boolean };
  finishOnboarding: () => void;
  signIn: (u: Customer) => void;
  signOut: () => void;
  setPendingVerify: (c: Customer | null) => void;
  toggleFavorite: (id: string) => void;
  sendInquiry: (i: Omit<MyInquiry, "id" | "sentAt" | "status">) => MyInquiry;
  setFilters: (f: Partial<Filters>) => void;
  resetFilters: (deal?: Deal) => void;
  setNotification: (k: keyof State["notifications"], v: boolean) => void;
};

/** Earlier inquiries so "My inquiries" shows how statuses read once an agency responds. */
const seedInquiries: MyInquiry[] = [
  {
    id: "seed-1",
    propertyId: "p9",
    agency: "Harbor & Elm Realty",
    intent: "Buy",
    message: "Could we see the house on a weekday evening?",
    name: "Jordan Lee",
    email: "jordan.lee@example.com",
    phone: "(512) 555-0147",
    sentAt: "2026-12-02T16:20:00.000Z",
    status: "Agency replied",
  },
  {
    id: "seed-2",
    propertyId: "p8",
    agency: "Harbor & Elm Realty",
    intent: "Rent",
    message: "Is the apartment available from February 1?",
    name: "Jordan Lee",
    email: "jordan.lee@example.com",
    phone: "(512) 555-0147",
    sentAt: "2026-12-08T10:05:00.000Z",
    status: "Viewed by agency",
  },
];

export const useApp = create<State>()(
  persist(
    (set, get) => ({
      onboarded: false,
      user: null,
      pendingVerify: null,
      favorites: [],
      inquiries: seedInquiries,
      filters: defaultFilters("Buy"),
      notifications: { newListings: true, priceDrops: true, inquiryUpdates: true },
      finishOnboarding: () => set({ onboarded: true }),
      // Example inquiry history follows whoever signs in on this device (prototype data)
      signIn: (u) => set((s) => ({ user: u, inquiries: s.inquiries.map((i) => (i.id.startsWith("seed") ? { ...i, name: u.name, email: u.email } : i)) })),
      signOut: () => set({ user: null }),
      setPendingVerify: (c) => set({ pendingVerify: c }),
      toggleFavorite: (id) => set((s) => ({ favorites: s.favorites.includes(id) ? s.favorites.filter((f) => f !== id) : [id, ...s.favorites] })),
      sendInquiry: (i) => {
        const rec: MyInquiry = { ...i, id: `m${Date.now()}`, sentAt: new Date().toISOString(), status: "Sent" };
        set({ inquiries: [rec, ...get().inquiries] });
        return rec;
      },
      setFilters: (f) => set((s) => ({ filters: { ...s.filters, ...f } })),
      resetFilters: (deal) => set((s) => ({ filters: { ...defaultFilters(deal ?? s.filters.deal), q: s.filters.q } })),
      setNotification: (k, v) => set((s) => ({ notifications: { ...s.notifications, [k]: v } })),
    }),
    {
      name: "findvia-mobile",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ onboarded: s.onboarded, user: s.user, favorites: s.favorites, inquiries: s.inquiries, notifications: s.notifications }),
    },
  ),
);
