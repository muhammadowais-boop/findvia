import { unsplashUrl } from "./photos";
/**
 * Shared mock data for the Properties, Branches and Inquiries modules.
 * Builds on the dashboard data (same properties p1–p6, same inquiries i1–i5) and keeps
 * every headline number consistent with the dashboard:
 *   148 properties · 112 active (published) listings · 386 inquiries this month
 *   4 of 5 branches on Pro · pipeline New 9 / Contacted 6 / Interested 5 / Closed 3.
 * Phone numbers use the reserved 555-01xx range.
 */
import { inquiries as dashboardInquiries, properties as dashboardProperties, type Inquiry, type Property } from "./dashboard";

const face = (id: string) => unsplashUrl(id, { w: 160, h: 160, q: 70 });

/* ------------------------------------------------------------------ Branches */

export const branchStates = ["California", "Texas", "Florida"] as const;

export type Branch = {
  id: string;
  name: string;
  area: string;
  state: (typeof branchStates)[number];
  address: string;
  phone: string;
  email: string;
  hours: string;
  hq?: boolean;
  image: string;
  imageLabel: string;
  manager: { name: string; role: string; photo: string; phone: string };
  /** Totals across the whole branch (the property list below is a sample). */
  properties: number;
  activeListings: number;
  inquiriesThisMonth: number;
  opened: string;
};

export const branchLimit = 5;

// properties 34+27+38+49 = 148 · active 26+20+29+37 = 112 · inquiries 132+98+92+64 = 386
export const branches: Branch[] = [
  {
    id: "b1",
    name: "Beverly Hills",
    area: "Wilshire Boulevard, Suite 1400",
    state: "California",
    address: "9465 Wilshire Blvd, Suite 1400, Beverly Hills, CA 90212",
    phone: "(310) 555-0100",
    email: "beverlyhills@harborandelm.com",
    hours: "Mon–Sat · 9 AM–7 PM",
    hq: true,
    image: "office-1.jpg",
    imageLabel: "Office 1",
    manager: { name: "Nadia Rahman", role: "Branch manager", photo: face("1573496359142-b8d87734a5a2"), phone: "(310) 555-0181" },
    properties: 34,
    activeListings: 26,
    inquiriesThisMonth: 132,
    opened: "March 2019",
  },
  {
    id: "b2",
    name: "San Francisco",
    area: "Financial District, 22nd floor",
    state: "California",
    address: "101 California St, 22nd Floor, San Francisco, CA 94111",
    phone: "(415) 555-0120",
    email: "sanfrancisco@harborandelm.com",
    hours: "Mon–Sat · 9 AM–7 PM",
    image: "office-2.jpg",
    imageLabel: "Office 2",
    manager: { name: "James Whitford", role: "Branch manager", photo: face("1560250097-0b93528c311a"), phone: "(415) 555-0126" },
    properties: 27,
    activeListings: 20,
    inquiriesThisMonth: 98,
    opened: "January 2021",
  },
  {
    id: "b3",
    name: "Austin",
    area: "Congress Avenue, Suite 900",
    state: "Texas",
    address: "500 Congress Ave, Suite 900, Austin, TX 78701 · covers Texas and the Midwest",
    phone: "(512) 555-0140",
    email: "austin@harborandelm.com",
    hours: "Mon–Fri · 9 AM–6:30 PM",
    image: "office-3.jpg",
    imageLabel: "Office 3",
    manager: { name: "Omar Siddiqui", role: "Branch manager", photo: face("1507003211169-0a1dd7228f2d"), phone: "(512) 555-0193" },
    properties: 38,
    activeListings: 29,
    inquiriesThisMonth: 92,
    opened: "June 2022",
  },
  {
    id: "b4",
    name: "Miami",
    area: "Brickell Avenue, Suite 2100",
    state: "Florida",
    address: "1450 Brickell Ave, Suite 2100, Miami, FL 33131 · covers the East Coast",
    phone: "(305) 555-0160",
    email: "miami@harborandelm.com",
    hours: "Mon–Sat · 9 AM–6 PM",
    image: "office-4.jpg",
    imageLabel: "Office 4",
    manager: { name: "Leena Haddad", role: "Branch manager", photo: face("1438761681033-6461ffad8d80"), phone: "(305) 555-0107" },
    properties: 49,
    activeListings: 37,
    inquiriesThisMonth: 64,
    opened: "September 2023",
  },
];

