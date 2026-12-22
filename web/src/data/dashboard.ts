import { unsplashUrl } from "./photos";
// Mock data for the agency dashboard. Kept separate from UI components.

export type DealType = "sale" | "rent";
export type ListingStatus = "Draft" | "Published" | "Unpublished" | "Sold" | "Rented";
export type InquiryStage = "New" | "Contacted" | "Interested" | "Closed";

export const agency = {
  name: "Harbor & Elm Realty",
  initials: "HE",
  branches: 4,
  plan: "Pro",
};

export const currentUser = {
  firstName: "Faisal",
  fullName: "Faisal Khan",
  role: "Owner · Admin",
  initials: "FK",
  /** Dummy portrait (Unsplash). */
  photo: unsplashUrl("1506794778202-cad84cf45f1d", { w: 96, h: 96, q: 70 }),
};

export type Property = {
  id: string;
  name: string;
  location: string;
  type: "Villa" | "Apartment" | "Townhouse" | "Penthouse" | "Office";
  deal: DealType;
  price: string;
  priceSuffix?: string;
  beds?: number;
  baths?: number;
  area: string;
  views: number;
  inquiries: number;
  status: ListingStatus;
  featured?: boolean;
  /** Drop a photo at /public/images/<image> to replace the placeholder. */
  image: string;
  imageLabel: string;
};

export const properties: Property[] = [
  { id: "p1", name: "Palm Crest Villa", location: "Bel Air, Los Angeles", type: "Villa", deal: "sale", price: "$4.85M", beds: 5, baths: 6, area: "6,120 sqft", views: 4812, inquiries: 64, status: "Published", featured: true, image: "p1.jpg", imageLabel: "P1" },
  { id: "p2", name: "Linden Residences", location: "Marina del Rey, Los Angeles", type: "Apartment", deal: "rent", price: "$5,800", priceSuffix: "/mo", beds: 2, baths: 2, area: "1,280 sqft", views: 2980, inquiries: 58, status: "Published", image: "p2.jpg", imageLabel: "P2" },
  { id: "p3", name: "Saffron Court", location: "Noe Valley, San Francisco", type: "Townhouse", deal: "sale", price: "$3.15M", beds: 4, baths: 4, area: "3,450 sqft", views: 3105, inquiries: 41, status: "Published", image: "p3.jpg", imageLabel: "P3" },
  { id: "p4", name: "Aurelia Penthouse", location: "Pacific Heights, San Francisco", type: "Penthouse", deal: "sale", price: "$8.9M", beds: 4, baths: 5, area: "5,900 sqft", views: 5320, inquiries: 38, status: "Published", featured: true, image: "p4.jpg", imageLabel: "P4" },
  { id: "p5", name: "Marlowe Suites", location: "Financial District, San Francisco", type: "Office", deal: "rent", price: "$18,500", priceSuffix: "/mo", area: "2,400 sqft", views: 1640, inquiries: 27, status: "Published", image: "p5.jpg", imageLabel: "P5" },
  { id: "p6", name: "Cove Garden Residence", location: "Ocean Park, Santa Monica", type: "Apartment", deal: "rent", price: "$9,200", priceSuffix: "/mo", beds: 3, baths: 3, area: "1,960 sqft", views: 2210, inquiries: 33, status: "Published", image: "p6.jpg", imageLabel: "P6" },
];

export const featuredSlides = [
  { propertyId: "p1", note: "Most inquired this week", image: "hero-1.jpg", imageLabel: "Hero 1" },
  { propertyId: "p4", note: "Highest-value listing", image: "hero-2.jpg", imageLabel: "Hero 2" },
  { propertyId: "p2", note: "Fastest growing rental", image: "hero-3.jpg", imageLabel: "Hero 3" },
];

export type Kpi = {
  id: string;
  label: string;
  value: string;
  /** Muted unit shown next to the value, e.g. "/ 5". */
  unit?: string;
  delta: string;
  trend: "up" | "down" | "flat";
  context: string;
  /** Daily values for the barcode chart; the last `highlight` bars are emphasised. */
  bars: number[];
  highlight: number;
};

const wave = (seed: number, n = 26) => Array.from({ length: n }, (_, i) => 30 + Math.round(Math.abs(Math.sin(i * 0.9 + seed) * 40 + Math.cos(i * 0.37 + seed * 2) * 22)));

