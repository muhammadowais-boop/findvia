import { listingEngagement, subscription } from "@/data/dashboard";
import { allProperties, type PropertyRecord } from "@/data/catalog";

export const perfRanges = ["7D", "30D", "90D"] as const;
export type PerfRange = (typeof perfRanges)[number];

/** Platform click-through rate (views ÷ impressions) from the dashboard's engagement card. */
const CTR = listingEngagement.views / listingEngagement.impressions;

/** Small deterministic PRNG so every listing has a stable, believable curve. */
function seeded(id: string) {
  let h = 2166136261;
  for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/** Split `total` into integers that follow `weights`, summing exactly to `total`. */
function distribute(total: number, weights: number[]) {
  const sum = weights.reduce((a, b) => a + b, 0) || 1;
  const raw = weights.map((w) => (w / sum) * total);
  const out = raw.map(Math.floor);
  let left = total - out.reduce((a, b) => a + b, 0);
  raw
    .map((r, i) => [r - Math.floor(r), i] as const)
    .sort((a, b) => b[0] - a[0])
    .forEach(([, i]) => left-- > 0 && out[i]++);
  return out;
}

export type PerfPoint = { label: string; range: string; views: number; saves: number; inquiries: number };
export type Perf = { impressions: number; views: number; saves: number; inquiries: number; points: PerfPoint[] };

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const fmtDay = (d: Date) => MONTHS[d.getMonth()] + " " + d.getDate();
/** "Oct 28, 2026" → Date (null for drafts). */
const parseListed = (s: string) => {
  const m = s.match(/^(\w{3}) (\d{1,2}), (\d{4})$/);
  return m ? new Date(Number(m[3]), MONTHS.indexOf(m[1]), Number(m[2])) : null;
};

/**
 * Listing performance, grouped for a bar chart.
 * Every tile total is the exact sum of its bars, and the 30-day window reproduces the
 * listing card / table numbers (views, saves, inquiries this month). Impressions follow the platform CTR.
 *   7D  → 7 daily groups   ·   30D → 6 groups of 5 days   ·   90D → 13 weekly groups
 */
export function listingPerformance(p: PropertyRecord, range: PerfRange): Perf {
  const rnd = seeded(p.id);
  // Last 30 days ending "today" (Dec 10, 2026): gentle upward drift + weekend lift (Sat/Sun) + noise.
  const dates = Array.from({ length: 30 }, (_, d) => new Date(2026, 10, 11 + d));
  const w = dates.map((dt, d) => {
    const weekend = dt.getDay() === 0 || dt.getDay() === 6 ? 1.35 : 1;
    return (0.75 + d * 0.012) * weekend * (0.8 + rnd() * 0.4);
  });
  const dayViews = distribute(p.views, w);
  const daySaves = distribute(p.saves, w.map((x, i) => x * (0.85 + ((i * 5) % 4) * 0.1)));
  const dayInq = distribute(p.inquiries, w.map((x, i) => x * (0.7 + ((i * 7) % 5) * 0.12)));

  const sumRange = (from: number, to: number) => {
    let views = 0;
    let saves = 0;
    let inquiries = 0;
    for (let i = from; i < to; i++) {
      views += dayViews[i];
      saves += daySaves[i];
      inquiries += dayInq[i];
    }
    return { views, saves, inquiries };
  };

  let points: PerfPoint[];
  if (range === "7D") {
    points = Array.from({ length: 7 }, (_, k) => {
      const i = 23 + k;
      return { label: fmtDay(dates[i]), range: fmtDay(dates[i]), ...sumRange(i, i + 1) };
    });
  } else if (range === "30D") {
    points = Array.from({ length: 6 }, (_, k) => {
      const from = k * 5;
      return { label: fmtDay(dates[from]), range: fmtDay(dates[from]) + " – " + fmtDay(dates[from + 4]), ...sumRange(from, from + 5) };
    });
  } else {
    // 13 weeks ending 10 Dec; earlier weeks ramp up to this month's weekly pace.
    const perWeek = 7 / 30;
    const end = new Date(2026, 11, 10);
    const listed = parseListed(p.listed);
    points = Array.from({ length: 13 }, (_, k) => {
      const ramp = (0.62 + (k / 12) * 0.38) * (0.9 + rnd() * 0.2);
      const endD = new Date(end.getTime() - (12 - k) * 7 * 864e5);
      const startD = new Date(endD.getTime() - 6 * 864e5);
      // No activity before the listing went live; the week it launched counts its live days only.
      const liveShare = !listed || listed <= startD ? 1 : listed > endD ? 0 : (endD.getTime() - listed.getTime()) / 864e5 / 7 + 1 / 7;
      return {
        label: fmtDay(startD),
        range: fmtDay(startD) + " – " + fmtDay(endD),
        views: Math.round(p.views * perWeek * ramp * liveShare),
        saves: Math.round(p.saves * perWeek * ramp * liveShare),
        inquiries: Math.round(p.inquiries * perWeek * ramp * liveShare),
      };
    });
  }

  const views = points.reduce((a, x) => a + x.views, 0);
  return {
    views,
    saves: points.reduce((a, x) => a + x.saves, 0),
    inquiries: points.reduce((a, x) => a + x.inquiries, 0),
    impressions: Math.round(views / CTR),
    points,
  };
}

/** Featured slots on the plan: the subscription count, adjusted for featured changes made in this session. */
const featuredUsage = subscription.usage.find((u) => u.label === "Featured listings")!;
const seedFeatured = allProperties.filter((p) => p.featured).length;
export function featuredSlots(current: PropertyRecord[]) {
  const used = featuredUsage.used - seedFeatured + current.filter((p) => p.featured).length;
  return { used, limit: featuredUsage.limit };
}
