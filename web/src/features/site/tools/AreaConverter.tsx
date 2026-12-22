"use client";

import { useState } from "react";
import { ArrowRight, ArrowSwapHorizontal } from "iconsax-react";
import { cn } from "@/lib/cn";
import { ToolLabel, ToolShell } from "./ToolShell";

/** Square feet per unit. */
const UNITS = [
  { id: "sqft", name: "Square feet", short: "sq ft", f: 1 },
  { id: "sqm", name: "Square meters", short: "sq m", f: 10.7639104 },
  { id: "sqyd", name: "Square yards", short: "sq yd", f: 9 },
  { id: "acre", name: "Acres", short: "acres", f: 43_560 },
  { id: "ha", name: "Hectares", short: "ha", f: 107_639.104 },
  { id: "sqmi", name: "Square miles", short: "sq mi", f: 27_878_400 },
] as const;
type UnitId = (typeof UNITS)[number]["id"];
const unit = (id: UnitId) => UNITS.find((u) => u.id === id)!;

const QUICK: [UnitId, UnitId][] = [
  ["sqft", "sqm"],
  ["sqm", "sqft"],
  ["acre", "sqft"],
  ["acre", "ha"],
  ["sqyd", "sqft"],
];

/** Readable number: up to 4 significant decimals, thousands separators. */
const fmt = (n: number) => {
  if (!Number.isFinite(n)) return "";
  const abs = Math.abs(n);
  const digits = abs >= 1000 ? 0 : abs >= 1 ? 2 : abs >= 0.01 ? 4 : 6;
  return n.toLocaleString("en-US", { maximumFractionDigits: digits });
};

function UnitBox({ value, onValue, u, onUnit, readOnly, label }: { value: string; onValue?: (v: string) => void; u: UnitId; onUnit: (u: UnitId) => void; readOnly?: boolean; label: string }) {
  return (
    <div className="overflow-hidden rounded-[16px] ring-1 ring-inset ring-line focus-within:ring-2 focus-within:ring-char-700">
      <input
        aria-label={label}
        inputMode="decimal"
        value={value}
        readOnly={readOnly}
        onChange={(e) => onValue?.(e.target.value.replace(/[^0-9.]/g, ""))}
        className={cn("h-16 w-full bg-white px-4 text-[24px] font-medium tracking-[-0.02em] text-ink-strong tabular outline-none", readOnly && "bg-mist-50/60")}
      />
      <select
        aria-label={`${label} unit`}
        value={u}
        onChange={(e) => onUnit(e.target.value as UnitId)}
        className="h-12 w-full cursor-pointer border-t border-line-soft bg-mist-50 px-4 text-[15px] text-ink-strong outline-none"
      >
        {UNITS.map((x) => (
          <option key={x.id} value={x.id}>
            {x.name}
          </option>
        ))}
      </select>
    </div>
  );
}

export function AreaConverter() {
  const [value, setValue] = useState("2500");
  const [from, setFrom] = useState<UnitId>("sqft");
  const [to, setTo] = useState<UnitId>("sqm");
  const n = Number(value);
  const sqft = n * unit(from).f;
  const result = sqft / unit(to).f;

  return (
    <ToolShell
      slug="area-converter"
      title="Area Unit Converter"
      subtitle="A quick way to convert and compare the units used for home, lot and land sizes."
      below={
        <div className="mx-auto max-w-[880px]">
          <h2 className="text-[20px] font-medium tracking-[-0.02em] text-ink-strong">
            {fmt(n)} {unit(from).short} in every unit
          </h2>
          <div className="mt-4 overflow-hidden rounded-[20px] bg-white ring-1 ring-inset ring-line-soft">
            {UNITS.map((u, i) => (
              <div key={u.id} className={cn("flex items-center justify-between gap-4 px-5 py-3.5 text-[15px]", i && "border-t border-line-soft", u.id === from && "bg-ivory")}>
                <span className="text-ink-muted">{u.name}</span>
                <span className="font-medium text-ink-strong tabular">
                  {fmt(sqft / u.f)} <span className="font-normal text-ink-muted">{u.short}</span>
                </span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[13px] text-ink-muted">1 acre = 43,560 sq ft · 1 sq m = 10.764 sq ft · 1 hectare = 2.471 acres</p>
        </div>
      }
    >
      <ToolLabel>Convert</ToolLabel>
      <div className="mt-3 grid grid-cols-1 items-center gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <UnitBox label="From" value={value} onValue={setValue} u={from} onUnit={setFrom} />
        <button
          type="button"
          aria-label="Swap units"
          onClick={() => {
            setFrom(to);
            setTo(from);
            setValue(result ? String(Number(result.toPrecision(8))) : value);
          }}
          className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-char-700 text-white transition-transform hover:rotate-180 cursor-pointer"
        >
          <ArrowSwapHorizontal size={18} color="currentColor" />
        </button>
        <UnitBox label="To" value={fmt(result)} u={to} onUnit={setTo} readOnly />
      </div>

      <div className="mt-7">
        <ToolLabel>Quick conversions</ToolLabel>
        <div className="mt-3 flex flex-wrap gap-2">
          {QUICK.map(([a, b]) => {
            const on = from === a && to === b;
            return (
              <button
                key={a + b}
                type="button"
                onClick={() => {
                  setFrom(a);
                  setTo(b);
                }}
                className={cn(
                  "inline-flex h-10 items-center gap-2 rounded-full px-4 text-[14px] ring-1 ring-inset transition-colors cursor-pointer",
                  on ? "bg-ivory font-medium text-ink-strong ring-mustard-500" : "bg-white text-ink ring-line hover:bg-mist-50",
                )}
              >
                {unit(a).short}
                <ArrowRight size={14} color="currentColor" className="text-mustard-600" />
                {unit(b).short}
              </button>
            );
          })}
        </div>
      </div>
    </ToolShell>
  );
}