/* ------------------------------------------------------------------ Properties */

export type PropertyRecord = Property & {
  branchId: string;
  agent: string;
  ref: string;
  listed: string;
  saves: number;
  description: string;
  amenities: string[];
  gallery: string[];
  updated: string;
};

/** Agency-wide totals; the list below is the most recent 18 of them. */
export const propertyTotals = { all: 148, sale: 82, rent: 66, published: 112, draft: 14, unpublished: 9, closed: 13 };

const extras: Record<string, Omit<PropertyRecord, keyof Property | "updated">> = {
  p1: { branchId: "b1", agent: "Nadia Rahman", ref: "HE-LA-1042", listed: "Oct 12, 2026", saves: 312, description: "A contemporary five-bedroom villa in the hills above Sunset Boulevard, with a 60 ft infinity pool, double-height living room and a private screening room. Fully renovated and move-in ready.", amenities: ["Infinity pool", "Canyon view", "Guest suite", "Smart home", "3-car garage"], gallery: ["p1.jpg", "p9.jpg", "p17.jpg", "p13.jpg"] },
  p2: { branchId: "b1", agent: "Nadia Rahman", ref: "HE-LA-1057", listed: "Oct 28, 2026", saves: 204, description: "Bright two-bedroom apartment with full marina views, a wraparound balcony and direct access to the boardwalk. In-unit washer and dryer.", amenities: ["Marina view", "Balcony", "Gym", "Pool", "Doorman"], gallery: ["p2.jpg", "p8.jpg", "p16.jpg", "p14.jpg"] },
  p3: { branchId: "b2", agent: "James Whitford", ref: "HE-SF-0998", listed: "Sep 3, 2026", saves: 176, description: "Family townhouse on a quiet block near 24th Street, with a landscaped backyard, chef's kitchen and a ground-floor guest suite.", amenities: ["Backyard", "Park nearby", "Roof deck", "Home office", "2-car garage"], gallery: ["p3.jpg", "p17.jpg", "p16.jpg", "p14.jpg"] },
  p4: { branchId: "b2", agent: "James Whitford", ref: "HE-SF-1071", listed: "Nov 6, 2026", saves: 289, description: "Full-floor penthouse facing the Golden Gate Bridge, with a wraparound terrace and hot tub, 13 ft ceilings and a separate guest wing.", amenities: ["Golden Gate view", "Private terrace", "Hot tub", "Private elevator", "Valet"], gallery: ["p4.jpg", "p11.jpg", "p13.jpg", "p18.jpg"] },
  p5: { branchId: "b2", agent: "James Whitford", ref: "HE-SF-1013", listed: "Sep 19, 2026", saves: 64, description: "Fully built-out Class A office on a high floor, with a reception, six glass-walled offices and a boardroom overlooking the Bay Bridge.", amenities: ["Built out", "Bay view", "BART access", "4 parking spaces", "24/7 access"], gallery: ["p5.jpg", "p15.jpg", "p16.jpg", "p8.jpg"] },
  p6: { branchId: "b1", agent: "Nadia Rahman", ref: "HE-LA-1066", listed: "Nov 1, 2026", saves: 141, description: "Three-bedroom residence two blocks from the beach, with ocean views from every room and a rooftop terrace shared by six units.", amenities: ["Near the beach", "Ocean view", "Pool", "Gym", "Rooftop terrace"], gallery: ["p6.jpg", "p18.jpg", "p10.jpg", "p14.jpg"] },
  p7: { branchId: "b1", agent: "Nadia Rahman", ref: "HE-LA-1079", listed: "Nov 14, 2026", saves: 88, description: "Modern villa with a sculpted façade, open-plan living and a heated pool, a short walk from Abbot Kinney and the canals.", amenities: ["Heated pool", "Rooftop terrace", "Smart home", "2-car garage"], gallery: ["p7.jpg", "p9.jpg", "p17.jpg", "p13.jpg"] },
  p8: { branchId: "b3", agent: "Omar Siddiqui", ref: "HE-ATX-0412", listed: "Oct 21, 2026", saves: 73, description: "Furnished two-bedroom off Rainey Street with Lady Bird Lake views, a large living room and a study nook.", amenities: ["Lake view", "Furnished", "Pool", "Gym", "Garage parking"], gallery: ["p8.jpg", "p16.jpg", "p14.jpg", "p18.jpg"] },
  p9: { branchId: "b3", agent: "Omar Siddiqui", ref: "HE-ATX-0398", listed: "Sep 30, 2026", saves: 118, description: "Hill Country villa in Westlake with a courtyard pool, six en-suite bedrooms and views over Lake Austin. Eanes ISD.", amenities: ["Lake view", "Private pool", "Guest suite", "Garden", "4-car garage"], gallery: ["p9.jpg", "p7.jpg", "p17.jpg", "p13.jpg"] },
  p10: { branchId: "b4", agent: "Leena Haddad", ref: "HE-MIA-0233", listed: "Nov 9, 2026", saves: 47, description: "Waterfront one-bedroom facing Biscayne Bay, with a balcony and a short walk to Brickell City Centre.", amenities: ["Bay view", "Balcony", "Pool", "Parking"], gallery: ["p10.jpg", "p14.jpg", "p16.jpg", "p18.jpg"] },
  p11: { branchId: "b2", agent: "James Whitford", ref: "HE-SF-1084", listed: "Draft", saves: 0, description: "Bespoke clifftop mansion above China Beach, with a glass-walled entertaining wing, an indoor pool and views to the Golden Gate.", amenities: ["Ocean view", "Indoor pool", "Home theater", "Staff quarters", "6-car garage"], gallery: ["p11.jpg", "p4.jpg", "p13.jpg", "p17.jpg"] },
  p12: { branchId: "b2", agent: "James Whitford", ref: "HE-SF-1021", listed: "Sep 22, 2026", saves: 39, description: "Corner townhouse in Bernal Heights with a large garden and a renovated kitchen. Taken off the market while the tenant renews.", amenities: ["Garden", "Corner unit", "City view", "2-car garage"], gallery: ["p12.jpg", "p3.jpg", "p16.jpg", "p14.jpg"] },
  p13: { branchId: "b3", agent: "Omar Siddiqui", ref: "HE-ATX-0371", listed: "Aug 18, 2026", saves: 96, description: "Four-bedroom villa in Barton Creek overlooking the Fazio Foothills course. Sold in November.", amenities: ["Golf view", "Garden", "Guest suite", "2-car garage"], gallery: ["p13.jpg", "p9.jpg", "p17.jpg", "p16.jpg"] },
  p14: { branchId: "b4", agent: "Leena Haddad", ref: "HE-MIA-0087", listed: "Sep 4, 2026", saves: 31, description: "Furnished two-bedroom off Las Olas Boulevard with Intracoastal views. Leased in November.", amenities: ["Water view", "Furnished", "Boat dock", "Pool"], gallery: ["p14.jpg", "p10.jpg", "p18.jpg", "p16.jpg"] },
  p15: { branchId: "b2", agent: "James Whitford", ref: "HE-SF-1062", listed: "Nov 2, 2026", saves: 52, description: "Double-height loft in a converted warehouse, with a floating staircase, exposed brick and skyline views.", amenities: ["Duplex", "City view", "Gym", "Bike storage", "Parking"], gallery: ["p15.jpg", "p5.jpg", "p16.jpg", "p8.jpg"] },
  p16: { branchId: "b1", agent: "Nadia Rahman", ref: "HE-LA-1088", listed: "Draft", saves: 0, description: "Two-bedroom in Playa Vista with a chef's kitchen and views over the Ballona wetlands. Photos being finalized.", amenities: ["Park view", "Balcony", "Pool", "Parking"], gallery: ["p16.jpg", "p8.jpg", "p14.jpg", "p18.jpg"] },
  p17: { branchId: "b4", agent: "Leena Haddad", ref: "HE-MIA-0241", listed: "Nov 16, 2026", saves: 44, description: "Three-bedroom garden apartment in Coconut Grove with a double-height living room and a short walk to the bayfront parks.", amenities: ["Park access", "Garden", "Pool", "Gym", "Parking"], gallery: ["p17.jpg", "p10.jpg", "p16.jpg", "p14.jpg"] },
  p18: { branchId: "b2", agent: "James Whitford", ref: "HE-SF-1090", listed: "Nov 20, 2026", saves: 58, description: "One-bedroom on Rincon Hill with Bay Bridge views, a high floor and full-service amenities.", amenities: ["Bay view", "Furnished", "Pool", "Gym", "Valet"], gallery: ["p18.jpg", "p4.jpg", "p14.jpg", "p16.jpg"] },
};

