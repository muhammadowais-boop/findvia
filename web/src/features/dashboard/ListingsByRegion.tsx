"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { Card } from "@/components/ui/Card";
import { Segmented } from "@/components/ui/Segmented";
import { listingDeals, listingsByRegion, type ListingDeal } from "@/data/dashboard";

/* Mustard leads, charcoal follows, then complementary neutrals. Fixed per region so colours don't jump between tabs. */
const COLOR: Record<string, string> = {
  California: "#DAA21F",
  Texas: "#26282F",
  Florida: "#ECCB7A",
  "New York": "#85858A",
  Others: "#D6D6DA",
};

const SIZE = 196;
const STROKE = 24;
const R = (SIZE - STROKE) / 2;
const C = SIZE / 2;
const GAP_DEG = 3; // visual gap between segments (plus room for the round caps)

const rad = (deg: number) => ((deg - 90) * Math.PI) / 180;
const pt = (deg: number, r = R) => [C + r * Math.cos(rad(deg)), C + r * Math.sin(rad(deg))] as const;

function arc(start: number, end: number) {
  const [x1, y1] = pt(start);
  const [x2, y2] = pt(end);
  return `M${x1},${y1} A${R},${R} 0 ${end - start > 180 ? 1 : 0} 1 ${x2},${y2}`;
}

export function ListingsByRegion() {
  const [deal, setDeal] = useState<ListingDeal>("For sale");
  const [hover, setHover] = useState<string | null>(null);

  const rows = listingsByRegion[deal];
  const total = rows.reduce((a, r) => a + r.count, 0);
  const pct = (n: number) => Math.round((n / total) * 100);

  // Round caps extend each stroke by half its width at both ends — trim the arc so gaps stay visible.
  const capDeg = ((STROKE / 2) / (2 * Math.PI * R)) * 360;
  let cursor = 0;
  const segs = rows.map((r) => {
    const sweep = (r.count / total) * 360;
    const s = { ...r, start: cursor, end: cursor + sweep, mid: cursor + sweep / 2 };
    cursor += sweep;
    return s;
  });

  const hovered = segs.find((s) => s.region === hover);
  const tipPos = hovered ? pt(hovered.mid, R + STROKE / 2 + 6) : null;

  return (
    <Card className="flex flex-1 flex-col">
      <h2 className="text-[17px] font-medium leading-6 tracking-[-0.015em] text-ink-strong">Property listings by region</h2>

      <Segmented
        value={deal}
        options={listingDeals}
        onChange={(d) => {
          setDeal(d);
          setHover(null);
        }}
        className="mt-4 w-full [&>button]:flex-1"
      />

      {/* Donut */}
      <div className="flex flex-1 items-center justify-center py-3">
        <div className="relative" style={{ width: SIZE, height: SIZE }} onMouseLeave={() => setHover(null)}>
          <svg width={SIZE} height={SIZE} role="img" aria-label={`${deal} listings by region: ${rows.map((r) => `${r.region} ${r.count}`).join(", ")}`}>
            <circle cx={C} cy={C} r={R} fill="none" stroke="#F4F4F5" strokeWidth={STROKE} />
            {segs.map((s) => {
              const a = s.start + GAP_DEG / 2 + capDeg;
              const b = s.end - GAP_DEG / 2 - capDeg;
              if (b <= a) return null;
              const on = hover === s.region;
              return (
                <path
                  key={s.region}
                  d={arc(a, b)}
                  fill="none"
                  stroke={COLOR[s.region]}
                  strokeWidth={on ? STROKE + 6 : STROKE}
                  strokeLinecap="round"
                  opacity={hover && !on ? 0.35 : 1}
                  onMouseEnter={() => setHover(s.region)}
                  className="cursor-pointer"
                  style={{ transition: "opacity 200ms, stroke-width 200ms var(--ease-out-soft)" }}
                />
              );
            })}
          </svg>

          {/* Centre total */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <p className="text-[34px] font-medium leading-10 tracking-[-0.035em] text-ink-strong tabular">{total}</p>
            <p className="text-[12px] text-ink-muted">{deal === "For sale" ? "Listings for sale" : "Listings for rent"}</p>
          </div>

          {/* Tooltip */}
          {hovered && tipPos && (
            <div
              role="tooltip"
              data-arrow={tipPos[0] < C ? "right" : "left"}
              className={cn("glass-tip animate-pop-in pointer-events-none absolute z-10 whitespace-nowrap", tipPos[0] < C ? "-translate-x-[calc(100%+6px)]" : "translate-x-[6px]", "-translate-y-1/2")}
              style={{ left: tipPos[0], top: tipPos[1] }}
            >
              <div className="flex items-center gap-2.5">
                <p className="text-[22px] font-medium leading-7 tracking-[-0.03em] tabular">
                  {hovered.count}
                  <span className="ml-1 text-[13px] font-normal tracking-normal text-ink-muted">listings</span>
                </p>
                <span className="tip-pill tabular">{pct(hovered.count)}%</span>
              </div>
              <p className="mt-0.5 flex items-center gap-1.5 text-[12px] text-ink-muted">
                <span className="h-2 w-2 rounded-full" style={{ background: COLOR[hovered.region] }} />
                {hovered.region}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Regional breakdown */}
      <ul className="divide-y divide-line-soft border-t border-line-soft" onMouseLeave={() => setHover(null)}>
        {segs.map((s) => (
          <li
            key={s.region}
            onMouseEnter={() => setHover(s.region)}
            className={cn(
              "flex items-center gap-2.5 py-2 text-[13px] transition-opacity duration-200",
              hover && hover !== s.region && "opacity-45",
            )}
          >
            <span className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ background: COLOR[s.region] }} />
            <span className="flex-1 text-ink">{s.region}</span>
            <span className="w-8 text-right font-medium text-ink-strong tabular">{s.count}</span>
            <span className="w-10 text-right text-ink-muted tabular">{pct(s.count)}%</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
