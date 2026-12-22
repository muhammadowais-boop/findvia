"use client";

import { useState } from "react";
import { ArrowRight2, InfoCircle } from "iconsax-react";
import { cn } from "@/lib/cn";
import { ToolLabel, ToolShell } from "./ToolShell";
import { usd } from "./tools";

/** Illustrative 2026 mid-range build cost per sq ft (structure + finishes, excluding land). */
const CITIES = [
  { name: "New York", rate: 420 },
  { name: "San Francisco", rate: 450 },
  { name: "Los Angeles", rate: 380 },
  { name: "Chicago", rate: 290 },
  { name: "Miami", rate: 270 },
  { name: "Scottsdale", rate: 245 },
  { name: "Austin", rate: 230 },
  { name: "Atlanta", rate: 215 },
];
const QUALITY = [
  { id: "Standard", mult: 0.8, note: "Builder-grade finishes" },
  { id: "Mid-range", mult: 1, note: "Upgraded kitchen and baths" },
  { id: "Luxury", mult: 1.45, note: "Custom design, premium materials" },
] as const;
const BREAKDOWN = [
  { label: "Foundation & framing", share: 0.3, color: "#191B23" },
  { label: "Mechanical, electrical & plumbing", share: 0.22, color: "#4B4D56" },
  { label: "Interior finishes", share: 0.24, color: "#DAA21F" },
  { label: "Exterior & roofing", share: 0.14, color: "#E8D5A6" },
  { label: "Permits, design & fees", share: 0.1, color: "#85858A" },
];
const POPULAR = [1500, 2000, 2500, 3000, 3500, 4000, 5000];

function estimate(city: string, sqft: number, stories: number, quality: (typeof QUALITY)[number]["id"]) {
  const base = CITIES.find((c) => c.name === city)!.rate;
  const mult = QUALITY.find((q) => q.id === quality)!.mult;
  // Two-story homes share one foundation and roof, so they cost a little less per sq ft.
  const perSqft = base * mult * (stories === 2 ? 0.96 : 1);
  const total = perSqft * sqft;
  const months = Math.round(6 + (sqft / 1000) * 1.6 + (quality === "Luxury" ? 3 : 0));
  return { perSqft, total, low: total * 0.9, high: total * 1.12, months };
}

const TIPS = [
  { t: "Price the land separately", d: "Lot prices vary far more than build costs. Get a survey and check zoning and setbacks before you design." },
  { t: "Budget a 10–15% contingency", d: "Material prices, change orders and site conditions such as rock or poor soil often push the final cost up." },
  { t: "Compare at least three bids", d: "Ask builders to price the same plans and finish list so the quotes are directly comparable." },
  { t: "Check permits and timelines", d: "Plan review can take weeks in large cities. Permit, impact and utility connection fees are often overlooked." },
];

