"use client";

import { useEffect, useState } from "react";
import {
  ArrowDown2,
  Buildings2,
  DollarCircle,
  Home2,
  Location,
  MagicStar,
  SearchNormal1,
} from "iconsax-react";
import { TabPill } from "@/components/ui/TabPill";

export type SearchDeal = "Buy" | "Rent" | "Sold";
export type SearchMode = "classic" | "ai";

const DEALS: SearchDeal[] = ["Buy", "Rent", "Sold"];

/** Example prompts that rotate in the AI field — all match real listings in the mock catalogue. */
const PROMPTS: Record<SearchDeal, string[]> = {
  Buy: [
    "4 bed home in Austin with a pool under $5.5M",
    "Family townhouse in San Francisco near good schools",
    "Condo in Miami under $1M with a balcony",
  ],
  Rent: [
    "2 bed apartment in LA under $6,000/mo with parking",
    "Furnished 1 bed in Brickell, move in February",
    "Pet-friendly rental near Lady Bird Lake, Austin",
  ],
  Sold: [
    "What did villas in Barton Creek sell for this year?",
    "Recent sales in Pacific Heights over $5M",
    "Homes sold in Fort Lauderdale in the last 90 days",
  ],
};

const PRICES: Record<SearchDeal, string[]> = {
  Buy: ["Any price", "Under $1M", "$1M – $3M", "$3M – $6M", "$6M+"],
  Rent: [
    "Any rent",
    "Under $3,500/mo",
    "$3,500 – $6,000/mo",
    "$6,000 – $10,000/mo",
    "$10,000+/mo",
  ],
  Sold: ["Any price", "Under $1M", "$1M – $3M", "$3M+"],
};
const TYPES = [
  "Any type",
  "House",
  "Apartment",
  "Townhouse",
  "Penthouse",
  "Office",
];
const BEDS = ["Any beds", "1+ bed", "2+ beds", "3+ beds", "4+ beds"];

