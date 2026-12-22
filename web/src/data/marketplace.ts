import { unsplashUrl } from "./photos";
/**
 * Customer-facing marketplace data for the public landing page (/home).
 * Findvia lists homes from several agencies. Harbor & Elm Realty (the agency in the dashboard)
 * is one of them — its live listings (112) and listing records come straight from the dashboard data.
 *
 * Live homes by state = Harbor & Elm's live listings by region + partner agencies' listings:
 *   CA 46 · TX 29 · FL 18 · NY 8 + 64 · AZ 5 + 37 · IL 3 + 41 · GA 3 + 33  →  287 homes, 5 agencies, 7 states.
 * (Harbor & Elm's "Others" = 11 = AZ 5 + IL 3 + GA 3.)
 */
import type { StateId } from "./dashboard";
import { allProperties, type PropertyRecord } from "./catalog";

export type Agency = {
  id: string;
  name: string;
  initials: string;
  base: string;
  states: string[];
  offices: number;
  listings: number;
  /** Paid placement on Findvia (shown as a "Premium" badge). */
  premium?: boolean;
  /** One-line positioning shown on agency cards. */
  tagline: string;
  /** Public website (display only). */
  domain: string;
  /** States and how many of this agency's live homes are in each. */
  byState: Partial<Record<StateId, number>>;
  /** Active listings split by deal (sums to `listings`). */
  forSale: number;
  forRent: number;
  /* Logos are not stored here: see `agencyLogos.ts` (central registry keyed by agency id). */
  /** Very light brand tint for the card corner near the logo. */
  tint?: string;
};

/*
 * Partner agencies are real brands (names and logos belong to their owners). Their descriptions are
 * brand facts; office cities, listing counts, branches, states and Premium status are illustrative
 * prototype data. Harbor & Elm Realty is the fictional agency the dashboard is built for.
 */

export const agencies: Agency[] = [
  {
    id: "harbor-elm",
    forSale: 62,
    forRent: 50,
    tagline: "Luxury and family homes across California, Texas and Florida.",
    domain: "harborandelm.com",
    tint: "#F4EDDA",
    name: "Harbor & Elm Realty",
    initials: "HE",
    base: "Beverly Hills, CA",
    states: ["California", "Texas", "Florida"],
    offices: 4,
    listings: 112,
    premium: true,
    byState: { california: 46, texas: 29, florida: 18, "new-york": 8, arizona: 5, illinois: 3, georgia: 3 },
  },
  {
    id: "sothebys",
    forSale: 41,
    forRent: 23,
    tagline: "Luxury real estate brand founded in 1976, linked to the Sotheby's auction house.",
    domain: "sothebysrealty.com",
    name: "Sotheby's International Realty",
    initials: "SR",
    tint: "#E9EDF4",
    base: "New York, NY",
    states: ["New York"],
    offices: 2,
    listings: 64,
    premium: true,
    byState: { "new-york": 64 },
  },
  {
    id: "coldwell-banker",
    forSale: 29,
    forRent: 12,
    tagline: "Residential real estate brand founded in San Francisco in 1906.",
    domain: "coldwellbanker.com",
    name: "Coldwell Banker",
    initials: "CB",
    tint: "#EAEFF6",
    base: "Chicago, IL",
    states: ["Illinois"],
    offices: 2,
    listings: 41,
    byState: { illinois: 41 },
  },
  {
    id: "keller-williams",
    forSale: 30,
    forRent: 7,
    tagline: "Real estate franchise founded in Austin, Texas in 1983.",
    domain: "kw.com",
    name: "Keller Williams Realty",
    initials: "KW",
    tint: "#F6ECEC",
    base: "Scottsdale, AZ",
    states: ["Arizona"],
    offices: 1,
    listings: 37,
    byState: { arizona: 37 },
  },
  {
    id: "remax",
    forSale: 26,
    forRent: 7,
    tagline: "Global real estate franchise network founded in Denver in 1973.",
    domain: "remax.com",
    name: "RE/MAX",
    initials: "RM",
    tint: "#F7ECEC",
    base: "Atlanta, GA",
    states: ["Georgia"],
    offices: 1,
    listings: 33,
    byState: { georgia: 33 },
  },
];

export const STATE_NAMES: Record<StateId, string> = {
  california: "California",
  texas: "Texas",
  florida: "Florida",
  "new-york": "New York",
  arizona: "Arizona",
  illinois: "Illinois",
  georgia: "Georgia",
};

/** Live homes per state across all agencies. */
export const homesByState = (Object.keys(STATE_NAMES) as StateId[])
  .map((id) => ({ id, name: STATE_NAMES[id], homes: agencies.reduce((a, ag) => a + (ag.byState[id] ?? 0), 0) }))
  .sort((a, b) => b.homes - a.homes);

export const marketTotals = {
  homes: agencies.reduce((a, ag) => a + ag.listings, 0),
  agencies: agencies.length,
  states: homesByState.filter((s) => s.homes > 0).length,
};

