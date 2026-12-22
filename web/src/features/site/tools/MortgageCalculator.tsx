"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, InfoCircle } from "iconsax-react";
import { cn } from "@/lib/cn";
import { ToolLabel, ToolShell } from "./ToolShell";
import { usd } from "./tools";

const TERMS = [15, 20, 30] as const;

/** A labelled number field with a slider under it (same pattern as the reference calculators). */
function SliderField({
  label,
  prefix,
  suffix,
  value,
  min,
  max,
  step,
  onChange,
  hint,
}: {
  label: string;
  prefix?: string;
  suffix?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="flex items-center justify-between gap-3">
        <ToolLabel>{label}</ToolLabel>
        {hint && <span className="text-[13px] text-ink-muted tabular">{hint}</span>}
      </span>
      <span className="mt-1.5 flex h-12 items-center gap-2 rounded-[12px] bg-mist-50 px-3.5 ring-1 ring-inset ring-line focus-within:ring-2 focus-within:ring-char-700">
        {prefix && <span className="text-[15px] text-ink-muted">{prefix}</span>}
        <input
          type="number"
          inputMode="decimal"
          value={Number.isFinite(value) ? value : ""}
          min={min}
          max={max}
          step={step}
          onChange={(e) => onChange(Math.min(max, Math.max(min, Number(e.target.value) || 0)))}
          className="min-w-0 flex-1 bg-transparent text-[16px] font-medium text-ink-strong tabular outline-none"
        />
        {suffix && <span className="text-[14px] text-ink-muted">{suffix}</span>}
      </span>
      <input
        type="range"
        aria-label={`${label} slider`}
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => onChange(Number(e.target.value))}
        className="tool-range mt-4 w-full cursor-pointer"
        style={{ "--p": `${((value - min) / (max - min)) * 100}%` } as React.CSSProperties}
      />
    </label>
  );
}