export const kpis: Kpi[] = [
  { id: "properties", label: "Total properties", value: "148", delta: "+12", trend: "up", context: "This month", bars: wave(1), highlight: 7 },
  { id: "listings", label: "Active listings", value: "112", delta: "76%", trend: "flat", context: "Of portfolio live", bars: wave(2.2), highlight: 7 },
  { id: "inquiries", label: "Customer inquiries", value: "386", delta: "+18.4%", trend: "up", context: "This month", bars: wave(3.1), highlight: 7 },
  { id: "branches", label: "Branches", value: "4", unit: "/ 5", delta: "1 slot left", trend: "flat", context: "On Pro plan", bars: wave(4.4), highlight: 7 },
];

/**
 * Closed deal value this month: sold vs rented against the monthly target.
 * Rentals count the full 12-month lease value. 11.4 + 1.1 = $12.5M = sum of branch values (data/analytics.ts).
 */
export const dealSplit = {
  month: "December",
  sold: { label: "Properties sold", value: "11.4M", deals: 9 },
  rented: { label: "Properties rented", value: "1.1M", deals: 14 },
  // Shares of the $15M monthly target: 11.4 / 15 and 1.1 / 15.
  soldShare: 11.4 / 15,
  rentedShare: 1.1 / 15,
  target: "$15M",
  reached: 83,
  stats: [
    { label: "Avg. days on market", value: "38" },
    // 11.4M across 9 sales
    { label: "Avg. sale value", value: "$1.27M" },
    { label: "Viewings this month", value: "64" },
  ],
};

/** Inquiries by property type this month, with change vs last month. */
export const inquiriesByType = [
  { type: "Apartments", value: 152, change: "+22%" },
  { type: "Villas", value: 118, change: "+14%" },
  { type: "Townhouses", value: 71, change: "+9%" },
  { type: "Commercial", value: 45, change: "+4%" },
];

export type Range = "7D" | "30D" | "12M";

export const performance: Record<Range, { labels: string[]; current: number[]; previous: number[]; caption: string }> = {
  "7D": {
    labels: ["Thu", "Fri", "Sat", "Sun", "Mon", "Tue", "Wed"],
    current: [41, 48, 62, 57, 44, 52, 59],
    previous: [36, 39, 47, 51, 40, 42, 45],
    caption: "Dec 4 – Dec 10",
  },
  "30D": {
    labels: Array.from({ length: 30 }, (_, i) => {
      const d = new Date(2026, 10, 11 + i);
      return `${d.toLocaleString("en", { month: "short" })} ${d.getDate()}`;
    }),
    current: [9, 11, 10, 13, 12, 15, 14, 12, 13, 16, 15, 17, 18, 16, 14, 15, 17, 19, 18, 20, 19, 17, 18, 21, 22, 20, 19, 23, 24, 22],
    previous: [8, 9, 9, 10, 11, 10, 12, 11, 11, 12, 13, 12, 13, 14, 12, 13, 14, 13, 15, 14, 15, 14, 16, 15, 16, 17, 15, 16, 17, 18],
    caption: "Nov 11 – Dec 10",
  },
  "12M": {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    current: [212, 236, 228, 264, 298, 281, 305, 342, 331, 368, 394, 386],
    previous: [180, 196, 205, 214, 238, 231, 246, 262, 270, 281, 296, 302],
    caption: "Jan – Dec 2026",
  },
};

export const listingMix = {
  sale: 76,
  rent: 36,
  byType: [
    { type: "Apartments", sale: 28, rent: 18 },
    { type: "Villas", sale: 24, rent: 7 },
    { type: "Townhouses", sale: 13, rent: 6 },
    { type: "Commercial", sale: 11, rent: 5 },
  ],
  insight: "Rental inquiries grew 21% this month while rental stock stayed flat.",
};

export type Inquiry = {
  id: string;
  customer: string;
  initials: string;
  propertyId: string;
  intent: "Buy" | "Rent";
  channel: "App" | "Call" | "Email";
  time: string;
  stage: InquiryStage;
  message: string;
  /** Dummy customer portrait (Unsplash). */
  photo?: string;
};

export const inquiries: Inquiry[] = [
  { id: "i1", customer: "Layla Haddad", initials: "LH", propertyId: "p1", intent: "Buy", channel: "App", time: "12m ago", stage: "New", message: "Is the villa available for a viewing this weekend?", photo: unsplashUrl("1487412720507-e7ab37603c6f", { w: 96, h: 96, q: 70 }) },
  { id: "i2", customer: "Daniel Okafor", initials: "DO", propertyId: "p2", intent: "Rent", channel: "App", time: "38m ago", stage: "New", message: "Can the lease start mid-January?", photo: unsplashUrl("1492562080023-ab3db95bfbce", { w: 96, h: 96, q: 70 }) },
  { id: "i3", customer: "Sofia Marchetti", initials: "SM", propertyId: "p4", intent: "Buy", channel: "Call", time: "2h ago", stage: "Contacted", message: "Requested the floor plan and HOA fees.", photo: unsplashUrl("1517841905240-472988babdf9", { w: 96, h: 96, q: 70 }) },
  { id: "i4", customer: "Rahul Menon", initials: "RM", propertyId: "p3", intent: "Buy", channel: "Email", time: "5h ago", stage: "Interested", message: "Second showing booked for Friday 4 PM.", photo: unsplashUrl("1531427186611-ecfd6d936c79", { w: 96, h: 96, q: 70 }) },
  { id: "i5", customer: "Hannah Weiss", initials: "HW", propertyId: "p5", intent: "Rent", channel: "App", time: "Yesterday", stage: "Closed", message: "Lease signed for 2 years.", photo: unsplashUrl("1580489944761-15a19d654956", { w: 96, h: 96, q: 70 }) },
];

