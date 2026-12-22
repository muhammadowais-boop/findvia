/**
 * Findvia AI (prototype). A rule-based parser over the shared listings — no live model or market data.
 * It reads location, budget, bedrooms, property type and lifestyle words, then relaxes the least
 * important constraint when nothing matches exactly, and says so in its reply.
 */
import { city, isCommercial, lifestyles, listings, priceValue, type MarketListing } from "./index";
import { fmtMoney } from "./search";

type Query = {
  deal?: "sale" | "rent";
  place?: string;
  maxPrice?: number;
  beds?: number;
  types?: string[];
  features: { label: string; re: RegExp }[];
  coastal?: boolean;
};

const PLACES = [
  ...new Set(listings.flatMap((p) => [city(p), p.location.split(",")[0].trim()])),
  "NYC",
  "LA",
  "SF",
];
const ALIAS: Record<string, string> = { nyc: "New York", la: "Los Angeles", sf: "San Francisco", manhattan: "New York" };

const FEATURE_WORDS: { word: RegExp; label: string; re: RegExp }[] = [
  { word: /garden|yard|outdoor/i, label: "a garden or outdoor space", re: /garden|backyard|terrace|deck|patio|porch/i },
  { word: /pool/i, label: "a pool", re: /pool/i },
  { word: /ocean|sea|water|bay|river|view/i, label: "a view", re: /view|bay|ocean|river/i },
  { word: /parking|garage/i, label: "parking", re: /parking|garage/i },
  { word: /doorman|concierge/i, label: "a doorman", re: /doorman|concierge/i },
  { word: /gym/i, label: "a gym", re: /gym/i },
  { word: /furnished/i, label: "furnished", re: /furnished/i },
];

export function parse(text: string): Query {
  const t = text.toLowerCase();
  const q: Query = { features: [] };
  if (/\brent|lease|per month|\/mo|monthly/.test(t)) q.deal = "rent";
  else if (/\bbuy|for sale|purchase|own\b/.test(t)) q.deal = "sale";

  const beds = t.match(/(\d+)\s*[- ]?\s*(bed|br|bedroom)/);
  if (beds) q.beds = Number(beds[1]);

  const price = t.match(/(?:under|below|less than|max|up to|within)\s*\$?\s*([\d.,]+)\s*(k|m|million|thousand)?/);
  if (price) {
    let v = parseFloat(price[1].replace(/,/g, ""));
    const unit = price[2];
    if (unit === "k" || unit === "thousand") v *= 1_000;
    if (unit === "m" || unit === "million") v *= 1_000_000;
    q.maxPrice = v;
    // A budget implies the deal: six figures and up = buying, a few thousand = monthly rent
    if (!q.deal) q.deal = v >= 50_000 ? "sale" : "rent";
  }

  for (const [k, v] of Object.entries(ALIAS)) if (new RegExp(`\\b${k}\\b`).test(t)) q.place = v;
  if (!q.place) q.place = PLACES.find((pl) => t.includes(pl.toLowerCase()));

  if (/apartment|condo|loft|flat/.test(t)) q.types = ["Apartment"];
  else if (/townhouse|brownstone|greystone/.test(t)) q.types = ["Townhouse"];
  else if (/office|commercial/.test(t)) q.types = ["Office"];
  else if (/villa|house|home/.test(t)) q.types = ["Villa", "Townhouse"];

  if (/coast|beach|ocean/.test(t)) q.coastal = true;
  for (const f of FEATURE_WORDS) if (f.word.test(t)) q.features.push({ label: f.label, re: f.re });
  if (q.coastal) q.features = q.features.filter((f) => f.label !== "a view");
  return q;
}

const coastalPlaces = lifestyles.find((l) => l.id === "coastal")!.places;

function fits(p: MarketListing, q: Query, skip: Set<string>) {
  if (q.deal && p.deal !== q.deal) return false;
  if (q.place && !skip.has("place") && !p.location.toLowerCase().includes(q.place.toLowerCase())) return false;
  if (q.maxPrice && !skip.has("price") && priceValue(p) > q.maxPrice) return false;
  if (q.beds && !skip.has("beds") && (isCommercial(p) || (p.beds ?? 0) < q.beds)) return false;
  if (q.types && !skip.has("type") && !q.types.includes(p.type)) return false;
  if (q.coastal && !skip.has("coastal") && !coastalPlaces.some((c) => p.location.includes(c))) return false;
  if (!skip.has("features") && q.features.some((f) => !p.amenities.some((a) => f.re.test(a)))) return false;
  if (!q.types && p.type === "Office") return false;
  return true;
}

export type AiAnswer = { text: string; results: MarketListing[]; followUps: string[] };

/** Relaxation order: least important constraint first. */
const RELAX: { key: string; describe: (q: Query) => string }[] = [
  { key: "features", describe: (q) => q.features.map((f) => f.label).join(" and ") },
  { key: "type", describe: () => "the property type" },
  { key: "beds", describe: (q) => `${q.beds}+ bedrooms` },
  { key: "price", describe: (q) => `the ${fmtMoney(q.maxPrice!)} budget` },
  { key: "coastal", describe: () => "the coastal location" },
];

export function answer(text: string): AiAnswer {
  const q = parse(text);
  const skip = new Set<string>();
  let results = listings.filter((p) => fits(p, q, skip));
  for (const r of RELAX) {
    if (results.length) break;
    const active = (r.key === "features" && q.features.length) || (r.key === "type" && q.types) || (r.key === "beds" && q.beds) || (r.key === "price" && q.maxPrice) || (r.key === "coastal" && q.coastal);
    if (!active) continue;
    skip.add(r.key);
    results = listings.filter((p) => fits(p, q, skip));
  }
  results = results.sort((a, b) => priceValue(a) - priceValue(b)).slice(0, 4);
  // Report only the criteria the shown homes actually miss
  const keys = RELAX.map((r) => r.key);
  const relaxed = RELAX.filter((r) => skip.has(r.key) && results.some((p) => !fits(p, q, new Set(keys.filter((k) => k !== r.key))))).map((r) => r.describe(q));

  const wants = [
    q.beds ? `${q.beds}+ bedrooms` : "",
    q.place ? `in ${q.place}` : "",
    q.maxPrice ? `under ${fmtMoney(q.maxPrice)}` : "",
    q.features.length ? `with ${q.features.map((f) => f.label).join(" and ")}` : "",
  ].filter(Boolean);

  const list = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);
  let reply: string;
  if (!results.length) {
    reply = q.place
      ? `I couldn't find a published listing ${wants.join(" ")} right now. Findvia doesn't have homes in that area yet — try a nearby city or a broader budget.`
      : "I couldn't find a match for that. Try adding a city, a budget or the number of bedrooms.";
  } else if (relaxed.length) {
    reply = `Nothing matches every detail ${wants.length ? `(${wants.join(", ")})` : ""} today. Here ${results.length === 1 ? "is the closest home" : `are the ${results.length} closest homes`} if you're flexible on ${list(relaxed)}.`;
  } else {
    reply = `I found ${results.length} ${results.length === 1 ? "home" : "homes"}${wants.length ? ` ${wants.join(", ")}` : ""}. Here ${results.length === 1 ? "it is" : "they are"}, lowest price first.`;
  }

  const followUps = [
    q.maxPrice ? `Raise my budget to ${fmtMoney(q.maxPrice * 1.5)}` : "Show options under $1M",
    q.deal === "rent" ? "Show homes for sale instead" : "Show rentals instead",
    q.place ? `What's ${q.place} like to live in?` : "Homes with a pool",
  ];
  return { text: reply, results, followUps };
}
