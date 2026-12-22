/**
 * Adapter over the shared Findvia dataset (web/src/data). Nothing here copies listings, agencies or
 * branches — it only derives mobile-friendly views of the same records the website and dashboard use.
 */
import { agencies, agencyByName, brokerFor, canContactAgency, listingPlaces, marketCities, marketListings, marketPhotos, STATE_NAMES, type Agency, type MarketListing } from "../../../web/src/data/marketplace";
import { stockPhotos } from "../../../web/src/data/dashboard";
import { branches } from "../../../web/src/data/catalog";
import { fallbackNeighbourhood, neighbourhoods } from "../../../web/src/data/neighbourhoods";
import { lifestyles } from "../../../web/src/data/lifestyles";
import { unsplashUrl } from "../../../web/src/data/photos";

export type { Agency, MarketListing };
export { agencies, agencyByName, brokerFor, canContactAgency, listingPlaces, lifestyles, STATE_NAMES };
export { agencyLogos, logoFit, logoTilePx, logoTileRadius, showMarkWordmark, AGENCY_LOGO_SIZES, type AgencyLogoAsset, type AgencyLogoSize } from "../../../web/src/data/agencyLogos";

export const unsplash = (id: string, w = 1200, h?: number) => unsplashUrl(id, { w, h, q: 80 });

/** Only published homes reach customers. */
export const listings: MarketListing[] = marketListings.filter((p) => p.status === "Published");

export const listingById = (id: string) => listings.find((p) => p.id === id);

/** The listing's own photo at the requested width. */
export function listingPhoto(p: MarketListing, w = 1000) {
  const id = marketPhotos[p.image];
  if (id) return unsplash(id, w);
  const url = stockPhotos[p.image] ?? "";
  return url.replace(/w=\d+/, `w=${w}`);
}

/** Price as a number of dollars (sale price or monthly rent). */
export function priceValue(p: MarketListing) {
  const m = p.price.replace(/[$,]/g, "");
  if (m.endsWith("M")) return parseFloat(m) * 1_000_000;
  if (m.endsWith("K")) return parseFloat(m) * 1_000;
  return parseFloat(m);
}

export const sqft = (p: MarketListing) => Number(p.area.replace(/[^\d]/g, ""));
export const isCommercial = (p: MarketListing) => p.type === "Office";
export const city = (p: MarketListing) => p.location.split(",").pop()!.trim();

/** Short price for map tags: $4.85M, $985K, $5.8K/mo */
export function shortPrice(p: MarketListing) {
  const v = priceValue(p);
  const s = v >= 1_000_000 ? `$${+(v / 1_000_000).toFixed(2)}M` : `$${Math.round(v / 1000)}K`;
  return p.deal === "rent" ? `${s}/mo` : s;
}

export const neighbourhoodFor = (p: MarketListing) => neighbourhoods[p.location] ?? fallbackNeighbourhood;
export const hasNeighbourhoodCopy = (p: MarketListing) => !!neighbourhoods[p.location];

/* ------------------------------------------------------------------ Cities (counts from the shared market data) */

const CITY_PHOTOS: Record<string, string> = {
  nyc: "1555109307-f7d9da25c244",
  la: "1613490493576-7fde63acd811",
  austin: "1760129745103-91c4022ed5fb",
  miami: "1758716768666-2692b302a5e7",
  chicago: "1449844908441-8829872d2607",
  sf: "1779955518990-48bafc8df0e4",
};
export const cities = ["nyc", "la", "austin", "miami", "chicago", "sf"].map((id) => {
  const c = marketCities.find((m) => m.id === id)!;
  return { ...c, photo: unsplash(CITY_PHOTOS[id], 700) };
});

/* ------------------------------------------------------------------ Agencies */

export const statesCovered = (a: Agency) => Object.keys(a.byState).length;
export const agencyById = (id: string) => agencies.find((a) => a.id === id);
export const listingsFor = (a: Agency) => listings.filter((p) => p.agency === a.name);

/** Branch records exist for Harbor & Elm (the dashboard agency); partners list their headquarters. */
export function branchesFor(a: Agency) {
  if (a.id === "harbor-elm")
    return branches.map((b) => ({ id: b.id, name: b.name, address: b.address.split(" · ")[0], phone: b.phone, email: b.email, hours: b.hours, hq: !!b.hq }));
  return [{ id: `${a.id}-office`, name: `${a.base.split(",")[0]} office`, address: a.base, phone: undefined, email: undefined, hours: "Mon–Fri · 9 AM–6 PM", hq: false }];
}

const AGENCY_COPY: Record<string, string> = {
  "harbor-elm": "A full-service brokerage founded in Beverly Hills, now with offices across California, Texas and Florida. Harbor & Elm lists luxury homes, family houses and city apartments, with local agents in every market it serves.",
};
/** Harbor & Elm has its own copy; partner brands show their brand fact plus a note that Findvia figures are sample data. */
export const agencyAbout = (a: Agency) =>
  AGENCY_COPY[a.id] ?? `${a.tagline} Listing counts, offices and Premium status shown on Findvia are illustrative data for this prototype.`;
export const agencyCover = (a: Agency) => (a.id === "harbor-elm" ? unsplash("1524758631624-e2822e304c36", 1200) : undefined);
export const agencyContact = (a: Agency) => {
  if (a.id === "harbor-elm") return { phone: branches[0].phone, email: "hello@harborandelm.com" };
  return undefined;
};