export const pipelineCounts: Record<InquiryStage, number> = { New: 9, Contacted: 6, Interested: 5, Closed: 3 };

export const subscription = {
  plan: "Pro",
  price: "$399",
  renews: "Jan 14, 2027",
  usage: [
    { label: "Listings", used: 148, limit: 200 },
    { label: "Branches", used: 4, limit: 5 },
    { label: "Featured listings", used: 9, limit: 10 },
  ],
  nextPlan: "Business",
};

export const notifications = [
  { id: "n1", title: "New inquiry on Palm Crest Villa", time: "12m ago", unread: true },
  { id: "n2", title: "Featured slots almost full (9 of 10)", time: "1h ago", unread: true },
  { id: "n3", title: "Saffron Court viewing confirmed", time: "3h ago", unread: false },
];

export const dateRanges = ["Today", "Last 7 days", "This month", "Last quarter", "This year"] as const;

/**
 * Dummy stock photos (Unsplash), shown until a real file exists at /public/images/<name>.
 * Drop your own photo into /public/images with the same name and it takes priority.
 */
const unsplash = (id: string) => unsplashUrl(id, { w: 1200, q: 75 });
export const stockPhotos: Record<string, string> = {
  "p1.jpg": unsplash("1613490493576-7fde63acd811"),
  "p2.jpg": unsplash("1545324418-cc1a3fa10c00"),
  "p3.jpg": unsplash("1600596542815-ffad4c1539a9"),
  "p4.jpg": unsplash("1600607687939-ce8a6c25118c"),
  "p5.jpg": unsplash("1486406146926-c627a92ad1ab"),
  "p6.jpg": unsplash("1502672260266-1c1ef2d93688"),
  "hero-1.jpg": unsplash("1512917774080-9991f1c4c750"),
  "hero-2.jpg": unsplash("1600585154340-be6161a56a0c"),
  "hero-3.jpg": unsplash("1567496898669-ee935f5f647a"),
  "p7.jpg": unsplash("1613977257363-707ba9348227"),
  "p8.jpg": unsplash("1560448204-e02f11c3d0e2"),
  "p9.jpg": unsplash("1600585154340-be6161a56a0c"),
  "p10.jpg": unsplash("1493809842364-78817add7ffb"),
  "p11.jpg": unsplash("1600573472550-8090b5e0745e"),
  "p12.jpg": unsplash("1567496898669-ee935f5f647a"),
  "p13.jpg": unsplash("1583608205776-bfd35f0d9f83"),
  "p14.jpg": unsplash("1512918728675-ed5a9ecdebfd"),
  "p15.jpg": unsplash("1502005229762-cf1b2da7c5d6"),
  "p16.jpg": unsplash("1484154218962-a197022b5858"),
  "p17.jpg": unsplash("1600566753086-00f18fb6b3ea"),
  "p18.jpg": unsplash("1554995207-c18c203602cb"),
  "office-1.jpg": unsplash("1524758631624-e2822e304c36"),
  "office-2.jpg": unsplash("1497366811353-6870744d04b2"),
  "office-3.jpg": unsplash("1497215728101-856f4ea42174"),
  "office-4.jpg": unsplash("1497366216548-37526070297c"),
};

/**
 * Properties sold per state. "This month" matches the 9 sales in dealSplit.
 * The agency has branches in California (Beverly Hills, San Francisco), Texas (Austin) and Florida (Miami);
 * sales in other states are handled by the nearest branch.
 */
