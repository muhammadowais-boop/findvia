import { listingPlaces, marketListings, type MarketListing } from "@/data/marketplace";
import { priceValue } from "@/features/properties/shared";

export type Deal = "Buy" | "Rent";
export type Sort = "Recommended" | "Newest listings" | "Price: Low to high" | "Price: High to low";
export const SORTS: readonly Sort[] = ["Recommended", "Newest listings", "Price: Low to high", "Price: High to low"];

export const TYPES = ["Any type", "House", "Apartment", "Townhouse", "Penthouse", "Office"] as const;
export const PRICES: Record<Deal, readonly string[]> = {
  Buy: ["Any price", "Under $1M", "$1M – $3M", "$3M – $6M", "$6M+"],
  Rent: ["Any rent", "Under $3,500/mo", "$3,500 – $6,000/mo", "$6,000 – $10,000/mo", "$10,000+/mo"],
};
const PRICE_RANGES: Record<Deal, [number, number][]> = {
  Buy: [[0, Infinity], [0, 1e6], [1e6, 3e6], [3e6, 6e6], [6e6, Infinity]],
  Rent: [[0, Infinity], [0, 3500], [3500, 6000], [6000, 10000], [10000, Infinity]],
};
export const BEDS = ["Any beds", "1+ beds", "2+ beds", "3+ beds", "4+ beds"] as const;
export const BATHS = ["Any baths", "1+ baths", "2+ baths", "3+ baths", "4+ baths"] as const;
/** Extra filters (amenity keywords). */
export const EXTRAS: { label: string; match: RegExp }[] = [
  { label: "Pool", match: /pool|hot tub/i },
  { label: "Outdoor space", match: /garden|backyard|terrace|balcony|deck|porch|patio/i },
  { label: "Views", match: /view/i },
  { label: "Parking / garage", match: /parking|garage/i },
  { label: "Doorman / concierge", match: /doorman|concierge|valet/i },
  { label: "Furnished", match: /furnished/i },
];

export type Filters = {
  deal: Deal;
  q: string;
  type: (typeof TYPES)[number];
  price: string;
  beds: (typeof BEDS)[number];
  baths: (typeof BATHS)[number];
  extras: string[];
  ai: string;
  /** Map area [west, south, east, north] from "Search this area". */
  bounds: [number, number, number, number] | null;
};

export const DEFAULT_FILTERS: Filters = { deal: "Buy", q: "", type: "Any type", price: "Any price", beds: "Any beds", baths: "Any baths", extras: [], ai: "", bounds: null };

const minFrom = (label: string) => Number(label.match(/(\d)\+/)?.[1] ?? 0);
const TYPE_MATCH: Record<string, MarketListing["type"][]> = {
  House: ["Villa", "Townhouse"],
  Apartment: ["Apartment", "Penthouse"],
  Townhouse: ["Townhouse"],
  Penthouse: ["Penthouse"],
  Office: ["Office"],
};

/** Loose natural-language reading of an AI search: beds, budget, place words and amenity keywords. */
function aiMatch(p: MarketListing, text: string) {
  const t = text.toLowerCase();
  const beds = t.match(/(\d)\s*\+?\s*(?:bed|br|bedroom)/);
  if (beds && (p.beds ?? 0) < Number(beds[1])) return false;
  const budget = t.match(/(?:under|below|less than|max|up to)\s*\$?\s*([\d.,]+)\s*(k|m|million)?/);
  if (budget) {
    const n = parseFloat(budget[1].replace(/,/g, "")) * (budget[2]?.startsWith("m") ? 1e6 : budget[2] === "k" ? 1e3 : 1);
    if (priceValue(p) > n) return false;
  }
  const hay = `${p.name} ${p.location} ${listingPlaces[p.id]?.address ?? ""} ${p.type} ${p.amenities.join(" ")}`.toLowerCase();
  const places = ["los angeles", "la", "san francisco", "sf", "santa monica", "venice", "austin", "miami", "chicago", "atlanta", "new york", "nyc", "scottsdale", "brickell", "noe valley", "pacific heights", "soma"];
  const alias: Record<string, string> = { la: "los angeles", sf: "san francisco", nyc: "new york" };
  const named = places.filter((w) => new RegExp(`\\b${w}\\b`).test(t));
  if (named.length && !named.some((w) => hay.includes(alias[w] ?? w) || (w === "la" && /santa monica|venice|marina del rey|bel air|playa/.test(hay)))) return false;
  for (const k of ["pool", "garden", "parking", "view", "garage", "furnished", "doorman"]) if (t.includes(k) && !hay.includes(k)) return false;
  if (/\b(condo|apartment|flat)\b/.test(t) && !["Apartment", "Penthouse"].includes(p.type)) return false;
  if (/\b(house|home with a yard|villa)\b/.test(t) && !["Villa", "Townhouse"].includes(p.type)) return false;
  return true;
}