// New listings keep inquiries below the dashboard's top three, so its rankings are unchanged.
const moreProperties: Property[] = [
  { id: "p7", name: "Marina Vista Villa", location: "Venice, Los Angeles", type: "Villa", deal: "sale", price: "$3.6M", beds: 4, baths: 5, area: "4,780 sqft", views: 1460, inquiries: 22, status: "Published", image: "p7.jpg", imageLabel: "P7" },
  { id: "p8", name: "Rainey Street Residence", location: "Rainey Street, Austin", type: "Apartment", deal: "rent", price: "$3,400", priceSuffix: "/mo", beds: 2, baths: 2, area: "1,340 sqft", views: 1320, inquiries: 21, status: "Published", image: "p8.jpg", imageLabel: "P8" },
  { id: "p9", name: "Westlake Shore Villa", location: "Westlake Hills, Austin", type: "Villa", deal: "sale", price: "$5.2M", beds: 6, baths: 7, area: "7,450 sqft", views: 2140, inquiries: 24, status: "Published", featured: true, image: "p9.jpg", imageLabel: "P9" },
  { id: "p10", name: "Brickell Waterfront", location: "Brickell, Miami", type: "Apartment", deal: "rent", price: "$3,500", priceSuffix: "/mo", beds: 1, baths: 1, area: "820 sqft", views: 860, inquiries: 14, status: "Published", image: "p10.jpg", imageLabel: "P10" },
  { id: "p11", name: "Sea Cliff Mansion", location: "Sea Cliff, San Francisco", type: "Villa", deal: "sale", price: "$14.5M", beds: 7, baths: 8, area: "11,200 sqft", views: 0, inquiries: 0, status: "Draft", image: "p11.jpg", imageLabel: "P11" },
  { id: "p12", name: "Bernal Heights Townhouse", location: "Bernal Heights, San Francisco", type: "Townhouse", deal: "rent", price: "$7,200", priceSuffix: "/mo", beds: 3, baths: 4, area: "2,650 sqft", views: 940, inquiries: 9, status: "Unpublished", image: "p12.jpg", imageLabel: "P12" },
  { id: "p13", name: "Barton Creek Villa", location: "Barton Creek, Austin", type: "Villa", deal: "sale", price: "$2.4M", beds: 4, baths: 5, area: "4,120 sqft", views: 1780, inquiries: 19, status: "Sold", image: "p13.jpg", imageLabel: "P13" },
  { id: "p14", name: "Las Olas Apartment", location: "Las Olas, Fort Lauderdale", type: "Apartment", deal: "rent", price: "$3,200", priceSuffix: "/mo", beds: 2, baths: 2, area: "1,150 sqft", views: 690, inquiries: 11, status: "Rented", image: "p14.jpg", imageLabel: "P14" },
  { id: "p15", name: "SoMa Loft", location: "SoMa, San Francisco", type: "Apartment", deal: "rent", price: "$4,600", priceSuffix: "/mo", beds: 1, baths: 2, area: "1,060 sqft", views: 1120, inquiries: 17, status: "Published", image: "p15.jpg", imageLabel: "P15" },
  { id: "p16", name: "Playa Vista Residence", location: "Playa Vista, Los Angeles", type: "Apartment", deal: "sale", price: "$1.45M", beds: 2, baths: 2, area: "1,240 sqft", views: 0, inquiries: 0, status: "Draft", image: "p16.jpg", imageLabel: "P16" },
  { id: "p17", name: "Coconut Grove Garden Apartment", location: "Coconut Grove, Miami", type: "Apartment", deal: "sale", price: "$985,000", beds: 3, baths: 3, area: "1,690 sqft", views: 980, inquiries: 16, status: "Published", image: "p17.jpg", imageLabel: "P17" },
  { id: "p18", name: "Rincon Heights", location: "Rincon Hill, San Francisco", type: "Apartment", deal: "rent", price: "$4,200", priceSuffix: "/mo", beds: 1, baths: 2, area: "910 sqft", views: 1390, inquiries: 20, status: "Published", image: "p18.jpg", imageLabel: "P18" },
];

