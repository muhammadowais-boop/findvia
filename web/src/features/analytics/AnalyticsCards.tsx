"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowRight2, Location } from "iconsax-react";
import { cn } from "@/lib/cn";
import { Card, CardHeader, Figure } from "@/components/ui/Card";
import { Segmented } from "@/components/ui/Segmented";
import { Button } from "@/components/ui/Button";
import { PropertyImage } from "@/components/ui/PropertyImage";
import { branchPerformance, dayMonths, daysOnMarket, engagementFunnel } from "@/data/analytics";
import { useAppData } from "@/store/AppData";

const pct = (n: number, d = 1) => `${(n * 100).toFixed(d)}%`;

/* ------------------------------------------------------------------ Customer engagement */

/**
 * Funnel as four stages. Each stage's bar shows its share of the previous stage, so the
 * proportions stay honest even though deals are 0.05% of impressions.
 */
export function CustomerEngagement() {
  const [hover, setHover] = useState<number | null>(null);
  const s = engagementFunnel;
  const n = s.length;

  // The steps span 48,600 → 23, so linear heights would make the last stages invisible.
  // Heights follow a log scale (labelled below the chart); every number shown is the exact value.
  const maxLog = Math.log10(s[0].value);
  const h = s.map((st) => 24 + 76 * (Math.log10(st.value) / maxLog)); // % of the band height
  const tail = h[n - 1] * 0.55; // last stage tapers to a point, like the reference
  const FILL = ["#E6E6E9", "#B9BABF", "#DAA21F", "#191B23"];
  const INK = ["text-ink-strong", "text-ink-strong", "text-char-950", "text-white"];

  const overall = s[n - 1].value / s[0].value;
  const viewToInquiry = s[2].value / s[1].value;

  return (
    <Card className="col-span-12 flex flex-col min-[1360px]:col-span-7">
      <CardHeader title="Customer engagement" subtitle="From listing impressions to closed deals · December 2026" />

      <div className="relative mt-6" onMouseLeave={() => setHover(null)}>
        {/* Column guides */}
        <div className="pointer-events-none absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
          {s.map((st, i) => (
            <span key={st.key} className={cn("h-full", i && "border-l border-line-soft")} />
          ))}
        </div>

        {/* Stage labels */}
        <div className="relative grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
          {s.map((st, i) => (
            <div key={st.key} className={cn("px-3 pb-4 transition-opacity duration-200", hover !== null && hover !== i && "opacity-40")}>
              <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-ink-muted">{st.label}</p>
              <p className="mt-0.5 hidden truncate text-[11.5px] text-ink-subtle md:block">{st.hint}</p>
            </div>
          ))}
        </div>

        {/* Funnel band */}
        <div className="relative h-[150px] sm:h-[170px]">
          <FunnelShape heights={s.map((_, i) => [h[i], i < n - 1 ? h[i + 1] : tail])} fills={FILL} hover={hover} />
          <div className="relative grid h-full" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
            {s.map((st, i) => (
              <button
                key={st.key}
                type="button"
                onMouseEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                aria-label={`${st.label}: ${st.value.toLocaleString()}`}
                className={cn("flex items-center px-3 transition-opacity duration-200 cursor-default", hover !== null && hover !== i && "opacity-40")}
              >
                <span className={cn("text-[22px] font-medium tracking-[-0.03em] tabular sm:text-[26px]", INK[i])}>{st.value.toLocaleString()}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Step conversion */}
        <div className="relative grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
          {s.map((st, i) => {
            const share = i ? st.value / s[i - 1].value : null;
            return (
              <div key={st.key} className={cn("px-3 pt-4 transition-opacity duration-200", hover !== null && hover !== i && "opacity-40")}>
                {share === null ? (
                  <p className="text-[11.5px] text-ink-subtle">Top of funnel</p>
                ) : (
                  <>
                    <p className="text-[17px] font-medium tracking-[-0.02em] text-ink-strong tabular">{pct(share, share < 0.1 ? 2 : 1)}</p>
                    <p className="text-[11.5px] text-ink-muted">of {s[i - 1].label.toLowerCase()}</p>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line-soft pt-4 text-[13px]">
        <span className="flex items-baseline gap-2">
          <span className="text-[20px] font-medium tracking-[-0.02em] text-mustard-600 tabular">{pct(overall, 2)}</span>
          <span className="text-ink-strong">overall conversion</span>
        </span>
        <span className="text-ink-muted tabular">
          <span className="font-medium text-ink-strong">{pct(viewToInquiry, 2)}</span> view-to-inquiry ratio
        </span>
        <span className="ml-auto text-[11.5px] text-ink-subtle">Funnel height on a log scale</span>
      </div>
    </Card>
  );
}

/** Rounded corners for a polygon given in pixels. */
function roundedPath(pts: [number, number][], r: number) {
  const n = pts.length;
  let d = "";
  for (let i = 0; i < n; i++) {
    const [px, py] = pts[(i - 1 + n) % n];
    const [cx, cy] = pts[i];
    const [nx, ny] = pts[(i + 1) % n];
    const l1 = Math.hypot(cx - px, cy - py);
    const l2 = Math.hypot(nx - cx, ny - cy);
    const k = Math.min(r, l1 / 2, l2 / 2);
    const ax = cx + ((px - cx) / l1) * k;
    const ay = cy + ((py - cy) / l1) * k;
    const bx = cx + ((nx - cx) / l2) * k;
    const by = cy + ((ny - cy) / l2) * k;
    d += `${i ? "L" : "M"}${ax},${ay} Q${cx},${cy} ${bx},${by} `;
  }
  return d + "Z";
}

/**
 * Funnel stages drawn in real pixels (measured), so corner radii stay circular at any width.
 * `heights` holds each stage's [start, end] height as a % of the band.
 */
function FunnelShape({ heights, fills, hover }: { heights: [number, number][]; fills: string[]; hover: number | null }) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const GAP = 3;
  const R = 12;
  const n = heights.length;
  const sw = size.w / n;
  const mid = size.h / 2;

  return (
    <div ref={ref} className="absolute inset-0" aria-hidden>
      {size.w > 0 && (
        <svg width={size.w} height={size.h} className="block">
          {heights.map(([a, b], i) => {
            const x0 = i * sw + (i ? GAP / 2 : 0);
            const x1 = (i + 1) * sw - (i < n - 1 ? GAP / 2 : 0);
            const ha = (a / 100) * size.h / 2;
            const hb = (b / 100) * size.h / 2;
            return (
              <path
                key={i}
                d={roundedPath([[x0, mid - ha], [x1, mid - hb], [x1, mid + hb], [x0, mid + ha]], R)}
                fill={fills[i]}
                opacity={hover !== null && hover !== i ? 0.35 : 1}
                style={{ transition: "opacity 200ms" }}
              />
            );
          })}
        </svg>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ Branch performance */

const BRANCH_METRICS = ["Deal value", "Deals"] as const;

export function BranchPerformance() {
  const [metric, setMetric] = useState<(typeof BRANCH_METRICS)[number]>("Deal value");
  const [hover, setHover] = useState<string | null>(null);
  const get = (b: (typeof branchPerformance)[number]) => (metric === "Deals" ? b.deals : b.value);
  const ranked = [...branchPerformance].sort((a, b) => get(b) - get(a));
  const total = ranked.reduce((a, b) => a + get(b), 0);
  const max = get(ranked[0]);
  const fmt = (b: (typeof branchPerformance)[number]) => (metric === "Deals" ? `${b.deals}` : `$${b.value}M`);

  return (
    <Card className="col-span-12 flex flex-col min-[1360px]:col-span-5">
      <CardHeader
        title="Branch performance"
        subtitle={`Closed ${metric === "Deals" ? "deals" : "value"} by branch · December 2026`}
        action={<Segmented value={metric} options={BRANCH_METRICS} onChange={setMetric} />}
      />
      <p className="mt-4 text-[28px] font-medium leading-8 tracking-[-0.035em] text-ink-strong tabular">
        {metric === "Deals" ? total : (
          <>
            <span className="mr-0.5 text-ink-subtle">$</span>
            {+total.toFixed(1)}M
          </>
        )}
        <span className="ml-2 text-[13px] font-normal tracking-normal text-ink-muted">across {ranked.length} branches</span>
      </p>

      {/* Horizontal ranked bars: label · bar · value, with a share-of-total tag on each bar */}
      <ul className="mt-6 flex flex-1 flex-col justify-around gap-5" onMouseLeave={() => setHover(null)}>
        {ranked.map((b, i) => {
          const top = i === 0;
          const w = (get(b) / max) * 100;
          return (
            <li
              key={b.id}
              onMouseEnter={() => setHover(b.id)}
              className={cn("grid grid-cols-[104px_1fr] items-center gap-3 transition-opacity duration-200", hover && hover !== b.id && "opacity-45")}
            >
              <span className="truncate text-right text-[12.5px] text-ink-muted">{b.name}</span>
              <div className="relative flex min-w-0 items-center gap-2.5">
                <div
                  className={cn(
                    "relative h-9 min-w-[44px] rounded-[10px] transition-[width] duration-500 ease-[var(--ease-out-soft)]",
                    top ? "bg-gradient-to-r from-mustard-600 to-mustard-400" : "bg-gradient-to-r from-char-950 to-char-600",
                  )}
                  style={{ width: `calc((100% - 84px) * ${w / 100})` }}
                >
                  {/* Share tag hanging off the bar's lower edge */}
                  <span className="absolute -bottom-2.5 left-2.5 rounded-md bg-white px-1.5 py-[1px] text-[10.5px] font-medium text-ink-strong shadow-[0_2px_6px_-2px_rgba(25,27,35,0.3)] tabular">
                    {pct(get(b) / total, 0)}
                  </span>
                </div>
                <span className="shrink-0 text-[13px] font-medium text-ink-strong tabular">{fmt(b)}</span>
                {hover === b.id && (
                  <div
                    role="tooltip"
                    data-arrow="bottom"
                    className="glass-tip pointer-events-none absolute bottom-12 z-10 -translate-x-1/2 whitespace-nowrap"
                    style={{ left: `clamp(70px, ${w / 2}%, calc(100% - 70px))` }}
                  >
                    <p className="text-[16px] font-medium tracking-[-0.02em] tabular">
                      ${b.value}M <span className="text-[12px] font-normal text-ink-muted">· {b.deals} deals</span>
                    </p>
                    <p className="text-[11px] text-ink-muted">{b.name} branch</p>
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

/* ------------------------------------------------------------------ Average days on market */

const DOM_FILTERS = ["All", "Sale", "Rent"] as const;
/** Lines on the chart. Colours match the dashboard's Sold (mustard) / Rented (charcoal) legend; the average is a grey dashed line. */
const DOM_SERIES = [
  { key: "All", label: "Average", color: "#85858A", dashed: true },
  { key: "Sale", label: "Sale", color: "#DAA21F", dashed: false },
  { key: "Rent", label: "Rent", color: "#191B23", dashed: false },
] as const;

export function DaysOnMarket() {
  const [kind, setKind] = useState<(typeof DOM_FILTERS)[number]>("All");
  const [hover, setHover] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    if (!box.current) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(box.current);
    return () => ro.disconnect();
  }, []);

  // "All" compares every line (average, sale, rent); "Sale" / "Rent" focus on that one line.
  const shown = kind === "All" ? DOM_SERIES : DOM_SERIES.filter((s) => s.key === kind);
  const main = daysOnMarket[kind];
  const last = main[main.length - 1];
  const prev = main[main.length - 2];
  const change = Math.round(((prev - last) / prev) * 100);
  const n = dayMonths.length;
  const values = shown.flatMap((s) => [...daysOnMarket[s.key]]);

  // Chart drawn at the container's real pixel size so text stays 12px at any card width.
  const AXIS = 30; // y-axis label gutter
  const BOTTOM = 26; // month labels
  const TOP = 8;
  const W = Math.max(0, size.w - AXIS);
  const H = Math.max(0, size.h - BOTTOM - TOP);
  const step = Math.max(...values) - Math.min(...values) > 25 ? 20 : 10;
  const lo = Math.floor((Math.min(...values) - 4) / step) * step;
  const hi = Math.ceil((Math.max(...values) + 2) / step) * step;
  const ticks = Array.from({ length: (hi - lo) / step + 1 }, (_, i) => lo + i * step);
  const x = (i: number) => AXIS + (W * i) / (n - 1);
  const y = (v: number) => TOP + H - ((v - lo) / (hi - lo)) * H;
  const path = (d: readonly number[]) => d.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join(" ");
  const focus = shown.length === 1 ? shown[0] : DOM_SERIES[0];

  return (
    <Card className="col-span-12 flex flex-1 flex-col">
      <CardHeader
        title="Avg. days on market"
        subtitle={`Listing to ${kind === "All" ? "sale or lease" : kind === "Sale" ? "sale" : "lease"} · Jul – Dec 2026`}
        action={
          <Segmented
            value={kind}
            options={DOM_FILTERS}
            onChange={(k) => {
              setKind(k);
              setHover(null);
            }}
          />
        }
      />

      <div className="mt-4 flex flex-wrap items-end gap-x-2.5 gap-y-1">
        <Figure value={String(last)} unit="days" className="[&>span]:text-[15px] [&>span]:tracking-normal" />
        <span className="mb-2 inline-flex items-center gap-0.5 rounded-full bg-success-soft px-1.5 py-0.5 text-[11px] font-semibold text-success tabular">
          <ArrowDown size={10} color="currentColor" />
          {change}%
        </span>
        <span className="mb-2 text-xs text-ink-muted">vs Nov</span>
        {/* Legend (All): dot · label · December value */}
        {kind === "All" && (
          <ul className="mb-2 ml-auto flex items-center gap-2.5 text-xs">
            {DOM_SERIES.map((s) => (
              <li key={s.key} className="flex items-center gap-1.5 text-ink-muted">
                <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />
                {s.label}
                <span className="font-semibold text-ink-strong tabular">{daysOnMarket[s.key][n - 1]}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div ref={box} className="relative mt-3 min-h-[150px] flex-1" onMouseLeave={() => setHover(null)}>
        {size.w > 0 && (
          <svg
            width={size.w}
            height={size.h}
            className="absolute inset-0 overflow-visible"
            role="img"
            aria-label={shown.map((s) => `${s.label}: ${daysOnMarket[s.key].join(", ")} days`).join("; ")}
          >
            <defs>
              <linearGradient id="dom-area" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={focus.color} stopOpacity="0.16" />
                <stop offset="100%" stopColor={focus.color} stopOpacity="0" />
              </linearGradient>
            </defs>
            {/* Gridlines + minimal y-axis */}
            {ticks.map((t) => (
              <g key={t}>
                <line x1={AXIS} x2={AXIS + W} y1={y(t)} y2={y(t)} stroke="#EDEDEF" strokeWidth={1} />
                <text x={AXIS - 8} y={y(t) + 4} textAnchor="end" fontSize={12} fill="#85858A" className="tabular">
                  {t}
                </text>
              </g>
            ))}
            {/* Area under the focused line (average in All) */}
            <path d={`${path(daysOnMarket[focus.key])} L${x(n - 1)},${TOP + H} L${x(0)},${TOP + H} Z`} fill="url(#dom-area)" />
            {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={TOP} y2={TOP + H} stroke="#E0E0E3" strokeDasharray="3 3" />}
            {shown.map((s) => (
              <path
                key={s.key}
                d={path(daysOnMarket[s.key])}
                fill="none"
                stroke={s.color}
                strokeWidth={s.key === focus.key ? 2.25 : 1.75}
                strokeDasharray={s.dashed && shown.length > 1 ? "5 4" : undefined}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            ))}
            {shown.map((s) =>
              daysOnMarket[s.key].map((v, i) => (
                <circle
                  key={`${s.key}${i}`}
                  cx={x(i)}
                  cy={y(v)}
                  r={hover === i ? 4 : 3}
                  fill="#fff"
                  stroke={s.color}
                  strokeWidth={2}
                  className="pointer-events-none transition-all duration-200"
                />
              )),
            )}
            {dayMonths.map((m, i) => (
              <g key={m}>
                <rect x={x(i) - W / (n - 1) / 2} y={0} width={W / (n - 1)} height={size.h} fill="transparent" onMouseEnter={() => setHover(i)} />
                <text x={x(i)} y={size.h - 6} textAnchor="middle" fontSize={12} fill={hover === i ? "#191B23" : "#85858A"} fontWeight={hover === i ? 500 : 400}>
                  {m}
                </text>
              </g>
            ))}
          </svg>
        )}
        {hover !== null && size.w > 0 && (
          <div
            role="tooltip"
            data-arrow="bottom"
            className="glass-tip animate-pop-in pointer-events-none absolute -translate-x-1/2 -translate-y-full whitespace-nowrap py-2"
            style={{ left: `clamp(70px, ${x(hover)}px, calc(100% - 70px))`, top: y(Math.max(...shown.map((s) => daysOnMarket[s.key][hover]))) - 12 }}
          >
            {shown.length === 1 ? (
              <p className="text-[15px] font-medium tabular">
                {main[hover]} <span className="text-[12px] font-normal text-ink-muted">days · {dayMonths[hover]}</span>
              </p>
            ) : (
              <>
                <p className="text-[12px] text-ink-muted">{dayMonths[hover]} · days on market</p>
                <ul className="mt-1 space-y-0.5">
                  {shown.map((s) => (
                    <li key={s.key} className="flex items-center gap-2 text-[13px]">
                      <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />
                      <span className="text-ink-muted">{s.label}</span>
                      <span className="ml-auto pl-3 font-semibold tabular">{daysOnMarket[s.key][hover]}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------------ Top-performing properties */

const SORTS = ["Views", "Saves", "Inquiries"] as const;

export function TopPropertiesTable({ onView }: { onView: (id: string) => void }) {
  const { properties } = useAppData();
  const [sort, setSort] = useState<(typeof SORTS)[number]>("Inquiries");
  const key = { Inquiries: "inquiries", Views: "views", Saves: "saves" } as const;
  const rows = [...properties]
    .filter((p) => p.status === "Published")
    .sort((a, b) => b[key[sort]] - a[key[sort]])
    .slice(0, 4);

  const th = "pb-3 text-left text-[13px] font-normal text-ink-muted whitespace-nowrap";
  const td = "py-3 align-middle transition-colors duration-200 group-hover:bg-panel";

  return (
    <Card className="col-span-12 flex min-w-0 flex-col">
      <CardHeader
        title="Top-performing properties"
        subtitle="Live listings · last 30 days"
        action={<Segmented value={sort} options={SORTS} onChange={setSort} />}
      />
      <div className="-mx-2 mt-5 overflow-x-auto px-2">
        <table className="w-full min-w-[560px] table-fixed border-separate border-spacing-0">
          <colgroup>
            <col />
            <col className="w-[84px]" />
            <col className="w-[72px]" />
            <col className="w-[84px]" />
            <col className="w-[60px]" />
          </colgroup>
          <thead>
            <tr>
              <th className={cn(th, "pl-3")}>Property</th>
              {SORTS.map((s) => (
                <th key={s} className={cn(th, "text-right", s === sort && "font-medium text-ink-strong")}>
                  {s}
                </th>
              ))}
              <th className={th} />
            </tr>
          </thead>
          <tbody>
            {rows.map((p, i) => (
              <tr key={p.id} className="group">
                <td className={cn(td, "rounded-l-[16px] pl-3")}>
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="w-4 shrink-0 text-xs text-ink-subtle tabular">{i + 1}</span>
                    <PropertyImage src={p.image} label={p.imageLabel} alt={p.name} className="h-11 w-14 shrink-0 rounded-[12px]" />
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-medium text-ink-strong">{p.name}</p>
                      <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-ink-muted">
                        <Location size={12} color="currentColor" />
                        {p.location}
                      </p>
                    </div>
                  </div>
                </td>
                <td className={cn(td, "text-right text-[13px] tabular", sort === "Views" ? "font-semibold text-ink-strong" : "text-ink")}>{p.views.toLocaleString()}</td>
                <td className={cn(td, "text-right text-[13px] tabular", sort === "Saves" ? "font-semibold text-ink-strong" : "text-ink")}>{p.saves}</td>
                <td className={cn(td, "text-right text-[13px] tabular", sort === "Inquiries" ? "font-semibold text-ink-strong" : "text-ink")}>{p.inquiries}</td>
                <td className={cn(td, "rounded-r-[16px] pr-2 text-right")}>
                  <Button size="sm" variant="secondary" aria-label={`View ${p.name}`} onClick={() => onView(p.id)} className="w-9 px-0">
                    <ArrowRight2 size={15} color="currentColor" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