/** A listing as shown on the public site, with the agency that lists it. */
export type MarketListing = PropertyRecord & { agency: string };

const partnerListings: MarketListing[] = [
  {
    id: "m1", name: "Wicker Park Greystone", location: "Wicker Park, Chicago", type: "Townhouse", deal: "sale", price: "$1.35M",
    beds: 4, baths: 3, area: "3,100 sqft", views: 0, inquiries: 18, status: "Published", image: "m1.jpg", imageLabel: "M1",
    branchId: "", agent: "Daniel Price", ref: "LL-0214", listed: "Nov 18, 2026", saves: 0,
    description: "A restored 1890s greystone on a tree-lined block, with original woodwork, a chef's kitchen and a private garden — a short walk from the Damen Blue Line and Milwaukee Avenue.",
    amenities: ["Private garden", "Fireplace", "Home office", "Original details", "2-car garage"], gallery: [], updated: "Dec 6, 2026",
    agency: "Coldwell Banker",
  },
  {
    id: "m2", name: "Inman Park Victorian", location: "Inman Park, Atlanta", type: "Villa", deal: "sale", price: "$1.18M",
    beds: 4, baths: 4, area: "3,480 sqft", views: 0, inquiries: 15, status: "Published", image: "m2.jpg", imageLabel: "M2",
    branchId: "", agent: "Monique Hall", ref: "PR-0107", listed: "Nov 25, 2026", saves: 0,
    description: "A wraparound-porch Victorian a block from the BeltLine Eastside Trail, with tall ceilings, a renovated kitchen and a deep, landscaped backyard.",
    amenities: ["Front porch", "Backyard", "Guest suite", "Fireplace", "Parking"], gallery: [], updated: "Dec 8, 2026",
    agency: "RE/MAX",
  },
  {
    id: "m3", name: "Riverside Classic Six", location: "Upper West Side, New York", type: "Apartment", deal: "rent", price: "$8,900", priceSuffix: "/mo",
    beds: 3, baths: 2, area: "1,750 sqft", views: 0, inquiries: 16, status: "Published", image: "m3.jpg", imageLabel: "M3",
    branchId: "", agent: "Alicia Moreno", ref: "WC-0388", listed: "Dec 1, 2026", saves: 0,
    description: "A classic six with Hudson River views, herringbone floors and a windowed kitchen in a full-service prewar building on Riverside Drive.",
    amenities: ["River view", "Doorman", "Elevator", "Laundry room", "Gym"], gallery: [], updated: "Dec 9, 2026",
    agency: "Sotheby's International Realty",
  },
  {
    id: "m4", name: "The Hudson", location: "West Chelsea, New York", type: "Apartment", deal: "sale", price: "$890,000",
    beds: 2, baths: 2, area: "1,420 sqft", views: 0, inquiries: 11, status: "Published", image: "m4.jpg", imageLabel: "M4",
    branchId: "", agent: "Alicia Moreno", ref: "WC-0412", listed: "Dec 3, 2026", saves: 0,
    description: "A light-filled two-bedroom in a new West Chelsea condominium beside the High Line, with floor-to-ceiling windows, an open kitchen and a shared roof terrace.",
    amenities: ["City view", "Doorman", "Roof deck", "Gym", "Elevator"], gallery: [], updated: "Dec 9, 2026",
    agency: "Sotheby's International Realty",
  },
  {
    id: "m5", name: "Westlake Estate", location: "McCormick Ranch, Scottsdale", type: "Villa", deal: "sale", price: "$975,000",
    beds: 4, baths: 3, area: "2,650 sqft", views: 0, inquiries: 12, status: "Published", image: "m5.jpg", imageLabel: "M5",
    branchId: "", agent: "Ryan Ellis", ref: "DR-0193", listed: "Nov 29, 2026", saves: 0,
    description: "A single-level desert contemporary with McDowell Mountain views, a resort-style pool and wide sliding doors that open the living room to the patio.",
    amenities: ["Private pool", "Mountain view", "Smart home", "Backyard", "3-car garage"], gallery: [], updated: "Dec 7, 2026",
    agency: "Keller Williams Realty",
  },
];

/** Live listings across the marketplace (Harbor & Elm's published records + partner agencies). */
export const marketListings: MarketListing[] = [
  ...allProperties.filter((p) => p.status === "Published").map((p) => ({ ...p, agency: "Harbor & Elm Realty" })),
  ...partnerListings,
];

/** Partner listing photos (Unsplash ids). */
export const marketPhotos: Record<string, string> = {
  "m1.jpg": "1449844908441-8829872d2607",
  "m2.jpg": "1570129477492-45c003edd2be",
  "m3.jpg": "1600607687939-ce8a6c25118c",
  "m4.jpg": "1460317442991-0ec209397118",
  "m5.jpg": "1600047509807-ba8f99d2cdde",
};

/**
 * Major markets shown as pins on the landing-page map. Each state's homes are split across its cities,
 * so the pins add up to homesByState (CA 27 + 19 = 46; one city per other state) — 287 in total.
 */