export function ConstructionCost() {
  const [city, setCity] = useState("Austin");
  const [sqft, setSqft] = useState(2500);
  const [stories, setStories] = useState(2);
  const [quality, setQuality] = useState<(typeof QUALITY)[number]["id"]>("Mid-range");
  const e = estimate(city, sqft || 0, stories, quality);

  return (
    <ToolShell
      slug="construction-cost"
      title="Construction Cost Calculator"
      subtitle="Get a quick estimate of what it costs to build a home in your city, with a breakdown of where the money goes."
      width="max-w-[1120px]"
      below={
        <>
          <section>
            <h2 className="text-[22px] font-medium tracking-[-0.02em] text-ink-strong">Popular calculations in {city}</h2>
            <div className="mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 [scrollbar-width:thin]">
              {POPULAR.map((s) => {
                const p = estimate(city, s, 2, "Mid-range");
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setSqft(s);
                      setStories(2);
                      setQuality("Mid-range");
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="w-[220px] shrink-0 snap-start rounded-[18px] bg-white p-4 text-left ring-1 ring-inset ring-line-soft transition-shadow hover:shadow-[0_14px_30px_-20px_rgba(25,27,35,0.4)] cursor-pointer"
                  >
                    <p className="text-[16px] font-medium tracking-[-0.015em] text-ink-strong">{s.toLocaleString("en-US")} sq ft home</p>
                    <p className="mt-1 text-[13px] text-ink-muted">Two-story · mid-range</p>
                    <p className="mt-3 text-[20px] font-medium tracking-[-0.02em] text-ink-strong tabular">{usd(p.total, true)}</p>
                    <span className="mt-2 inline-flex items-center gap-1 text-[13px] font-medium text-mustard-700">
                      Details <ArrowRight2 size={12} color="currentColor" />
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
          <section className="mt-12">
            <h2 className="text-[22px] font-medium tracking-[-0.02em] text-ink-strong">Things to keep in mind while building</h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {TIPS.map((t, i) => (
                <div key={t.t} className="flex gap-4 rounded-[18px] bg-white p-5 ring-1 ring-inset ring-line-soft">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ivory text-[14px] font-semibold text-mustard-700">{i + 1}</span>
                  <div>
                    <p className="text-[16px] font-medium text-ink-strong">{t.t}</p>
                    <p className="mt-1 text-[14px] leading-6 text-ink-muted">{t.d}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      }
    >
      {/* Inputs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="block">
          <ToolLabel>City</ToolLabel>
          <select value={city} onChange={(ev) => setCity(ev.target.value)} className="mt-1.5 h-12 w-full cursor-pointer rounded-[12px] bg-mist-50 px-3.5 text-[15px] font-medium text-ink-strong outline-none ring-1 ring-inset ring-line focus:ring-2 focus:ring-char-700">
            {CITIES.map((c) => (
              <option key={c.name}>{c.name}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <ToolLabel>Home size</ToolLabel>
          <span className="mt-1.5 flex h-12 items-center gap-2 rounded-[12px] bg-mist-50 px-3.5 ring-1 ring-inset ring-line focus-within:ring-2 focus-within:ring-char-700">
            <input
              type="number"
              inputMode="numeric"
              min={300}
              max={20000}
              step={50}
              value={sqft || ""}
              onChange={(ev) => setSqft(Math.min(20000, Number(ev.target.value) || 0))}
              className="min-w-0 flex-1 bg-transparent text-[16px] font-medium text-ink-strong tabular outline-none"
            />
            <span className="text-[14px] text-ink-muted">sq ft</span>
          </span>
        </label>
        <div>
          <ToolLabel>Stories</ToolLabel>
          <div className="mt-1.5 grid h-12 grid-cols-2 gap-1 rounded-[12px] bg-mist-50 p-1 ring-1 ring-inset ring-line">
            {[1, 2].map((s) => (
              <button key={s} type="button" aria-pressed={stories === s} onClick={() => setStories(s)} className={cn("rounded-[9px] text-[14px] font-medium transition-colors cursor-pointer", stories === s ? "bg-white text-ink-strong shadow-[0_2px_8px_-4px_rgba(25,27,35,0.35)]" : "text-ink-muted hover:text-ink-strong")}>
                {s === 1 ? "Single" : "Two-story"}
              </button>
            ))}
          </div>
        </div>
        <label className="block">
          <ToolLabel>Finish level · {QUALITY.find((x) => x.id === quality)!.note.toLowerCase()}</ToolLabel>
          <select value={quality} onChange={(ev) => setQuality(ev.target.value as typeof quality)} className="mt-1.5 h-12 w-full cursor-pointer rounded-[12px] bg-mist-50 px-3.5 text-[15px] font-medium text-ink-strong outline-none ring-1 ring-inset ring-line focus:ring-2 focus:ring-char-700">
            {QUALITY.map((q) => (
              <option key={q.id} value={q.id}>
                {q.id}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Result */}
      <div className="mt-6 grid grid-cols-1 gap-5 rounded-[20px] bg-ivory p-5 ring-1 ring-inset ring-mustard-100 sm:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <div>
          <ToolLabel>Estimated build cost</ToolLabel>
          <p className="mt-1 text-[40px] font-medium leading-none tracking-[-0.04em] text-ink-strong tabular">{usd(e.total, true)}</p>
          <p className="mt-2 text-[14px] text-ink-muted tabular">
            Range {usd(e.low, true)} – {usd(e.high, true)}
          </p>
          <dl className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-[14px] bg-white p-3 ring-1 ring-inset ring-mustard-100">
              <dt className="text-[12px] text-ink-muted">Per sq ft</dt>
              <dd className="mt-0.5 text-[18px] font-medium text-ink-strong tabular">{usd(e.perSqft)}</dd>
            </div>
            <div className="rounded-[14px] bg-white p-3 ring-1 ring-inset ring-mustard-100">
              <dt className="text-[12px] text-ink-muted">Build time</dt>
              <dd className="mt-0.5 text-[18px] font-medium text-ink-strong tabular">≈ {e.months} months</dd>
            </div>
          </dl>
        </div>
        <div>
          <ToolLabel>Where the money goes</ToolLabel>
          <div className="mt-3 flex h-3 overflow-hidden rounded-full bg-white" aria-hidden>
            {BREAKDOWN.map((b) => (
              <span key={b.label} style={{ width: `${b.share * 100}%`, background: b.color }} />
            ))}
          </div>
          <ul className="mt-4 space-y-2.5">
            {BREAKDOWN.map((b) => (
              <li key={b.label} className="flex items-center gap-2.5 text-[14px]">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: b.color }} />
                <span className="text-ink-muted">{b.label}</span>
                <span className="ml-auto font-medium text-ink-strong tabular">{usd(e.total * b.share, true)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="mt-3 flex items-start gap-1.5 text-[12px] leading-5 text-ink-muted">
        <InfoCircle size={14} color="currentColor" className="mt-0.5 shrink-0" />
        Illustrative 2026 estimates for a new detached home, excluding land, site work and financing. Get local builder quotes before you commit.
      </p>
    </ToolShell>
  );
}