/**
 * Galleries matched to property type: villas and townhouses show their own exterior first,
 * apartments show interiors, the office shows fitted office space.
 */
const galleries: Record<string, string[]> = {
  p1: ["p1.jpg", "p11.jpg", "p17.jpg", "p16.jpg"],
  p2: ["p2.jpg", "p8.jpg", "p16.jpg", "p14.jpg"],
  p3: ["p3.jpg", "p17.jpg", "p16.jpg", "p14.jpg"],
  p4: ["p4.jpg", "p11.jpg", "p18.jpg", "p14.jpg"],
  p5: ["p5.jpg", "office-2.jpg", "office-3.jpg", "office-4.jpg"],
  p6: ["p6.jpg", "p18.jpg", "p10.jpg", "p14.jpg"],
  p7: ["p7.jpg", "p17.jpg", "p16.jpg", "p14.jpg"],
  p8: ["p8.jpg", "p16.jpg", "p14.jpg", "p10.jpg"],
  p9: ["p9.jpg", "p11.jpg", "p17.jpg", "p14.jpg"],
  p10: ["p10.jpg", "p16.jpg", "p14.jpg", "p18.jpg"],
  p11: ["p11.jpg", "p17.jpg", "p16.jpg", "p14.jpg"],
  p12: ["p12.jpg", "p17.jpg", "p16.jpg", "p14.jpg"],
  p13: ["p13.jpg", "p18.jpg", "p16.jpg", "p14.jpg"],
  p14: ["p14.jpg", "p10.jpg", "p16.jpg", "p18.jpg"],
  p15: ["p15.jpg", "p16.jpg", "p14.jpg", "p8.jpg"],
  p16: ["p16.jpg", "p8.jpg", "p14.jpg", "p18.jpg"],
  p17: ["p17.jpg", "p10.jpg", "p16.jpg", "p14.jpg"],
  p18: ["p18.jpg", "p8.jpg", "p16.jpg", "p14.jpg"],
};

