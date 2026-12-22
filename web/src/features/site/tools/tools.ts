import { Building4, Calculator, Map1, MagicStar, Ruler, TrendUp, type Icon } from "iconsax-react";

/**
 * Customer tools (website "Tools" menu, /tools hub and footer links). Built tools have their own page;
 * the last two link into existing parts of the site.
 */
export type Tool = { slug: string; title: string; desc: string; href: string; Icon: Icon; isNew?: boolean };

export const TOOLS: Tool[] = [
  { slug: "mortgage-calculator", title: "Mortgage Calculator", desc: "Estimate your monthly payment, taxes and insurance", href: "/tools/mortgage-calculator", Icon: Calculator, isNew: true },
  { slug: "neighborhood-guides", title: "Neighborhood Guides", desc: "Get to know a neighborhood before you buy or rent", href: "/tools/neighborhood-guides", Icon: Map1 },
  { slug: "construction-cost", title: "Construction Cost Calculator", desc: "Estimate the cost of building a home in your city", href: "/tools/construction-cost", Icon: Building4 },
  { slug: "area-converter", title: "Area Unit Converter", desc: "Convert square feet, acres, square meters and more", href: "/tools/area-converter", Icon: Ruler },
  { slug: "market-map", title: "Market Map", desc: "See where homes are listed across the US", href: "/home#map", Icon: TrendUp },
  { slug: "ai-search", title: "Findvia AI Search", desc: "Describe the home you want in plain words", href: "/properties?mode=ai", Icon: MagicStar },
];

export const toolBySlug = (slug: string) => TOOLS.find((t) => t.slug === slug)!;

/** Money in US dollars: $1,234 / $1.25M style. */
export const usd = (n: number, compact = false) =>
  compact && n >= 1_000_000
    ? `$${(n / 1_000_000).toFixed(n >= 10_000_000 ? 1 : 2).replace(/\.?0+$/, "")}M`
    : `$${Math.round(n).toLocaleString("en-US")}`;