/** Native select dressed as a field, so it stays accessible and works on touch. */
function SelectField({
  icon,
  label,
  value,
  options,
  onChange,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  return (
    <label className="relative flex min-w-0 flex-1 flex-col rounded-[16px] bg-white px-4 py-3 ring-1 ring-inset ring-line transition-shadow focus-within:ring-char-700">
      <span className="text-[13px] text-ink-muted">{label}</span>
      <span className="mt-0.5 flex items-center gap-2 text-[15px] text-ink-strong">
        <span className="text-ink-muted">{icon}</span>
        <span className="truncate">{value}</span>
        <ArrowDown2
          size={14}
          color="currentColor"
          className="ml-auto shrink-0 text-ink-muted"
        />
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="absolute inset-0 cursor-pointer opacity-0"
        aria-label={label}
      >
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}

export function SearchCard({
  deal,
  setDeal,
  mode,
  setMode,
  query,
  setQuery,
  onSearch,
  className,
  aside,
}: {
  deal: SearchDeal;
  setDeal: (d: SearchDeal) => void;
  mode: SearchMode;
  setMode: (m: SearchMode) => void;
  query: string;
  setQuery: (q: string) => void;
  /** Called with a summary for display and URL params for the browse page. */
  onSearch: (summary: string, params: URLSearchParams) => void;
  /** Overrides for the card surface. */
  className?: string;
  /** Extra content on the right of the tab row (e.g. reviews). */
  aside?: React.ReactNode;
}) {
  const [where, setWhere] = useState("");
  const [type, setType] = useState(TYPES[0]);
  const [price, setPrice] = useState(PRICES[deal][0]);
  const [beds, setBeds] = useState(BEDS[0]);
  const [tick, setTick] = useState(0);

  useEffect(() => setPrice(PRICES[deal][0]), [deal]);
  useEffect(() => {
    const t = setInterval(() => setTick((n) => n + 1), 3200);
    return () => clearInterval(t);
  }, []);
  const prompt = PROMPTS[deal][tick % PROMPTS[deal].length];

  const submit = () => {
    const sp = new URLSearchParams({ deal: deal === "Rent" ? "Rent" : "Buy" });
    if (mode === "ai") {
      const text = query.trim() || prompt;
      sp.set("mode", "ai");
      sp.set("ai", text);
      onSearch(text, sp);
      return;
    }
    if (where.trim()) sp.set("q", where.trim());
    if (!type.startsWith("Any")) sp.set("type", type);
    if (!price.startsWith("Any")) sp.set("price", price);
    if (!beds.startsWith("Any")) sp.set("beds", beds === "1+ bed" ? "1+ beds" : beds);
    onSearch(
      [where || "Anywhere in the US", type, price, beds]
        .filter((x) => !x.startsWith("Any"))
        .join(" · ") || "All homes",
      sp,
    );
  };

  return (
    <div
      // A passed className replaces the default surface (classes are concatenated, not merged).
      className={className ?? "rounded-[28px] bg-white/80 p-3 shadow-[0_24px_60px_-24px_rgba(25,27,35,0.45)] ring-1 ring-white/70 backdrop-blur-xl sm:p-4"}
    >
      {/* Deal tabs + search mode */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <div className="flex flex-wrap items-center gap-2">
          <TabPill
            value={deal}
            items={DEALS.map((d) => ({ key: d, label: d }))}
            onChange={setDeal}
          />
          <TabPill
            value={mode}
            onChange={setMode}
            items={[
              {
                key: "classic",
                label: (
                  <span className="flex items-center gap-1.5">
                    <SearchNormal1 size={14} color="currentColor" />
                    Classic
                  </span>
                ),
              },
              {
                key: "ai",
                label: (
                  <span className="flex items-center gap-1.5">
                    <MagicStar
                      size={14}
                      color="currentColor"
                      variant={mode === "ai" ? "Bold" : "Linear"}
                      className={mode === "ai" ? "text-mustard-500" : ""}
                    />
                    AI Search
                  </span>
                ),
              },
            ]}
          />
        </div>
        {aside && <div className="hidden sm:block">{aside}</div>}
      </div>

      <div className="mt-4">
        {mode === "classic" ? (
          <div className="flex flex-col gap-2.5 lg:flex-row">
            <label className="flex min-w-0 flex-[1.4] flex-col rounded-[16px] bg-white px-4 py-3 ring-1 ring-inset ring-line transition-shadow focus-within:ring-char-700">
              <span className="text-[13px] text-ink-muted">
                Location
              </span>
              <span className="mt-0.5 flex items-center gap-2">
                <Location
                  size={16}
                  color="currentColor"
                  className="shrink-0 text-ink-muted"
                />
                <input
                  value={where}
                  onChange={(e) => setWhere(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && submit()}
                  placeholder="City, neighborhood or ZIP"
                  className="w-full bg-transparent text-[15px] text-ink-strong outline-none placeholder:text-ink-subtle"
                />
              </span>
            </label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:flex lg:flex-[2.2]">
              <SelectField
                icon={<Home2 size={16} color="currentColor" />}
                label="Property type"
                value={type}
                options={TYPES}
                onChange={setType}
              />
              <SelectField
                icon={<DollarCircle size={16} color="currentColor" />}
                label={deal === "Rent" ? "Monthly rent" : "Price"}
                value={price}
                options={PRICES[deal]}
                onChange={setPrice}
              />
              <SelectField
                icon={<Buildings2 size={16} color="currentColor" />}
                label="Bedrooms"
                value={beds}
                options={BEDS}
                onChange={setBeds}
              />
            </div>
            <button
              type="button"
              onClick={submit}
              className="flex h-[68px] shrink-0 items-center justify-center gap-2 rounded-[16px] bg-char-700 px-8 text-[15px] font-medium text-white transition-colors hover:bg-char-950 cursor-pointer"
            >
              <SearchNormal1 size={17} color="currentColor" />
              Search homes
            </button>
          </div>
        ) : (
          <div>
            <p className="px-1 text-[15px] font-medium text-ink-strong">
              Describe what matters to you
            </p>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <label className="ai-edge flex min-w-0 flex-1 items-center gap-3 rounded-[16px] px-4">
                <MagicStar
                  size={20}
                  variant="Bold"
                  color="currentColor"
                  className="shrink-0 text-mustard-500"
                />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && submit()}
                  placeholder={prompt}
                  aria-label="Describe the home you want"
                  className="h-[62px] w-full bg-transparent text-[16px] text-ink-strong outline-none placeholder:text-ink-muted"
                />
              </label>
              <button
                type="button"
                onClick={submit}
                className="flex h-[68px] shrink-0 items-center justify-center gap-2 rounded-[16px] bg-char-700 px-8 text-[15px] font-medium text-white transition-colors hover:bg-char-950 cursor-pointer"
              >
                <MagicStar
                  size={17}
                  variant="Bold"
                  color="currentColor"
                  className="text-mustard-400"
                />
                Search
              </button>
            </div>
            <p className="mt-2.5 px-1 text-[13px] text-ink-muted">
              AI matches your words to live listings, neighborhoods and recent
              sales.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