/** Last edit to each listing (dashboard "today" is Dec 10, 2026). */
const updated: Record<string, string> = {
  p1: "Dec 8, 2026", p2: "Dec 9, 2026", p3: "Dec 2, 2026", p4: "Dec 10, 2026", p5: "Nov 28, 2026", p6: "Dec 7, 2026",
  p7: "Dec 5, 2026", p8: "Dec 9, 2026", p9: "Dec 6, 2026", p10: "Dec 3, 2026", p11: "Dec 10, 2026", p12: "Nov 21, 2026",
  p13: "Nov 24, 2026", p14: "Nov 19, 2026", p15: "Dec 8, 2026", p16: "Dec 9, 2026", p17: "Dec 4, 2026", p18: "Dec 10, 2026",
};

export const allProperties: PropertyRecord[] = [...dashboardProperties, ...moreProperties].map((p) => ({
  ...p,
  ...extras[p.id],
  gallery: galleries[p.id] ?? extras[p.id].gallery,
  updated: updated[p.id] ?? extras[p.id].listed,
}));

/* ------------------------------------------------------------------ Inquiries */

export type InquiryNote = { author: string; time: string; text: string };

export type InquiryRecord = Inquiry & {
  email: string;
  phone: string;
  budget: string;
  received: string;
  notes: InquiryNote[];
};

/** Monthly totals for the module overview — match the dashboard KPI (386, +18.4%). */
export const inquiryTotals = { thisMonth: 386, delta: "+18.4%", awaitingReply: 9, avgFirstResponse: "1h 42m", viewingRate: "22%" };