export type StateId = "california" | "texas" | "florida" | "new-york" | "arizona" | "illinois" | "georgia";
export const usStates: { id: StateId; name: string; short: string }[] = [
  { id: "california", name: "California", short: "CA" },
  { id: "texas", name: "Texas", short: "TX" },
  { id: "florida", name: "Florida", short: "FL" },
  { id: "new-york", name: "New York", short: "NY" },
  { id: "arizona", name: "Arizona", short: "AZ" },
  { id: "illinois", name: "Illinois", short: "IL" },
  { id: "georgia", name: "Georgia", short: "GA" },
];
export const regionRanges = ["This year", "This quarter", "This month"] as const;
export type RegionRange = (typeof regionRanges)[number];
/** sold = properties sold; value = sales value in USD millions. */
export const salesByRegion: Record<RegionRange, { sold: Record<StateId, number>; value: Record<StateId, number>; delta: string; caption: string }> = {
  "This year": {
    sold: { california: 41, texas: 26, florida: 12, "new-york": 6, arizona: 5, illinois: 3, georgia: 3 },
    value: { california: 63.2, texas: 21.9, florida: 10.4, "new-york": 8.6, arizona: 3.2, illinois: 1.9, georgia: 1.1 },
    delta: "+14%",
    caption: "vs 2025",
  },
  "This quarter": {
    sold: { california: 12, texas: 7, florida: 4, "new-york": 2, arizona: 1, illinois: 1, georgia: 0 },
    value: { california: 21.6, texas: 5.4, florida: 3.1, "new-york": 2.9, arizona: 0.7, illinois: 0.6, georgia: 0 },
    delta: "+9%",
    caption: "vs Q3",
  },
  "This month": {
    sold: { california: 4, texas: 3, florida: 1, "new-york": 0, arizona: 1, illinois: 0, georgia: 0 },
    // December sales by state (11.4M) — each stays within its branch total incl. rentals (see data/analytics.ts).
    value: { california: 7.9, texas: 2.2, florida: 0.6, "new-york": 0, arizona: 0.7, illinois: 0, georgia: 0 },
    delta: "+12%",
    caption: "vs November",
  },
};

/**
 * Properties sold vs rented over time (counts). 12M totals match the regional card (96 sold);
 * the 30D weeks add up to December's 9 sold / 14 rented in dealSplit.
 */
export const performanceRanges = ["30D", "6M", "12M"] as const;
export type PerformanceRange = (typeof performanceRanges)[number];
export const propertyPerformance: Record<
  PerformanceRange,
  { labels: string[]; sold: number[]; rented: number[]; prevSold: number; prevRented: number; caption: string; compare: string }
> = {
  "30D": {
    labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
    sold: [2, 3, 1, 3],
    rented: [3, 4, 3, 4],
    prevSold: 10,
    prevRented: 16,
    caption: "December 2026, by week",
    compare: "vs November",
  },
  "6M": {
    labels: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    sold: [8, 8, 9, 10, 10, 9],
    rented: [16, 14, 13, 15, 16, 14],
    prevSold: 47,
    prevRented: 81,
    caption: "Jul – Dec 2026, by month",
    compare: "vs previous 6 months",
  },
  "12M": {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    sold: [5, 6, 7, 8, 7, 9, 8, 8, 9, 10, 10, 9],
    rented: [10, 11, 12, 13, 12, 15, 16, 14, 13, 15, 16, 14],
    prevSold: 84,
    prevRented: 148,
    caption: "Jan – Dec 2026, by month",
    compare: "vs 2025",
  },
};

/**
 * Listing engagement for December across all live listings.
 * Each impression is counted once, by the deepest action taken, so the outcomes add up exactly:
 * 11,664 saved or inquired (24%) + 14,580 viewed only (30%) + 22,356 no click (46%) = 48,600 impressions.
 * Property views = 11,664 + 14,580 = 26,244; saved 11,278 + inquired 386 = 11,664.
 * 386 inquiries matches the "Customer inquiries" KPI.
 */
export const listingEngagement = {
  period: "December",
  impressions: 48600,
  views: 26244,
  saved: 11278,
  inquiries: 386,
  outcomes: [
    { key: "acted", label: "Saved or inquired", value: 11664 },
    { key: "viewed", label: "Viewed only", value: 14580 },
    { key: "none", label: "No click", value: 22356 },
  ],
};

/**
 * Live listings by region. For sale + for rent = 112, matching the "Active listings" KPI.
 * "Others" groups Arizona, Illinois and Georgia.
 */
export const listingDeals = ["For sale", "For rent"] as const;
export type ListingDeal = (typeof listingDeals)[number];
export const listingsByRegion: Record<ListingDeal, { region: string; count: number }[]> = {
  "For sale": [
    { region: "California", count: 27 },
    { region: "Texas", count: 17 },
    { region: "Florida", count: 9 },
    { region: "New York", count: 5 },
    { region: "Others", count: 6 },
  ],
  "For rent": [
    { region: "California", count: 19 },
    { region: "Texas", count: 12 },
    { region: "Florida", count: 9 },
    { region: "New York", count: 3 },
    { region: "Others", count: 5 },
  ],
};