export function applyFilters(f: Filters, mode: "classic" | "ai") {
  return marketListings.filter((p) => {
    if (p.status !== "Published") return false;
    if (p.deal !== (f.deal === "Buy" ? "sale" : "rent")) return false;
    if (f.bounds) {
      const pl = listingPlaces[p.id];
      if (!pl) return false;
      const [w, s, e, n] = f.bounds;
      if (pl.lng < w || pl.lng > e || pl.lat < s || pl.lat > n) return false;
    }
    if (mode === "ai") return f.ai.trim() ? aiMatch(p, f.ai) : true;
    if (f.q.trim()) {
      const hay = `${p.name} ${p.location} ${listingPlaces[p.id]?.address ?? ""} ${p.agency}`.toLowerCase();
      if (!f.q.toLowerCase().split(/[,\s]+/).filter(Boolean).every((w) => hay.includes(w))) return false;
    }
    if (f.type !== "Any type" && !TYPE_MATCH[f.type]?.includes(p.type)) return false;
    const ri = PRICES[f.deal].indexOf(f.price);
    if (ri > 0) {
      const [lo, hi] = PRICE_RANGES[f.deal][ri];
      const v = priceValue(p);
      if (v < lo || v >= hi) return false;
    }
    if ((p.beds ?? 0) < minFrom(f.beds)) return false;
    if ((p.baths ?? 0) < minFrom(f.baths)) return false;
    for (const x of f.extras) {
      const rule = EXTRAS.find((e) => e.label === x);
      if (rule && !p.amenities.some((a) => rule.match.test(a))) return false;
    }
    return true;
  });
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const listedTime = (s: string) => {
  const m = s.match(/^(\w{3}) (\d{1,2}), (\d{4})$/);
  return m ? new Date(Number(m[3]), MONTHS.indexOf(m[1]), Number(m[2])).getTime() : 0;
};

export function sortListings(list: MarketListing[], sort: Sort) {
  const out = [...list];
  if (sort === "Recommended") out.sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || b.inquiries - a.inquiries);
  if (sort === "Newest listings") out.sort((a, b) => listedTime(b.listed) - listedTime(a.listed));
  if (sort === "Price: Low to high") out.sort((a, b) => priceValue(a) - priceValue(b));
  if (sort === "Price: High to low") out.sort((a, b) => priceValue(b) - priceValue(a));
  return out;
}

/** Compact marker label: $4.85M · $985K · $5.8K/mo */
export function shortPrice(p: MarketListing) {
  const v = priceValue(p);
  const s = v >= 1e6 ? `$${+(v / 1e6).toFixed(2)}M` : v >= 1e3 ? `$${+(v / 1e3).toFixed(v >= 1e5 ? 0 : 1)}K` : `$${v}`;
  return p.priceSuffix ? `${s}/mo` : s;
}

/** Similar homes: same deal, then city, type and a comparable price, best matches first. */
export function similarTo(p: MarketListing, count = 3) {
  const city = p.location.split(",").pop()?.trim();
  const v = priceValue(p);
  return marketListings
    .filter((x) => x.id !== p.id && x.status === "Published" && x.deal === p.deal)
    .map((x) => {
      const ratio = priceValue(x) / v;
      const score = (x.location.endsWith(city ?? "~") ? 3 : 0) + (x.type === p.type ? 2 : 0) + (ratio > 0.6 && ratio < 1.6 ? 2 : 0);
      return { x, score, gap: Math.abs(Math.log(ratio)) };
    })
    .sort((a, b) => b.score - a.score || a.gap - b.gap)
    .slice(0, count)
    .map((r) => r.x);
}
