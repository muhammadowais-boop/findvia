/**
 * Analytics module data (Jul – Dec 2026). Reconciled with the dashboard and property records:
 *  - December sales $11.4M + rentals $1.1M (12-month lease value) = $12.5M (dealSplit) = sum of branch values below.
 *  - Funnel: 48,600 impressions → 26,244 views → 386 inquiries → 23 closed deals (9 sold + 14 rented).
 *  - Branch deals 9 + 6 + 5 + 3 = 23.
 */

export const engagementFunnel = [
  { key: "impressions", label: "Impressions", value: 48600, hint: "Listing cards shown in the app" },
  { key: "views", label: "Property views", value: 26244, hint: "Listing pages opened" },
  { key: "inquiries", label: "Inquiries", value: 386, hint: "Calls, emails and in-app requests" },
  { key: "deals", label: "Closed deals", value: 23, hint: "9 sold · 14 rented" },
];

/**
 * December closed value (sales + rentals) by branch, USD millions. Names match the Branches module.
 * California branches 5.6 + 3.7 = 9.3 ≥ California + Arizona sales (7.9 + 0.7); Austin 2.4 ≥ Texas 2.2; Miami 0.8 ≥ Florida 0.6.
 */
export const branchPerformance = [
  { id: "b1", name: "Beverly Hills", value: 5.6, deals: 9 },
  { id: "b2", name: "San Francisco", value: 3.7, deals: 6 },
  { id: "b3", name: "Austin", value: 2.4, deals: 5 },
  { id: "b4", name: "Miami", value: 0.8, deals: 3 },
];

/** Average days on market by month. December: sale 52 · rent 29 → weighted (9 sold, 14 rented) = 38. */
export const daysOnMarket = {
  All: [51, 48, 46, 44, 43, 38],
  Sale: [64, 61, 58, 57, 55, 52],
  Rent: [40, 38, 36, 34, 33, 29],
} as const;
export const dayMonths = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/**
 * Per-listing engagement for the dashboard's property cards.
 * Views and inquiries come from the property record; impressions (times the card was shown in search/feeds) follow
 * the account funnel ratio (48,600 impressions ÷ 26,244 views ≈ 1.85) with a fixed ±15% spread per listing, so
 * every card differs but the totals stay in line with the Analytics page.
 */
export function cardEngagement(p: { id: string; views: number; inquiries: number }) {
  const seed = [...p.id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7);
  const ratio = (48600 / 26244) * (0.85 + (seed % 31) / 100);
  return { impressions: Math.round(p.views * ratio), views: p.views, inquiries: p.inquiries };
}