export const marketCities: { id: string; name: string; state: StateId; homes: number; lon: number; lat: number }[] = [
  { id: "nyc", name: "New York", state: "new-york", homes: 72, lon: -74.0, lat: 40.71 },
  { id: "chicago", name: "Chicago", state: "illinois", homes: 44, lon: -87.63, lat: 41.88 },
  { id: "scottsdale", name: "Scottsdale", state: "arizona", homes: 42, lon: -111.93, lat: 33.49 },
  { id: "atlanta", name: "Atlanta", state: "georgia", homes: 36, lon: -84.39, lat: 33.75 },
  { id: "austin", name: "Austin", state: "texas", homes: 29, lon: -97.74, lat: 30.27 },
  { id: "la", name: "Los Angeles", state: "california", homes: 27, lon: -118.24, lat: 34.05 },
  { id: "sf", name: "San Francisco", state: "california", homes: 19, lon: -122.42, lat: 37.77 },
  { id: "miami", name: "Miami", state: "florida", homes: 18, lon: -80.19, lat: 25.76 },
];

/* ------------------------------------------------------------------ Customer marketplace helpers */

/** Street address and coordinates for every live marketplace listing. */
export const listingPlaces: Record<string, { address: string; lat: number; lng: number }> = {
  p1: { address: "1180 Stone Canyon Rd, Los Angeles, CA 90077", lat: 34.088, lng: -118.446 },
  p2: { address: "4314 Marina City Dr, Marina del Rey, CA 90292", lat: 33.98, lng: -118.4536 },
  p3: { address: "4021 24th St, San Francisco, CA 94114", lat: 37.7516, lng: -122.4321 },
  p4: { address: "2550 Broadway, San Francisco, CA 94115", lat: 37.794, lng: -122.439 },
  p5: { address: "101 Montgomery St, Suite 18, San Francisco, CA 94104", lat: 37.7899, lng: -122.4022 },
  p6: { address: "2905 Main St, Santa Monica, CA 90405", lat: 34.0006, lng: -118.4818 },
  p7: { address: "814 Amoroso Pl, Venice, CA 90291", lat: 33.9938, lng: -118.4632 },
  p8: { address: "70 Rainey St, Austin, TX 78701", lat: 30.2589, lng: -97.7387 },
  p9: { address: "1406 Westlake Dr, Austin, TX 78746", lat: 30.2962, lng: -97.8104 },
  p10: { address: "1300 Brickell Bay Dr, Miami, FL 33131", lat: 25.7604, lng: -80.19 },
  p15: { address: "355 Bryant St, San Francisco, CA 94107", lat: 37.7826, lng: -122.3925 },
  p17: { address: "3350 Mary St, Miami, FL 33133", lat: 25.729, lng: -80.239 },
  p18: { address: "425 1st St, San Francisco, CA 94105", lat: 37.7856, lng: -122.392 },
  m1: { address: "1532 N Hoyne Ave, Chicago, IL 60622", lat: 41.9093, lng: -87.6797 },
  m2: { address: "885 Edgewood Ave NE, Atlanta, GA 30307", lat: 33.756, lng: -84.353 },
  m3: { address: "300 Riverside Dr, New York, NY 10025", lat: 40.801, lng: -73.97 },
  m4: { address: "520 W 28th St, New York, NY 10001", lat: 40.7505, lng: -74.003 },
  m5: { address: "8320 E Via de Ventura, Scottsdale, AZ 85258", lat: 33.554, lng: -111.899 },
};

export const listingById = (id: string) => marketListings.find((p) => p.id === id);
export const agencyByName = (name: string) => agencies.find((a) => a.name === name);

/** Direct contact from the marketplace is part of the Premium plan. */
export const canContactAgency = (agencyName: string) => !!agencyByName(agencyName)?.premium;

const portrait = (id: string) => unsplashUrl(id, { w: 160, h: 160, q: 70 });
/** Listing broker shown to customers (Harbor & Elm agents come from its branch managers). */
const brokers: Record<string, { name: string; photo: string }> = {
  "Nadia Rahman": { name: "Nadia Rahman", photo: portrait("1573496359142-b8d87734a5a2") },
  "James Whitford": { name: "James Whitford", photo: portrait("1560250097-0b93528c311a") },
  "Omar Siddiqui": { name: "Omar Siddiqui", photo: portrait("1507003211169-0a1dd7228f2d") },
  "Leena Haddad": { name: "Leena Haddad", photo: portrait("1438761681033-6461ffad8d80") },
  "Alicia Moreno": { name: "Alicia Moreno", photo: portrait("1580489944761-15a19d654956") },
  "Daniel Price": { name: "Daniel Price", photo: portrait("1500648767791-00dcc994a43e") },
  "Monique Hall": { name: "Monique Hall", photo: portrait("1531123897727-8f129e1688ce") },
  "Ryan Ellis": { name: "Ryan Ellis", photo: portrait("1472099645785-5658abf4ff4e") },
};
export const brokerFor = (p: MarketListing) => (p.agent ? brokers[p.agent] : undefined);