const contact = (name: string) => {
  const [first, last = ""] = name.toLowerCase().split(" ");
  return `${first}.${last.replace(/[^a-z]/g, "")}@mail.com`;
};

type Seed = Omit<InquiryRecord, "email" | "notes" | "phone" | "budget" | "received"> &
  Partial<Pick<InquiryRecord, "notes" | "budget" | "received">> & { phone: string };

const more: Seed[] = [
  // New (7 more → 9)
  { id: "i6", customer: "Brandon Hayes", initials: "BH", photo: face("1557862921-37829c790f19"), propertyId: "p9", intent: "Buy", channel: "Call", time: "1h ago", stage: "New", message: "Is the price negotiable for a cash buyer?", phone: "(512) 555-0187", budget: "$5–5.3M" },
  { id: "i7", customer: "Priya Sharma", initials: "PS", photo: face("1544725176-7c40e5a71c5e"), propertyId: "p8", intent: "Rent", channel: "App", time: "2h ago", stage: "New", message: "Are pets allowed in the building?", phone: "(512) 555-0123", budget: "$3,200–3,500/mo" },
  { id: "i8", customer: "Ethan Brooks", initials: "EB", photo: face("1590086782957-93c06ef21604"), propertyId: "p7", intent: "Buy", channel: "App", time: "3h ago", stage: "New", message: "Could I get a video walkthrough this week?", phone: "(310) 555-0164", budget: "$3.4–3.7M" },
  { id: "i9", customer: "Elena Petrova", initials: "EP", photo: face("1607746882042-944635dfe10e"), propertyId: "p18", intent: "Rent", channel: "Email", time: "4h ago", stage: "New", message: "Looking to move in on February 1 — is that possible?", phone: "(415) 555-0178", budget: "$4,000–4,400/mo" },
  { id: "i10", customer: "Carlos Mendez", initials: "CM", propertyId: "p10", intent: "Rent", channel: "App", time: "6h ago", stage: "New", message: "Is a parking space included in the rent?", phone: "(305) 555-0131", budget: "$3,300–3,600/mo" },
  { id: "i11", customer: "Grace Lin", initials: "GL", photo: face("1531123897727-8f129e1688ce"), propertyId: "p17", intent: "Buy", channel: "App", time: "Yesterday", stage: "New", message: "Would the seller contribute to closing costs?", phone: "(305) 555-0119", budget: "$950K–1M" },
  { id: "i12", customer: "Marcus Reid", initials: "MR", photo: face("1564564321837-a57b7070ac4f"), propertyId: "p15", intent: "Rent", channel: "App", time: "Yesterday", stage: "New", message: "Is the loft available furnished?", phone: "(415) 555-0152", budget: "$4,400–4,800/mo" },
  // Contacted (5 more → 6)
  { id: "i13", customer: "Aisha Karim", initials: "AK", photo: face("1573497019940-1c28c88b4f3e"), propertyId: "p6", intent: "Rent", channel: "Call", time: "Yesterday", stage: "Contacted", message: "Asked for the floor plan and building rules.", phone: "(310) 555-0108", budget: "$8,800–9,500/mo", notes: [{ author: "Nadia Rahman", time: "Yesterday, 4:20 PM", text: "Texted the floor plan. Waiting for feedback from her husband." }] },
  { id: "i14", customer: "Tom Becker", initials: "TB", photo: face("1599566150163-29194dcaad36"), propertyId: "p1", intent: "Buy", channel: "Email", time: "2 days ago", stage: "Contacted", message: "Please share the HOA fees and the title report.", phone: "(310) 555-0146", budget: "$4.7–5M", notes: [{ author: "Nadia Rahman", time: "Dec 8, 11:05 AM", text: "Shared the brochure and HOA statement. Follow up Thursday." }] },
  { id: "i15", customer: "Natalie Rivera", initials: "NR", photo: face("1494790108377-be9c29b29330"), propertyId: "p4", intent: "Buy", channel: "App", time: "2 days ago", stage: "Contacted", message: "Will the penthouse be delivered vacant at closing?", phone: "(415) 555-0193", budget: "$8.5–9M" },
  { id: "i16", customer: "David Chen", initials: "DC", photo: face("1519085360753-af0119f7cbe7"), propertyId: "p5", intent: "Rent", channel: "Call", time: "3 days ago", stage: "Contacted", message: "Needs space for 25 staff from March.", phone: "(415) 555-0137", budget: "$18,000–19,500/mo" },
  { id: "i17", customer: "Jasmine Carter", initials: "JC", propertyId: "p2", intent: "Rent", channel: "App", time: "3 days ago", stage: "Contacted", message: "Can the security deposit be split over two months?", phone: "(310) 555-0172", budget: "$5,600–6,000/mo" },
  // Interested (4 more → 5)
  { id: "i18", customer: "Ravi Kapoor", initials: "RK", photo: face("1552058544-f2b08422138a"), propertyId: "p3", intent: "Buy", channel: "App", time: "4 days ago", stage: "Interested", message: "Showing booked for Saturday 11 AM.", phone: "(415) 555-0125", budget: "$3.1–3.3M", notes: [{ author: "James Whitford", time: "Dec 6, 2:40 PM", text: "Mortgage pre-approved. Wants to bring his parents to the showing." }] },
  { id: "i19", customer: "Lucy Grant", initials: "LG", photo: face("1544005313-94ddf0286df2"), propertyId: "p9", intent: "Buy", channel: "Email", time: "5 days ago", stage: "Interested", message: "Second showing requested with her architect.", phone: "(512) 555-0158", budget: "$5.2M" },
  { id: "i20", customer: "Kevin Walsh", initials: "KW", propertyId: "p8", intent: "Rent", channel: "Call", time: "5 days ago", stage: "Interested", message: "Ready to sign if move-in is January 15.", phone: "(512) 555-0184", budget: "$3,400/mo" },
  { id: "i21", customer: "Mei Tanaka", initials: "MT", photo: face("1534528741775-53994a69daeb"), propertyId: "p6", intent: "Rent", channel: "App", time: "6 days ago", stage: "Interested", message: "Reviewing the draft lease agreement.", phone: "(310) 555-0129", budget: "$9,200/mo" },
  // Closed (2 more → 3)
  { id: "i22", customer: "George Hill", initials: "GH", photo: face("1472099645785-5658abf4ff4e"), propertyId: "p13", intent: "Buy", channel: "Call", time: "1 week ago", stage: "Closed", message: "Deal closed — escrow funded and the deed is recorded.", phone: "(512) 555-0111", budget: "$2.4M" },
  { id: "i23", customer: "Salma Idris", initials: "SI", propertyId: "p14", intent: "Rent", channel: "App", time: "1 week ago", stage: "Closed", message: "Lease signed for 12 months.", phone: "(954) 555-0166", budget: "$3,200/mo" },
];

