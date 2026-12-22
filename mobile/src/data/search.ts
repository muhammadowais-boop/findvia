import { city, isCommercial, lifestyles, listings, priceValue, sqft, type MarketListing } from "./index";

export type Deal = "Buy" | "Rent";
export type SortKey = "recommended" | "newest" | "priceAsc" | "priceDesc";

export type Filters = {
  deal: Deal;
  q: string;
  types: string[];
  minPrice: number;
  maxPrice: number;
  beds: number; // minimum, 0 = any
  baths: number;
  minArea: number;
  amenities: string[];
  sort: SortKey;
  /** Lifestyle id from "Explore by lifestyle" (matches its neighborhood list). */
  lifestyle?: string;
  bounds?: { n: number; s: number; e: number; w: number };
};

export const PRICE_RANGE: Record<Deal, { min: number; max: number; step: number }> = {
  Buy: { min: 0, max: 10_000_000, step: 50_000 },
  Rent: { min: 0, max: 20_000, step: 250 },
};

export const defaultFilters = (deal: Deal = "Buy"): Filters => ({
  deal,
  q: "",
  types: [],
  minPrice: PRICE_RANGE[deal].min,
  maxPrice: PRICE_RANGE[deal].max,
  beds: 0,
  baths: 0,
  minArea: 0,
  amenities: [],
  sort: "recommended",
  lifestyle: undefined,
});

export const TYPES = ["Villa", "Apartment", "Townhouse", "Penthouse", "Office"];
export const AMENITIES: { key: string; label: string; re: RegExp }[] = [
  { key: "pool", label: "Pool", re: /pool|hot tub/i },
  { key: "outdoor", label: "Outdoor space", re: /garden|backyard|terrace|balcony|deck|porch|patio/i },
  { key: "view", label: "Views", re: /view/i },
  { key: "parking", label: "Parking", re: /parking|garage/i },
  { key: "doorman", label: "Doorman", re: /doorman|concierge/i },
  { key: "gym", label: "Gym", re: /gym/i },
  { key: "furnished", label: "Furnished", re: /furnished/i },
  { key: "smart", label: "Smart home", re: /smart/i },
];

const dealOf = (d: Deal) => (d === "Buy" ? "sale" : "rent");

export function matches(p: MarketListing, f: Filters) {
  if (p.deal !== dealOf(f.deal)) return false;
  if (f.q.trim()) {
    const hay = `${p.name} ${p.location} ${p.agency}`.toLowerCase();
    if (!f.q.toLowerCase().split(/[,\s]+/).filter(Boolean).every((w) => hay.includes(w))) return false;
  }
  if (f.types.length && !f.types.includes(p.type)) return false;
  if (f.lifestyle) {
    const l = lifestyles.find((x) => x.id === f.lifestyle);
    if (l && !l.places.some((pl) => p.location.includes(pl))) return false;
  }
  const v = priceValue(p);
  const r = PRICE_RANGE[f.deal];
  if (f.minPrice > r.min && v < f.minPrice) return false;
  if (f.maxPrice < r.max && v > f.maxPrice) return false;
  if (f.beds && (isCommercial(p) || (p.beds ?? 0) < f.beds)) return false;
  if (f.baths && (isCommercial(p) || (p.baths ?? 0) < f.baths)) return false;
  if (f.minArea && sqft(p) < f.minArea) return false;
  for (const key of f.amenities) {
    const a = AMENITIES.find((x) => x.key === key);
    if (a && !p.amenities.some((m) => a.re.test(m))) return false;
  }
  return true;
}

const listedTime = (p: MarketListing) => new Date(p.listed).getTime() || 0;

export function sortListings(list: MarketListing[], s: SortKey) {
  const out = [...list];
  if (s === "newest") out.sort((a, b) => listedTime(b) - listedTime(a));
  if (s === "priceAsc") out.sort((a, b) => priceValue(a) - priceValue(b));
  if (s === "priceDesc") out.sort((a, b) => priceValue(b) - priceValue(a));
  if (s === "recommended") out.sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
  return out;
}

export function search(f: Filters, withBounds = true, places?: Record<string, { lat: number; lng: number }>) {
  let out = listings.filter((p) => matches(p, f));
  if (withBounds && f.bounds && places) {
    const b = f.bounds;
    out = out.filter((p) => {
      const pl = places[p.id];
      return pl && pl.lat <= b.n && pl.lat >= b.s && pl.lng <= b.e && pl.lng >= b.w;
    });
  }
  return sortListings(out, f.sort);
}

/** Number of active filters beyond deal (for the filter button badge). */
export function activeCount(f: Filters) {
  const r = PRICE_RANGE[f.deal];
  return (
    f.types.length + (f.minPrice > r.min || f.maxPrice < r.max ? 1 : 0) + (f.beds ? 1 : 0) + (f.baths ? 1 : 0) + (f.minArea ? 1 : 0) + f.amenities.length
  );
}

export function similarTo(p: MarketListing, n = 3) {
  const v = priceValue(p);
  return listings
    .filter((x) => x.id !== p.id && x.deal === p.deal)
    .map((x) => ({ x, score: (city(x) === city(p) ? 3 : 0) + (x.type === p.type ? 2 : 0) + (Math.abs(Math.log(priceValue(x) / v)) < 0.5 ? 1 : 0) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, n)
    .map((s) => s.x);
}

export const fmtMoney = (v: number) => (v >= 1_000_000 ? `$${+(v / 1_000_000).toFixed(2)}M` : v >= 1000 ? `$${Math.round(v / 1000)}K` : `$${v}`);