export function MortgageCalculator() {
  const params = useSearchParams();
  const initialPrice = Number(params.get("price")) || 850_000;
  const [price, setPrice] = useState(Math.min(10_000_000, Math.max(50_000, initialPrice)));
  const [downPct, setDownPct] = useState(20);
  const [rate, setRate] = useState(6.75);
  const [term, setTerm] = useState<(typeof TERMS)[number]>(30);
  const [taxPct, setTaxPct] = useState(1.1);
  const [insurance, setInsurance] = useState(1_800);
  const [hoa, setHoa] = useState(0);

  const r = useMemo(() => {
    const down = (price * downPct) / 100;
    const loan = Math.max(0, price - down);
    const n = term * 12;
    const i = rate / 100 / 12;
    const pi = loan === 0 ? 0 : i === 0 ? loan / n : (loan * i) / (1 - (1 + i) ** -n);
    const tax = (price * taxPct) / 100 / 12;
    const ins = insurance / 12;
    const total = pi + tax + ins + hoa;
    return { down, loan, pi, tax, ins, hoa, total, interest: pi * n - loan };
  }, [price, downPct, rate, term, taxPct, insurance, hoa]);

  const parts = [
    { label: "Principal & interest", value: r.pi, color: "#DAA21F" },
    { label: "Property tax", value: r.tax, color: "#191B23" },
    { label: "Home insurance", value: r.ins, color: "#85858A" },
    { label: "HOA fees", value: r.hoa, color: "#E8D5A6" },
  ];

  return (
    <ToolShell
      slug="mortgage-calculator"
      title="Mortgage Calculator"
      subtitle="See what a home really costs each month: principal and interest, property tax, insurance and HOA fees."
      width="max-w-[1120px]"
      below={
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            { t: "How much should I put down?", d: "20% avoids private mortgage insurance on most conventional loans. FHA loans allow as little as 3.5% down." },
            { t: "What's included in the payment?", d: "Your lender usually collects property tax and home insurance in escrow along with principal and interest. HOA dues are paid separately." },
            { t: "Fixed or adjustable?", d: "A 30-year fixed keeps the payment steady. A 15-year term costs more each month but saves a large share of the interest." },
          ].map((c) => (
            <div key={c.t} className="rounded-[20px] bg-white p-5 ring-1 ring-inset ring-line-soft">
              <p className="text-[16px] font-medium tracking-[-0.015em] text-ink-strong">{c.t}</p>
              <p className="mt-2 text-[14px] leading-6 text-ink-muted">{c.d}</p>
            </div>
          ))}
        </div>
      }
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        {/* Inputs */}
        <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <SliderField label="Home price" prefix="$" value={price} min={50_000} max={10_000_000} step={5_000} onChange={setPrice} hint={usd(price, true)} />
          </div>
          <SliderField label="Down payment" suffix="%" value={downPct} min={0} max={100} step={1} onChange={setDownPct} hint={usd(r.down)} />
          <SliderField label="Interest rate" suffix="%" value={rate} min={0} max={15} step={0.05} onChange={setRate} hint="APR" />
          <div>
            <ToolLabel>Loan term</ToolLabel>
            <div role="tablist" className="mt-1.5 grid h-12 grid-cols-3 gap-1 rounded-[12px] bg-mist-50 p-1 ring-1 ring-inset ring-line">
              {TERMS.map((t) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={term === t}
                  onClick={() => setTerm(t)}
                  className={cn("rounded-[9px] text-[14px] font-medium transition-colors cursor-pointer", term === t ? "bg-white text-ink-strong shadow-[0_2px_8px_-4px_rgba(25,27,35,0.35)]" : "text-ink-muted hover:text-ink-strong")}
                >
                  {t} yr
                </button>
              ))}
            </div>
          </div>
          <SliderField label="Property tax" suffix="% / yr" value={taxPct} min={0} max={4} step={0.05} onChange={setTaxPct} hint={`${usd(r.tax * 12)} / yr`} />
          <SliderField label="Home insurance" prefix="$" suffix="/ yr" value={insurance} min={0} max={20_000} step={100} onChange={setInsurance} />
          <SliderField label="HOA fees" prefix="$" suffix="/ mo" value={hoa} min={0} max={3_000} step={10} onChange={setHoa} />
        </div>

        {/* Result */}
        <div className="flex flex-col rounded-[20px] bg-ivory p-5 ring-1 ring-inset ring-mustard-100 sm:p-6">
          <ToolLabel>Estimated monthly payment</ToolLabel>
          <p className="mt-1 text-[44px] font-medium leading-none tracking-[-0.04em] text-ink-strong tabular">
            {usd(r.total)}
            <span className="ml-1 text-[16px] font-normal tracking-normal text-ink-muted">/mo</span>
          </p>
          {/* Breakdown bar */}
          <div className="mt-5 flex h-3 overflow-hidden rounded-full bg-white" aria-hidden>
            {parts.map((p) => (
              <span key={p.label} style={{ width: `${r.total ? (p.value / r.total) * 100 : 0}%`, background: p.color }} />
            ))}
          </div>
          <ul className="mt-4 space-y-2.5">
            {parts.map((p) => (
              <li key={p.label} className="flex items-center gap-2.5 text-[14px]">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: p.color }} />
                <span className="text-ink-muted">{p.label}</span>
                <span className="ml-auto font-medium text-ink-strong tabular">{usd(p.value)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-5 grid grid-cols-3 gap-2 border-t border-mustard-100 pt-4">
            {[
              ["Loan amount", usd(r.loan, true)],
              ["Total interest", usd(r.interest, true)],
              ["Total cost", usd(r.loan + r.interest + r.down, true)],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-[12px] text-ink-muted">{k}</dt>
                <dd className="mt-0.5 text-[15px] font-medium text-ink-strong tabular">{v}</dd>
              </div>
            ))}
          </dl>
          <Link
            href={`/properties?deal=Buy`}
            className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-char-700 px-5 text-[14px] font-medium text-white transition-colors hover:bg-char-950"
          >
            Browse homes in your budget
            <ArrowRight size={16} color="currentColor" />
          </Link>
          <p className="mt-3 flex items-start gap-1.5 text-[12px] leading-5 text-ink-muted">
            <InfoCircle size={14} color="currentColor" className="mt-0.5 shrink-0" />
            Estimates only. Your rate and costs depend on your lender, credit and location.
          </p>
        </div>
      </div>
    </ToolShell>
  );
}
