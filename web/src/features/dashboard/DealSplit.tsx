"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { Card, Figure } from "@/components/ui/Card";
import { ArrowButton } from "@/components/ui/ArrowButton";
import { dealSplit } from "@/data/dashboard";

/** Sold vs rented deal value, against the monthly target (hatched = remaining). */
export function DealSplit() {
  const [hover, setHover] = useState<"sold" | "rented" | null>(null);
  const d = dealSplit;
  const cols = [
    { key: "sold" as const, ...d.sold },
    { key: "rented" as const, ...d.rented },
  ];

  return (
    <Card className="col-span-12 flex flex-col lg:col-span-7">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-[17px] font-medium leading-6 tracking-[-0.015em] text-ink-strong">Closed deal value</h2>
          <p className="mt-0.5 text-[13px] text-ink-muted">
            {d.month} · {d.reached}% of {d.target} target
          </p>
        </div>
        <ArrowButton label="Open deal report" />
      </div>

      <div className="mt-6 grid grid-cols-2">
        {cols.map((c) => (
          <div
            key={c.key}
            onMouseEnter={() => setHover(c.key)}
            onMouseLeave={() => setHover(null)}
            className={cn("border-l border-line pl-4 transition-opacity duration-200", hover && hover !== c.key && "opacity-45")}
          >
            <p className="text-[13px] text-ink">{c.label}</p>
            <Figure prefix="$" value={c.value} className="mt-1 [&>span:first-child]:mr-0.5" />
            <p className="mt-0.5 text-xs text-ink-muted tabular">{c.deals} deals closed</p>
          </div>
        ))}
      </div>

      {/* Split bar */}
      <div className="mt-6 flex h-[30px] gap-1">
        <div
          onMouseEnter={() => setHover("sold")}
          onMouseLeave={() => setHover(null)}
          className={cn("rounded-full bg-char-700 transition-all duration-300", hover === "rented" && "opacity-40")}
          style={{ width: `${d.soldShare * 100}%` }}
        />
        <div
          onMouseEnter={() => setHover("rented")}
          onMouseLeave={() => setHover(null)}
          className={cn("rounded-full bg-mustard-500 transition-all duration-300", hover === "sold" && "opacity-40")}
          style={{ width: `${d.rentedShare * 100}%` }}
        />
        <div
          className="flex-1 rounded-full"
          style={{ backgroundImage: "repeating-linear-gradient(-60deg, #E0E0E3 0 1.5px, transparent 1.5px 7px)" }}
          title="Remaining to target"
        />
      </div>

      <div className="mt-auto grid grid-cols-3 gap-4 border-t border-line-soft pt-5">
        {d.stats.map((s) => (
          <div key={s.label}>
            <p className="text-xs text-ink-muted">{s.label}</p>
            <p className="mt-1 text-[17px] font-medium tracking-[-0.01em] text-ink-strong tabular">{s.value}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}

