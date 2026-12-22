"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { Card } from "@/components/ui/Card";
import { ArrowButton } from "@/components/ui/ArrowButton";
import { listingEngagement as d } from "@/data/dashboard";

/* Segment colours: the valuable outcome gets the mustard accent, then charcoal, then neutral. */
const TONE: Record<string, { bar: string; dot: string }> = {
  acted: { bar: "bg-mustard-500", dot: "bg-mustard-500" },
  viewed: { bar: "bg-char-700", dot: "bg-char-700" },
  none: { bar: "bg-mist-200", dot: "bg-char-300" },
};

const PITCH = 6; // tick width 3px + gap 3px

/* One shared grid for all three metric blocks: same top, same dot height, same gap to the bars. */
const VALUE_H = 24; // 20px value line
const LABEL_H = 18; // 13px label line
const TO_BAR = 18; // space between label and bars, bridged by the connector
const LABELS_H = VALUE_H + 2 + LABEL_H + TO_BAR;
const LABEL_GAP = 12; // text starts this far right of its connector
const DOT = 7;

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

/** Split `total` ticks across values by largest remainder, so tick counts stay proportional. */
function allocate(values: number[], total: number) {
  const sum = values.reduce((a, b) => a + b, 0);
  const raw = values.map((v) => (v / sum) * total);
  const out = raw.map((r) => Math.max(1, Math.floor(r)));
  let left = total - out.reduce((a, b) => a + b, 0);
  const order = raw.map((r, i) => [r - Math.floor(r), i] as const).sort((a, b) => b[0] - a[0]);
  for (let k = 0; left > 0; k = (k + 1) % order.length, left--) out[order[k][1]]++;
  return out;
}

export function ListingEngagement() {
  const [hover, setHover] = useState<string | null>(null);
  const [ref, width] = useWidth<HTMLDivElement>();

  const ticks = Math.max(0, Math.floor((width + 3) / PITCH));
  const counts = ticks ? allocate(d.outcomes.map((o) => o.value), ticks) : d.outcomes.map(() => 0);
  const starts = counts.map((_, i) => counts.slice(0, i).reduce((a, b) => a + b, 0) * PITCH);
  // On narrow cards the anchored labels would collide, so they become an aligned legend row.
  const compact = width > 0 && width < 520;

  return (
    <Card className="col-span-12 flex min-h-[321px] flex-col lg:col-span-7">
      <div className="flex items-start justify-between">
        <h2 className="text-[17px] font-medium leading-6 tracking-[-0.015em] text-ink-strong">Listing engagement overview</h2>
        <ArrowButton label="Open engagement report" />
      </div>

      {/* Primary metric */}
      <p className="-mt-1 flex flex-wrap items-baseline gap-x-3">
        <span className="text-[40px] font-medium leading-[44px] tracking-[-0.04em] text-ink-strong tabular">{d.impressions.toLocaleString()}</span>
        <span className="text-[14px] text-ink-muted">Total impressions · {d.period}</span>
      </p>

      {/* Segmented tick bar with labelled outcomes */}
      <div ref={ref} className="relative mt-5 flex flex-1 flex-col" onMouseLeave={() => setHover(null)}>
        {compact && (
          <div className="mb-3 grid grid-cols-3 gap-2">
            {d.outcomes.map((o) => (
              <div key={o.key} onMouseEnter={() => setHover(o.key)} className={cn("min-w-0 transition-opacity duration-200", hover && hover !== o.key && "opacity-35")}>
                <p className="flex items-center gap-1.5 text-[17px] font-medium tracking-[-0.02em] text-ink-strong tabular">
                  <span className={cn("h-[7px] w-[7px] shrink-0 rounded-full", TONE[o.key].dot)} />
                  {o.value.toLocaleString()}
                </p>
                <p className="truncate pl-[13px] text-[12px] text-ink-muted">{o.label}</p>
              </div>
            ))}
          </div>
        )}
        <div className={cn("relative shrink-0", compact && "hidden")} style={{ height: LABELS_H }}>
          {width > 0 &&
            d.outcomes.map((o, i) => {
              const x = starts[i] + 1.5; // centre of the segment's first tick
              return (
                <div
                  key={o.key}
                  onMouseEnter={() => setHover(o.key)}
                  className={cn("absolute inset-y-0 transition-opacity duration-200", hover && hover !== o.key && "opacity-35")}
                  style={{ left: x }}
                >
                  {/* Dot centred on the value line; connector runs straight down to the segment */}
                  <span
                    className={cn("absolute rounded-full", TONE[o.key].dot)}
                    style={{ width: DOT, height: DOT, left: -DOT / 2, top: VALUE_H / 2 - DOT / 2 }}
                  />
                  <span
                    className="absolute w-0 border-l border-dashed border-char-300"
                    style={{ left: -0.5, top: VALUE_H / 2 + DOT / 2 + 3, bottom: 0 }}
                  />
                  {/* Value + label */}
                  <div className="absolute top-0 whitespace-nowrap" style={{ left: LABEL_GAP }}>
                    <p className="text-[20px] font-medium tracking-[-0.02em] text-ink-strong tabular" style={{ lineHeight: `${VALUE_H}px` }}>
                      {o.value.toLocaleString()}
                    </p>
                    <p className="mt-0.5 text-[13px] text-ink-muted" style={{ lineHeight: `${LABEL_H}px` }}>
                      {o.label}
                    </p>
                  </div>
                </div>
              );
            })}
        </div>

        {/* Ticks */}
        <div className="flex min-h-[48px] flex-1 items-stretch gap-[3px]" role="img" aria-label={d.outcomes.map((o) => `${o.label} ${o.value.toLocaleString()}`).join(", ")}>
          {d.outcomes.map((o, i) =>
            Array.from({ length: counts[i] }, (_, t) => (
              <span
                key={`${o.key}-${t}`}
                onMouseEnter={() => setHover(o.key)}
                className={cn(
                  "w-[3px] shrink-0 rounded-full transition-opacity duration-200",
                  TONE[o.key].bar,
                  hover && hover !== o.key && "opacity-30",
                )}
              />
            )),
          )}
        </div>
      </div>
    </Card>
  );
}
