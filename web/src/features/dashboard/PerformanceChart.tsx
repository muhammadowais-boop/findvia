"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { Card, CardHeader } from "@/components/ui/Card";
import { Segmented } from "@/components/ui/Segmented";
import { performanceRanges, propertyPerformance, type PerformanceRange } from "@/data/dashboard";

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

/* Taller plot fills the space the totals row used, so the card keeps its size. */
const H = 280;
const PAD_T = 12;
const PAD_B = 28;

const SOLD = "#DAA21F";
const RENTED = "#191B23";

/** Rounded-top bar path (flat base on the axis). */
function barPath(x: number, y: number, w: number, h: number) {
  if (h <= 0) return "";
  const r = Math.min(w / 2, h);
  return `M${x},${y + h} V${y + r} A${r},${r} 0 0 1 ${x + r},${y} H${x + w - r} A${r},${r} 0 0 1 ${x + w},${y + r} V${y + h} Z`;
}

export function PerformanceChart() {
  const [range, setRange] = useState<PerformanceRange>("12M");
  const [hover, setHover] = useState<number | null>(null);
  const [ref, width] = useWidth<HTMLDivElement>();
  const data = propertyPerformance[range];
  const n = data.labels.length;

  // Four even gridline steps on a round base (e.g. 0/5/10/15/20).
  const peak = Math.max(...data.sold, ...data.rented);
  const step = Math.max(1, Math.ceil(peak / 4 / (peak > 8 ? 5 : 1)) * (peak > 8 ? 5 : 1));
  const max = step * 4;
  const ticks = [0, 1, 2, 3, 4].map((i) => i * step);

  const plotH = H - PAD_T - PAD_B;
  const slot = width / n;
  const barW = Math.max(8, Math.min(22, slot * 0.24));
  const gap = Math.max(3, barW * 0.22);
  const groupW = barW * 2 + gap;
  const y = (v: number) => PAD_T + plotH * (1 - v / max);
  const cx = (i: number) => slot * i + slot / 2;

  const active = hover ?? n - 1;

  const onMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const i = Math.floor(((e.clientX - r.left) / r.width) * n);
    setHover(Math.max(0, Math.min(n - 1, i)));
  };

  // Tooltip floats beside the active group, flipping left near the right edge.
  const TIP_W = 164;
  const TIP_H = 92;
  const ax = cx(active);
  const tipLeft = width ? (ax + groupW / 2 + 12 + TIP_W > width ? ax - groupW / 2 - 12 - TIP_W : ax + groupW / 2 + 12) : 0;
  const tipTop = Math.max(0, Math.min(y(Math.max(data.sold[active], data.rented[active])) - 8, H - PAD_B - TIP_H));

  return (
    <Card className="col-span-12 flex flex-col xl:col-span-8">
      <CardHeader
        title="Property performance"
        subtitle={`Properties sold vs rented · ${data.caption}`}
        action={
          <Segmented
            value={range}
            options={performanceRanges}
            onChange={(r) => {
              setRange(r);
              setHover(null);
            }}
          />
        }
      />

      {/* Legend */}
      <div className="mt-5 flex items-center gap-5 text-[13px] text-ink-muted">
        {[
          { label: "Properties sold", color: SOLD },
          { label: "Properties rented", color: RENTED },
        ].map((s) => (
          <span key={s.label} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: s.color }} />
            {s.label}
          </span>
        ))}
      </div>

      {/* Chart */}
      <div className="mt-4 flex gap-3">
        <div className="flex w-6 flex-col justify-between text-right text-[11px] text-ink-subtle tabular" style={{ height: H - PAD_B, paddingTop: PAD_T - 6 }}>
          {[...ticks].reverse().map((t) => (
            <span key={t} className="-translate-y-1">
              {t}
            </span>
          ))}
        </div>
        <div ref={ref} className="relative flex-1" style={{ height: H }}>
          {width > 0 && (
            <>
              <svg width={width} height={H} className="overflow-visible" onMouseMove={onMove} onMouseLeave={() => setHover(null)} role="img" aria-label="Properties sold versus rented, grouped bar chart">
                <defs>
                  {/* Diagonal hatch for the highlighted column, as in the reference */}
                  <pattern id="hatch-sold" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(45)">
                    <rect width="7" height="7" fill={SOLD} />
                    <rect width="2.6" height="7" fill="#fff" opacity="0.55" />
                  </pattern>
                  <pattern id="hatch-rented" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(45)">
                    <rect width="7" height="7" fill={RENTED} />
                    <rect width="2.6" height="7" fill="#fff" opacity="0.38" />
                  </pattern>
                </defs>

                {ticks.map((t) => (
                  <line key={t} x1={0} x2={width} y1={y(t)} y2={y(t)} stroke={t === 0 ? "#E0E0E3" : "#EDEDEF"} strokeDasharray={t === 0 ? undefined : "3 5"} />
                ))}

                {/* Soft column band behind the active group */}
                <rect
                  x={ax - groupW / 2 - 8}
                  y={PAD_T - 4}
                  width={groupW + 16}
                  height={y(0) - PAD_T + 4}
                  rx={(groupW + 16) / 2 > 14 ? 14 : (groupW + 16) / 2}
                  fill="#F4F4F5"
                  style={{ transition: "x 200ms var(--ease-out-soft)" }}
                />

                {data.labels.map((l, i) => {
                  const on = i === active;
                  const x0 = cx(i) - groupW / 2;
                  return (
                    <g key={l} opacity={on ? 1 : hover !== null ? 0.4 : 0.9} style={{ transition: "opacity 200ms" }}>
                      <path
                        d={barPath(x0, y(data.sold[i]), barW, y(0) - y(data.sold[i]))}
                        fill={on ? "url(#hatch-sold)" : SOLD}
                        stroke={on ? SOLD : "none"}
                        strokeWidth={1.5}
                        style={{ transition: "d 500ms var(--ease-out-soft)" }}
                      />
                      <path
                        d={barPath(x0 + barW + gap, y(data.rented[i]), barW, y(0) - y(data.rented[i]))}
                        fill={on ? "url(#hatch-rented)" : RENTED}
                        stroke={on ? RENTED : "none"}
                        strokeWidth={1.5}
                        style={{ transition: "d 500ms var(--ease-out-soft)" }}
                      />
                      <text
                        x={cx(i)}
                        y={H - 6}
                        textAnchor="middle"
                        className="text-[11px]"
                        fill={on ? "#191B23" : "#85858A"}
                        fontWeight={on ? 600 : 400}
                      >
                        {l}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Tooltip — only while hovering, so it never hides bars at rest */}
              <div
                role="tooltip"
                data-arrow={tipLeft > ax ? "left" : "right"}
                className={cn(
                  "glass-tip pointer-events-none absolute transition-[left,top,opacity] duration-200 ease-[var(--ease-out-soft)]",
                  hover === null ? "opacity-0" : "opacity-100",
                )}
                style={{ left: tipLeft, top: tipTop, width: TIP_W }}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[22px] font-medium leading-7 tracking-[-0.03em] tabular">
                    {data.sold[active] + data.rented[active]}
                    <span className="ml-1 text-[13px] font-normal tracking-normal text-ink-muted">closed</span>
                  </p>
                  <span className="tip-pill">{data.labels[active]}</span>
                </div>
                <div className="mt-2 space-y-1 text-[12px]">
                  <p className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-ink">
                      <span className="h-2 w-2 rounded-[3px]" style={{ background: SOLD }} />
                      Sold
                    </span>
                    <span className="font-semibold text-ink-strong tabular">{data.sold[active]}</span>
                  </p>
                  <p className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-ink">
                      <span className="h-2 w-2 rounded-[3px]" style={{ background: RENTED }} />
                      Rented
                    </span>
                    <span className="font-semibold text-ink-strong tabular">{data.rented[active]}</span>
                  </p>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </Card>
  );
}
