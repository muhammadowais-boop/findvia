"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft2,
  ArrowRight2,
  Calendar,
  Copy,
  Crown1,
  DocumentCopy,
  Edit2,
  Eye,
  EyeSlash,
  Location,
  Refresh2,
  Shop,
  Star1,
  TickCircle,
  Trash,
} from "iconsax-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { PropertyImage } from "@/components/ui/PropertyImage";
import { StatusChip } from "@/components/ui/StatusChip";
import { Segmented } from "@/components/ui/Segmented";
import { ActionMenu } from "@/components/ui/ModuleKit";
import { TabPill } from "@/components/ui/TabPill";
import { branchById, type PropertyRecord } from "@/data/catalog";
import type { ListingStatus } from "@/data/dashboard";
import { useAppData } from "@/store/AppData";
import { InquiryDetail } from "@/features/inquiries/InquiryDetail";
import { StagePill } from "@/features/inquiries/stage";
import { AboutSection, AmenitiesSection } from "./OverviewSections";
import { featuredSlots, listingPerformance, perfRanges, type PerfRange } from "./performance";

type Tab = "overview" | "performance" | "inquiries";

export function PropertyDetailPage({
  property: p,
  onBack,
  onEdit,
  onStatus,
}: {
  property: PropertyRecord;
  onBack: () => void;
  onEdit: (p: PropertyRecord) => void;
  onStatus: (p: PropertyRecord, s: ListingStatus) => void;
}) {
  const { properties, inquiries, saveProperty, toast } = useAppData();
  const [tab, setTab] = useState<Tab>("overview");
  const [inquiryId, setInquiryId] = useState<string | null>(null);

  const branch = branchById(p.branchId)!;
  const leads = inquiries.filter((i) => i.propertyId === p.id);
  const slots = featuredSlots(properties);
  const live = p.status === "Published";
  const closedLabel = p.deal === "sale" ? "Sold" : "Rented";

  const toggleFeatured = () => {
    if (!p.featured && slots.used >= slots.limit) {
      toast("All featured slots are in use — upgrade to Business for more");
      return;
    }
    saveProperty({ ...p, featured: !p.featured, updated: "Dec 10, 2026" });
    toast(p.featured ? "Removed from featured listings" : "Featured in the customer app");
  };

  // Only actions that make sense for this listing's type and status.
  const menu = [
    { label: "Edit listing", icon: <Edit2 size={15} color="currentColor" />, onClick: () => onEdit(p) },
    ...(live ? [{ label: "Unpublish", icon: <EyeSlash size={15} color="currentColor" />, onClick: () => onStatus(p, "Unpublished") }] : []),
    ...(live
      ? [
          { label: p.featured ? "Remove from featured" : "Feature this property", icon: <Star1 size={15} color="currentColor" />, onClick: toggleFeatured },
          { label: "Copy listing link", icon: <Copy size={15} color="currentColor" />, onClick: () => toast("Listing link copied") },
        ]
      : []),
    { label: "Duplicate listing", icon: <DocumentCopy size={15} color="currentColor" />, onClick: () => toast("Draft copy created") },
    ...(p.status !== "Draft"
      ? [{ label: "Move to drafts", icon: <Trash size={15} color="currentColor" />, onClick: () => onStatus(p, "Draft"), danger: true }]
      : []),
  ];

  return (
    <div className="flex flex-col gap-[var(--spacing-gap)]">
      {/* Breadcrumb */}
      <div className="animate-fade-up flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-surface pl-2.5 pr-3.5 text-[13px] font-medium text-ink-strong ring-1 ring-line transition-colors hover:bg-mist-50 cursor-pointer"
        >
          <ArrowLeft2 size={15} color="currentColor" />
          Properties
        </button>
        <span className="text-[13px] text-ink-subtle">/</span>
        <span className="text-[13px] text-ink-muted">{p.name}</span>
      </div>

      <div className="grid grid-cols-12 items-start gap-[var(--spacing-gap)]">
        <Showcase p={p} />

        {/* Property information + listing management */}
        <aside className="animate-fade-up col-span-12 flex min-w-0 flex-col rounded-[24px] card-edge p-6 max-sm:p-4 lg:col-span-6 lg:p-8" style={{ animationDelay: "80ms" }}>
          {/* Status + primary action */}
          <div className="flex items-center gap-2">
            <StatusChip status={p.status} />
            {p.featured && <StatusChip status="Featured" />}
            <div className="ml-auto flex items-center gap-2">
              {live ? (
                <Button size="sm" icon={<TickCircle size={15} color="currentColor" />} onClick={() => onStatus(p, closedLabel)}>
                  Mark as {closedLabel.toLowerCase()}
                </Button>
              ) : (
                <Button size="sm" icon={p.status === "Draft" ? <Eye size={15} color="currentColor" /> : <Refresh2 size={15} color="currentColor" />} onClick={() => onStatus(p, "Published")}>
                  {p.status === "Draft" ? "Publish" : p.status === "Unpublished" ? "Republish" : "Relist"}
                </Button>
              )}
              <ActionMenu items={menu} />
            </div>
          </div>

          {/* Title, location, price */}
          <div className="mt-5 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
            <div className="min-w-0">
              <h1 className="text-[26px] font-medium leading-8 tracking-[-0.03em] text-ink-strong sm:text-[32px] sm:leading-10">{p.name}</h1>
              <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] text-ink-muted">
                <span className="flex items-center gap-1.5">
                  <Location size={15} color="currentColor" />
                  {p.location}
                </span>
                <span className="h-1 w-1 rounded-full bg-ink-subtle" />
                <span className="flex items-center gap-1.5">
                  <Calendar size={15} color="currentColor" />
                  {p.listed === "Draft" ? "Not published yet" : `Published ${p.listed}`}
                </span>
              </p>
            </div>
            <div className="sm:text-right">
              <p className="text-xs text-ink-muted">{p.deal === "sale" ? "Asking price" : "Monthly rent"}</p>
              <p className="mt-0.5 text-[28px] font-medium leading-9 tracking-[-0.03em] text-ink-strong tabular sm:text-[30px]">
                <span className="mr-0.5 text-ink-subtle">$</span>
                {p.price.replace("$", "")}
                {p.priceSuffix && <span className="text-[15px] text-ink-subtle">{p.priceSuffix}</span>}
              </p>
            </div>
          </div>

          {/* Specifications */}
          <dl className="mt-6 grid grid-cols-3 border-y border-line-soft sm:grid-cols-5">
            {[
              { label: "Listing", value: p.deal === "sale" ? "For sale" : "For rent" },
              { label: "Type", value: p.type },
              { label: "Area", value: p.area.replace(" sqft", ""), unit: "sqft" },
              { label: "Beds", value: p.beds ? String(p.beds) : "—" },
              { label: "Baths", value: p.baths ? String(p.baths) : "—" },
            ].map((s, i) => (
              <div
                key={s.label}
                className={cn(
                  "py-3",
                  i ? "border-l border-line-soft pl-3" : "pr-3",
                  i === 3 && "max-sm:border-l-0 max-sm:pl-0",
                  i >= 3 && "max-sm:border-t max-sm:border-line-soft",
                )}
              >
                <dt className="text-[11px] text-ink-muted">{s.label}</dt>
                <dd className="mt-0.5 truncate text-[14px] font-medium text-ink-strong tabular">
                  {s.value}
                  {s.unit && <span className="ml-0.5 text-[11px] font-normal text-ink-subtle">{s.unit}</span>}
                </dd>
              </div>
            ))}
          </dl>

          <FeaturedCard p={p} slots={slots} onToggle={toggleFeatured} className="mt-6" />

          <TabPill
            value={tab}
            onChange={setTab}
            label="Property sections"
            className="mt-6 self-start"
            items={[
              { key: "overview", label: "Overview" },
              { key: "inquiries", label: "Inquiries", count: leads.length },
              { key: "performance", label: "Performance" },
            ]}
          />

          <div key={tab} className="animate-fade-up mt-6">
            {tab === "overview" && <OverviewTab p={p} branch={branch} slots={slots} onToggleFeatured={toggleFeatured} />}
            {tab === "performance" && <PerformanceTab p={p} />}
            {tab === "inquiries" && (
              <ul className="-mx-2">
                {leads.length === 0 && (
                  <li className="px-2 py-10 text-center text-[13px] text-ink-muted">
                    {p.status === "Draft" ? "Publish the listing to start receiving inquiries." : "No open inquiries for this listing."}
                  </li>
                )}
                {leads.map((i) => (
                  <li key={i.id} className="group flex items-center gap-3 rounded-[16px] px-2 py-2.5 transition-colors hover:bg-panel">
                    <Avatar initials={i.initials} src={i.photo} alt={i.customer} size={42} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-medium text-ink-strong">{i.customer}</p>
                      <p className="text-xs text-ink-muted">
                        {i.intent} · {i.received}
                      </p>
                    </div>
                    <StagePill stage={i.stage} className="min-w-[92px]" />
                    <Button size="sm" variant="secondary" onClick={() => setInquiryId(i.id)}>
                      View
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>

      <InquiryDetail inquiry={inquiries.find((i) => i.id === inquiryId) ?? null} onClose={() => setInquiryId(null)} />
    </div>
  );
}

/* ------------------------------------------------------------------ Left: full-height photo preview */

/**
 * Every gallery frame is the same property: the full cover shot plus three detail framings of it,
 * so the gallery never mixes in photos of other homes.
 */
const FRAMES = [
  { cls: "", label: "Full view" },
  { cls: "[&_img]:scale-[1.7] [&_img]:origin-[22%_62%]", label: "Detail" },
  { cls: "[&_img]:scale-[1.7] [&_img]:origin-[80%_38%]", label: "Detail" },
  { cls: "[&_img]:scale-[1.5] [&_img]:origin-[50%_92%]", label: "Detail" },
];

function Showcase({ p }: { p: PropertyRecord }) {
  const [shot, setShot] = useState(0);
  const step = (d: number) => setShot((s) => (s + d + FRAMES.length) % FRAMES.length);
  useEffect(() => setShot(0), [p.id]);

  return (
    <section className="animate-fade-up relative col-span-12 h-[min(58vh,460px)] min-h-[300px] sm:h-[min(70vh,560px)] sm:min-h-[340px] overflow-hidden rounded-[24px] bg-char-900 lg:sticky lg:top-[96px] lg:col-span-6 lg:h-[calc(100vh-128px)] lg:min-h-[620px]">
      <div className="absolute inset-0">
        <PropertyImage
          key={shot}
          src={p.image}
          label={p.imageLabel}
          alt={`${p.name}, ${FRAMES[shot].label.toLowerCase()}`}
          className={cn("h-full w-full animate-[fade-in_400ms_ease-out]", FRAMES[shot].cls)}
        />
      </div>

      {/* Minimal navigation */}
      <div className="absolute right-4 top-4 flex items-center gap-1.5">
        <span className="rounded-full bg-char-900/55 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm tabular">
          {shot + 1} / {FRAMES.length}
        </span>
        <button type="button" aria-label="Previous photo" onClick={() => step(-1)} className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-ink-strong transition-all duration-200 hover:bg-white cursor-pointer">
          <ArrowLeft2 size={16} color="currentColor" />
        </button>
        <button type="button" aria-label="Next photo" onClick={() => step(1)} className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-ink-strong transition-all duration-200 hover:bg-white cursor-pointer">
          <ArrowRight2 size={16} color="currentColor" />
        </button>
      </div>

      {/* Floating gallery */}
      <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-1.5 rounded-[18px] bg-white/75 p-1.5 shadow-[0_16px_32px_-16px_rgba(25,27,35,0.5)] backdrop-blur-md">
        {FRAMES.map((f, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setShot(i)}
            aria-label={`Show photo ${i + 1}`}
            aria-pressed={i === shot}
            className={cn("overflow-hidden rounded-[12px] ring-2 transition-all duration-200 cursor-pointer", i === shot ? "ring-char-700" : "ring-transparent opacity-75 hover:opacity-100")}
          >
            <PropertyImage src={p.image} label="" alt="" className={cn("h-[42px] w-[58px] sm:h-[52px] sm:w-[76px]", f.cls)} />
          </button>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ Overview tab */

function OverviewTab({
  p,
  branch,
  slots,
  onToggleFeatured,
}: {
  p: PropertyRecord;
  branch: NonNullable<ReturnType<typeof branchById>>;
  slots: { used: number; limit: number };
  onToggleFeatured: () => void;
}) {
  return (
    <div>
      <AboutSection p={p} />

      <div className="mt-6">
        <AmenitiesSection p={p} />
      </div>

      {/* Assigned branch — same outlined section style as Features & amenities */}
      <section className="mt-6 rounded-[20px] p-5 ring-1 ring-inset ring-line">
      <h3 className="text-[17px] font-medium tracking-[-0.015em] text-ink-strong">Branch</h3>
      <div className="mt-4 flex items-center gap-3">
        <Avatar initials={branch.manager.name.split(" ").map((w) => w[0]).join("")} src={branch.manager.photo} alt={branch.manager.name} size={40} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14px] font-medium leading-5 text-ink-strong">{branch.name} branch</p>
          <p className="mt-0.5 truncate text-xs leading-4 text-ink-muted">
            {p.agent} · {branch.manager.name === p.agent ? branch.manager.role : "Listing agent"}
          </p>
        </div>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-panel text-ink-muted">
          <Shop size={16} color="currentColor" />
        </span>
      </div>
      </section>


    </div>
  );
}

/* ------------------------------------------------------------------ Featured listing */

function FeaturedCard({ p, slots, onToggle, className }: { p: PropertyRecord; slots: { used: number; limit: number }; onToggle: () => void; className?: string }) {
  const canFeature = p.status === "Published";
  const full = slots.used >= slots.limit && !p.featured;
  const onToggleFeatured = onToggle;
  return (
    <div className={className}>
        {/* Featured listing — highlighted promo row; icon, text and switch share one centred axis */}
        <div
          className={cn(
            "flex min-h-[72px] items-center gap-4 rounded-[18px] px-4 py-3 ring-1 ring-inset transition-colors duration-300",
            p.featured ? "bg-mustard-50 ring-mustard-200" : "bg-[linear-gradient(135deg,#FCF7E9_0%,#FFFFFF_70%)] ring-mustard-100",
          )}
        >
          <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-full", p.featured ? "bg-mustard-500 text-char-950" : "bg-mustard-100 text-mustard-600")}>
            <Crown1 size={18} variant="Bold" color="currentColor" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[14px] font-medium leading-5 text-ink-strong">{p.featured ? "Featured in the customer app" : "Feature this listing"}</p>
            <p className="mt-0.5 text-xs leading-4 text-ink-muted tabular">
              {!canFeature ? "Publish the listing to feature it" : `${slots.used} of ${slots.limit} featured slots used on Pro${full ? " · upgrade for more" : ""}`}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={!!p.featured}
            aria-label="Featured listing"
            disabled={!canFeature || full}
            onClick={onToggleFeatured}
            className={cn(
              "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mustard-400 focus-visible:ring-offset-2",
              p.featured ? "bg-mustard-500" : "bg-mist-200",
            )}
          >
            <span className={cn("h-5 w-5 rounded-full bg-white shadow-[0_1px_2px_rgba(25,27,35,0.25)] transition-transform duration-200 ease-[var(--ease-out-soft)]", p.featured ? "translate-x-5" : "translate-x-0")} />
          </button>
        </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Performance tab */

function PerformanceTab({ p }: { p: PropertyRecord }) {
  const [range, setRange] = useState<PerfRange>("30D");
  const [hover, setHover] = useState<number | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);

  if (p.views === 0) {
    return <p className="py-10 text-center text-[13px] text-ink-muted">No performance data yet — this listing hasn&apos;t been published.</p>;
  }

  const perf = listingPerformance(p, range);
  const pts = perf.points;
  const n = pts.length;

  // Same chart language as the dashboard's Property performance card: grouped rounded bars,
  // mustard + charcoal, a soft band and hatch on the active group, glass tooltip.
  // Saves and inquiries share one axis (similar scale); views are ~50× larger, so they live in the tooltip.
  const INQ = "#DAA21F";
  const SAV = "#191B23";
  const H = 200;
  const PAD_T = 10;
  const PAD_B = 26;
  const plotH = H - PAD_T - PAD_B;
  const peak = Math.max(...pts.map((x) => Math.max(x.saves, x.inquiries)), 1);
  const base = peak > 200 ? 50 : peak > 80 ? 20 : peak > 20 ? 5 : peak > 8 ? 2 : 1;
  const step = Math.ceil(peak / 4 / base) * base;
  const max = step * 4;
  const ticks = [0, 1, 2, 3, 4].map((i) => i * step);
  const y = (v: number) => PAD_T + plotH * (1 - v / max);
  const slot = w / n;
  const barW = Math.max(5, Math.min(16, slot * 0.26));
  const gap = Math.max(2, barW * 0.25);
  const groupW = barW * 2 + gap;
  const cx = (i: number) => slot * i + slot / 2;
  const active = hover ?? n - 1;
  const labelEvery = n > 8 ? 2 : 1;

  const bar = (x: number, v: number) => {
    const h = y(0) - y(v);
    if (h <= 0) return "";
    const r = Math.min(barW / 2, h);
    const top = y(v);
    return `M${x},${y(0)} V${top + r} A${r},${r} 0 0 1 ${x + r},${top} H${x + barW - r} A${r},${r} 0 0 1 ${x + barW},${top + r} V${y(0)} Z`;
  };

  const tiles = [
    { label: "Impressions", value: perf.impressions },
    { label: "Property views", value: perf.views },
    { label: "Saved", value: perf.saves },
    { label: "Inquiries", value: perf.inquiries },
  ];
  const tipLeft = w ? Math.min(Math.max(cx(active), 80), w - 80) : 0;
  const tipTop = y(Math.max(pts[active].saves, pts[active].inquiries)) - 12;

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <p className="text-[13px] text-ink-muted">{range === "7D" ? "Last 7 days" : range === "30D" ? "Last 30 days · 5-day groups" : "Last 13 weeks"}</p>
        <Segmented value={range} options={perfRanges} onChange={(r) => { setRange(r); setHover(null); }} />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {tiles.map((t, i) => (
          <div key={t.label} className={cn("rounded-[14px] px-3 py-2.5", i === 3 ? "bg-char-700" : "bg-panel")}>
            <p className={cn("text-[11px]", i === 3 ? "text-char-300" : "text-ink-muted")}>{t.label}</p>
            <p className={cn("mt-1 text-[18px] font-medium tracking-[-0.02em] tabular", i === 3 ? "text-white" : "text-ink-strong")}>{t.value.toLocaleString()}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 flex items-center gap-4 text-xs text-ink-muted">
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: INQ }} />Inquiries</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: SAV }} />Saves</span>
      </div>

      <div className="mt-3 flex gap-2">
        <div className="flex w-6 flex-col justify-between text-right text-[11px] text-ink-subtle tabular" style={{ height: H - PAD_B, paddingTop: PAD_T - 6 }}>
          {[...ticks].reverse().map((t) => (
            <span key={t} className="-translate-y-1">{t}</span>
          ))}
        </div>
        <div ref={ref} className="relative flex-1" style={{ height: H }} onMouseLeave={() => setHover(null)}>
          {w > 0 && (
            <>
              <svg
                width={w}
                height={H}
                className="overflow-visible"
                onMouseMove={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  setHover(Math.max(0, Math.min(n - 1, Math.floor(((e.clientX - r.left) / r.width) * n))));
                }}
                role="img"
                aria-label="Inquiries and saves by period"
              >
                <defs>
                  <pattern id="pd-hatch-inq" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(45)">
                    <rect width="7" height="7" fill={INQ} />
                    <rect width="2.6" height="7" fill="#fff" opacity="0.55" />
                  </pattern>
                  <pattern id="pd-hatch-sav" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(45)">
                    <rect width="7" height="7" fill={SAV} />
                    <rect width="2.6" height="7" fill="#fff" opacity="0.38" />
                  </pattern>
                </defs>
                {ticks.map((t) => (
                  <line key={t} x1={0} x2={w} y1={y(t)} y2={y(t)} stroke={t === 0 ? "#E0E0E3" : "#EDEDEF"} strokeDasharray={t === 0 ? undefined : "3 5"} />
                ))}
                <rect x={cx(active) - groupW / 2 - 7} y={PAD_T - 4} width={groupW + 14} height={y(0) - PAD_T + 4} rx={Math.min(12, (groupW + 14) / 2)} fill="#F4F4F5" />
                {pts.map((pt, i) => {
                  const on = i === active;
                  const x0 = cx(i) - groupW / 2;
                  return (
                    <g key={pt.label + i} opacity={on ? 1 : hover !== null ? 0.4 : 0.9} style={{ transition: "opacity 200ms" }}>
                      <path d={bar(x0, pt.inquiries)} fill={on ? "url(#pd-hatch-inq)" : INQ} stroke={on ? INQ : "none"} strokeWidth={1.5} />
                      <path d={bar(x0 + barW + gap, pt.saves)} fill={on ? "url(#pd-hatch-sav)" : SAV} stroke={on ? SAV : "none"} strokeWidth={1.5} />
                      {(i % labelEvery === 0 || i === n - 1) && (
                        <text x={cx(i)} y={H - 6} textAnchor="middle" className="text-[10.5px]" fill={on ? "#191B23" : "#85858A"} fontWeight={on ? 600 : 400}>
                          {pt.label}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>

              {hover !== null && (
                <div
                  role="tooltip"
                  data-arrow="bottom"
                  className="glass-tip pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap"
                  style={{ left: tipLeft, top: tipTop }}
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[20px] font-medium leading-6 tracking-[-0.03em] tabular">
                      {pts[active].views.toLocaleString()}
                      <span className="ml-1 text-[12px] font-normal tracking-normal text-ink-muted">views</span>
                    </p>
                    <span className="tip-pill">{pts[active].range}</span>
                  </div>
                  <div className="mt-2 space-y-1 text-[12px]">
                    <p className="flex items-center justify-between gap-6">
                      <span className="flex items-center gap-1.5 text-ink"><span className="h-2 w-2 rounded-[3px]" style={{ background: INQ }} />Inquiries</span>
                      <span className="font-semibold tabular">{pts[active].inquiries}</span>
                    </p>
                    <p className="flex items-center justify-between gap-6">
                      <span className="flex items-center gap-1.5 text-ink"><span className="h-2 w-2 rounded-[3px]" style={{ background: SAV }} />Saves</span>
                      <span className="font-semibold tabular">{pts[active].saves}</span>
                    </p>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
