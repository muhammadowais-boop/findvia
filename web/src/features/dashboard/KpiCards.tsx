"use client";

import { useState } from "react";
import { ArrowUp } from "iconsax-react";
import { cn } from "@/lib/cn";
import { Card, Figure } from "@/components/ui/Card";
import { ArrowButton } from "@/components/ui/ArrowButton";
import { kpis, type Kpi } from "@/data/dashboard";

/** Barcode-style bar chart: thin daily bars, recent days emphasised. */
function BarCode({ bars, highlight, accent }: { bars: number[]; highlight: number; accent?: boolean }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...bars);
  return (
    <div className="mb-1 hidden h-[56px] shrink-0 items-end gap-[2.5px] sm:flex" onMouseLeave={() => setHover(null)} aria-hidden>
      {bars.map((v, i) => {
        const strong = i >= bars.length - highlight;
        return (
          <span
            key={i}
            onMouseEnter={() => setHover(i)}
            className={cn(
              "w-[2px] rounded-full transition-all duration-200",
              hover === i ? (accent ? "bg-mustard-500" : "bg-char-700") : strong ? (accent ? "bg-mustard-500" : "bg-ink-strong") : "bg-mist-200",
            )}
            style={{ height: `${Math.max(14, (v / max) * 100) * (strong ? 1 : 0.62)}%` }}
          />
        );
      })}
    </div>
  );
}

function KpiCard({ k }: { k: Kpi }) {
  return (
    <Card as="article" className="group flex h-[204px] flex-col justify-between max-sm:h-auto max-sm:min-h-[150px] max-sm:gap-4 max-sm:p-4 transition-shadow duration-300 hover:shadow-[var(--shadow-lift)]">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-[15px] font-medium leading-6 text-ink-strong">{k.label}</h3>
        <ArrowButton label={`Open ${k.label}`} />
      </div>
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <span
            className={cn(
              "inline-flex items-center gap-0.5 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold tabular",
              k.trend === "up" ? "bg-success-soft text-success" : "bg-mist-100 text-ink",
            )}
          >
            {k.trend === "up" && <ArrowUp size={10} color="currentColor" />}
            {k.delta}
          </span>
          <Figure value={k.value} unit={k.unit} className="mt-2.5 text-[34px] leading-[38px]" />
        </div>
        <BarCode bars={k.bars.slice(-20)} highlight={k.highlight} accent={k.id === "inquiries"} />
      </div>
    </Card>
  );
}

export function KpiCards() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-[var(--spacing-gap)] xl:grid-cols-4">
      {kpis.map((k) => (
        <KpiCard key={k.id} k={k} />
      ))}
    </div>
  );
}