const dashboardContacts: Record<string, Pick<Seed, "phone" | "budget" | "notes">> = {
  i1: { phone: "(310) 555-0101", budget: "$4.7–5M" },
  i2: { phone: "(310) 555-0133", budget: "$5,500–6,000/mo" },
  i3: { phone: "(415) 555-0102", budget: "$8.5–9M", notes: [{ author: "James Whitford", time: "Today, 10:15 AM", text: "Sent the floor plan and HOA fees. She prefers an evening showing." }] },
  i4: { phone: "(415) 555-0145", budget: "$3.15M", notes: [{ author: "James Whitford", time: "Today, 9:30 AM", text: "Second showing confirmed for Friday 4 PM with his wife." }] },
  i5: { phone: "(415) 555-0170", budget: "$18,500/mo" },
};

export const allInquiries: InquiryRecord[] = [
  ...dashboardInquiries.map((i) => ({ ...i, ...dashboardContacts[i.id] }) as Seed),
  ...more,
].map((i) => ({
  ...i,
  email: contact(i.customer),
  budget: i.budget ?? "—",
  received: i.received ?? i.time,
  notes: i.notes ?? [],
}));

export const propertyById = (id: string) => allProperties.find((p) => p.id === id);
export const branchById = (id: string) => branches.find((b) => b.id === id);
