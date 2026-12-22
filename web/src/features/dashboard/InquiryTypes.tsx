"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { Card, CardHeader } from "@/components/ui/Card";
import { Dropdown } from "@/components/ui/Dropdown";
import { inquiriesByType } from "@/data/dashboard";

const scope = ["All branches", "Beverly Hills", "San Francisco", "Austin", "Miami"] as const;
const SCALE = 160;
const ticks = [0, 40, 80, 120, 160];

/** Pill bar chart: value inside a soft bar, change in a dark pill at its tip. */
export function InquiryTypes() {
  const [branch, setBranch] = useState<(typeof scope)[number]>("All branches");
  const [hover, setHover] = useState<string | null>(null);
  // Mock: scale numbers per branch so the filter visibly works.
  const factor = branch === "All branches" ? 1 : 0.22 + scope.indexOf(branch) * 0.06;
  const rows = inquiriesByType.map((r) => ({ ...r, value: Math.round(r.value * factor) }));
  const scale = branch === "All branches" ? SCALE : 40;
  const axis = branch === "All branches" ? ticks : [0, 10, 20, 30, 40];

  return (
    <Card className="col-span-12 flex flex-col xl:col-span-4">
      <CardHeader
        title="Inquiries by type"
        subtitle="Change vs last month"
        action={<Dropdown value={branch} options={scope} onChange={setBranch} size="sm" label="Branch" />}
      />

      <div className="relative mt-6 flex-1">
        {/* vertical grid */}
        <div className="pointer-events-none absolute inset-x-0 bottom-6 top-0 flex justify-between">
          {axis.map((t) => (
            <span key={t} className="w-px bg-line-soft" />
          ))}
        </div>

        <ul className="relative space-y-4">
          {rows.map((r) => {
            const pct = Math.min(100, (r.value / scale) * 100);
            return (
              <li key={r.type} onMouseEnter={() => setHover(r.type)} onMouseLeave={() => setHover(null)}>
                <p className="mb-1.5 text-xs text-ink-muted">{r.type}</p>
                <div className="flex h-9 items-center">
                  <div
                    className={cn(
                      "flex h-full min-w-[88px] items-center justify-between rounded-full bg-mist-50 pl-3.5 ring-1 ring-inset ring-line transition-all duration-500 ease-[var(--ease-out-soft)]",
                      hover === r.type && "bg-mist-100",
                    )}
                    style={{ width: `${pct}%` }}
                  >
                    <span className="text-[13px] font-medium text-ink-strong tabular">{r.value}</span>
                    <span
                      className={cn(
                        "flex h-full items-center rounded-full px-3 text-xs font-semibold tabular transition-colors",
                        hover === r.type ? "bg-mustard-500 text-ink-strong" : "bg-char-700 text-white",
                      )}
                    >
                      {r.change}
                    </span>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="relative mt-3 flex justify-between text-[11px] text-ink-subtle tabular">
          {axis.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
      </div>
    </Card>
  );
}
