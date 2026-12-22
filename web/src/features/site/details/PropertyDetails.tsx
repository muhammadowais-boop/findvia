"use client";
import { mapStyle } from "@/data/mapStyle";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { ArrowDown2, ArrowLeft2, ArrowRight2, ArrowUp, ArrowUp2, Call, Crown1, Heart, Location, MessageText1, Share, Sms, TickCircle } from "iconsax-react";
import { cn } from "@/lib/cn";
import { TabPill } from "@/components/ui/TabPill";
import { Drawer } from "@/components/ui/Drawer";
import { Field, TextArea, TextInput } from "@/components/ui/Field";
import { AmenitiesSection, NeighbourhoodScores } from "@/features/properties/OverviewSections";
import { fallbackNeighbourhood, neighbourhoods } from "@/data/neighbourhoods";
import { branches } from "@/data/catalog";
import { agencyByName, brokerFor, canContactAgency, listingById, listingPlaces, type MarketListing } from "@/data/marketplace";
import { priceValue } from "@/features/properties/shared";
import { readProfile, submitInquiry, useFavorites } from "@/lib/customerStore";
import { SiteHeader } from "../SiteHeader";
import { SiteFooter, WRAP, listingPhoto } from "../SiteSections";
import { AgencyLogo } from "../AgencyLogos";
import { MarketCard } from "../MarketCard";
import { similarTo } from "../browse/filters";

/* ------------------------------------------------------------------ Gallery (same as the agency Property Details showcase) */

/** Every frame is the same property: the full cover shot plus three detail framings of it. */
const FRAMES = [
  { cls: "", label: "Full view" },
  { cls: "scale-[1.7] origin-[22%_62%]", label: "Detail" },
  { cls: "scale-[1.7] origin-[80%_38%]", label: "Detail" },
  { cls: "scale-[1.5] origin-[50%_92%]", label: "Detail" },
];

function Showcase({ p }: { p: MarketListing }) {
  const [shot, setShot] = useState(0);
  const step = (d: number) => setShot((s) => (s + d + FRAMES.length) % FRAMES.length);
  useEffect(() => setShot(0), [p.id]);
  const src = listingPhoto(p).replace("w=900", "w=2000");

  return (
    <section className="relative col-span-12 h-[min(58vh,460px)] min-h-[300px] overflow-hidden rounded-[24px] bg-char-900 sm:h-[min(70vh,560px)] sm:min-h-[340px] lg:sticky lg:top-[88px] lg:col-span-6 lg:h-[calc(100svh-104px)] lg:min-h-[620px]">
      <div className="absolute inset-0 overflow-hidden">
        <img key={shot} src={src} alt={`${p.name}, ${FRAMES[shot].label.toLowerCase()}`} className={cn("h-full w-full animate-[fade-in_400ms_ease-out] object-cover", FRAMES[shot].cls)} />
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
            <span className="block h-[42px] w-[58px] overflow-hidden sm:h-[52px] sm:w-[76px]">
              <img src={src.replace("w=2000", "w=240")} alt="" className={cn("h-full w-full object-cover", f.cls)} />
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ Location map */

function LocationMap({ p }: { p: MarketListing }) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const pl = listingPlaces[p.id];
    if (!el.current || !pl) return;
    const m = new maplibregl.Map({ container: el.current, style: mapStyle() as string, center: [pl.lng, pl.lat], zoom: 13.4, attributionControl: { compact: true }, cooperativeGestures: true });
    m.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-right");
    const wrap = document.createElement("div");
    const tag = document.createElement("span");
    tag.className = "findvia-price";
    tag.dataset.active = "true";
    tag.textContent = p.name;
    wrap.appendChild(tag);
    new maplibregl.Marker({ element: wrap, anchor: "bottom" }).setLngLat([pl.lng, pl.lat]).addTo(m);
    m.on("load", () => el.current?.querySelector(".maplibregl-ctrl-attrib")?.classList.remove("maplibregl-compact-show"));
    return () => m.remove();
  }, [p.id, p.name]);
  return (
    <div className="relative h-[240px] overflow-hidden rounded-[20px] bg-[#EDEDEF] ring-1 ring-inset ring-line">
      <div className="absolute inset-0">
        <div ref={el} className="h-full w-full" />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Inquiry drawer */

function InquiryDrawer({ p, open, onClose }: { p: MarketListing; open: boolean; onClose: () => void }) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [sent, setSent] = useState(false);
  useEffect(() => {
    if (!open) return;
    const me = readProfile();
    setSent(false);
    setForm({
      name: me?.name ?? "",
      email: me?.email ?? "",
      phone: me?.phone ?? "",
      message: `Hi, I'm interested in ${p.name}${p.deal === "rent" ? " and would like to know about availability and lease terms" : " and would like to arrange a showing"}.`,
    });
  }, [open, p]);
  const valid = form.name.trim().length > 1 && /\S+@\S+\.\S+/.test(form.email) && form.message.trim().length > 5;
  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <Drawer
      open={open}
      onClose={onClose}
      width={480}
      title={sent ? "Inquiry sent" : `Contact ${p.agency}`}
      subtitle={sent ? undefined : "The listing agent usually replies within a day."}
      footer={
        sent ? (
          <button type="button" onClick={onClose} className="ml-auto inline-flex h-11 items-center rounded-full bg-char-700 px-5 text-[14px] font-medium text-white hover:bg-char-950 cursor-pointer">
            Done
          </button>
        ) : (
          <>
            <button type="button" onClick={onClose} className="inline-flex h-11 items-center rounded-full px-4 text-[14px] font-medium text-ink-strong hover:bg-mist-50 cursor-pointer">
              Cancel
            </button>
            <button
              type="button"
              disabled={!valid}
              onClick={() => {
                submitInquiry({ propertyId: p.id, intent: p.deal === "sale" ? "Buy" : "Rent", ...form });
                setSent(true);
              }}
              className="ml-auto inline-flex h-11 items-center gap-2 rounded-full bg-char-700 px-5 text-[14px] font-medium text-white transition-colors hover:bg-char-950 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              Send inquiry
              <ArrowUp size={15} color="currentColor" className="rotate-45" />
            </button>
          </>
        )
      }
    >
      <div className="flex items-center gap-3 rounded-[18px] bg-[#F5F5F5] p-2.5">
        <img src={listingPhoto(p)} alt="" className="h-16 w-20 shrink-0 rounded-[12px] object-cover" />
        <div className="min-w-0">
          <p className="truncate text-[15px] font-medium text-ink-strong">{p.name}</p>
          <p className="truncate text-[13px] text-ink-muted">{p.location}</p>
          <p className="text-[14px] font-medium text-ink-strong tabular">
            {p.price}
            {p.priceSuffix}
          </p>
        </div>
      </div>
      {sent ? (
        <div className="flex flex-col items-center py-10 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-mustard-50 text-mustard-600 ring-1 ring-inset ring-mustard-200">
            <TickCircle size={26} variant="Bold" color="currentColor" />
          </span>
          <p className="mt-4 text-[18px] font-medium text-ink-strong">Thanks, {form.name.split(" ")[0]}</p>
          <p className="mt-1 max-w-[320px] text-[14px] leading-6 text-ink-muted">
            {p.agency} has your message about {p.name}. They’ll reply to {form.email}.
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          <Field label="Full name">
            <TextInput value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Jordan Lee" autoComplete="name" />
          </Field>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Email">
              <TextInput type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="you@example.com" autoComplete="email" />
            </Field>
            <Field label="Phone (optional)">
              <TextInput type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="(555) 555-0100" autoComplete="tel" />
            </Field>
          </div>
          <Field label="Message">
            <TextArea value={form.message} onChange={(e) => set("message", e.target.value)} rows={5} />
          </Field>
        </div>
      )}
    </Drawer>
  );
}

/* ------------------------------------------------------------------ Tabs */

function OverviewTab({ p }: { p: MarketListing }) {
  const [more, setMore] = useState(false);
  const long = p.description.length > 200;
  const place = listingPlaces[p.id];
  const v = priceValue(p);
  const sqft = Number(p.area.replace(/[^\d]/g, ""));
  const essentials = [
    { label: "Address", value: place?.address ?? p.location },
    { label: "Listed", value: p.listed },
    ...(p.deal === "sale" && sqft ? [{ label: "Price per sqft", value: `$${Math.round(v / sqft).toLocaleString("en-US")}` }] : []),
    { label: "Listing reference", value: p.ref },
  ];
  return (
    <div>
      <section>
        <h3 className="text-[18px] font-medium tracking-[-0.015em] text-ink-strong">About this property</h3>
        <div className="relative mt-3">
          <p className={cn("text-[15px] leading-7 text-ink", long && !more && "line-clamp-3")}>{p.description}</p>
          {long && !more && <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-7 bg-gradient-to-t from-surface to-transparent" />}
        </div>
        {long && (
          <button type="button" onClick={() => setMore((m) => !m)} className="mt-1.5 inline-flex items-center gap-1 text-[14px] font-medium text-ink-strong transition-colors hover:text-mustard-600 cursor-pointer">
            {more ? "Show less" : "Show more"}
            {more ? <ArrowUp2 size={14} color="currentColor" /> : <ArrowDown2 size={14} color="currentColor" />}
          </button>
        )}
      </section>

      <div className="mt-6">
        <AmenitiesSection p={p} />
      </div>

      <section className="mt-6 rounded-[20px] p-5 ring-1 ring-inset ring-line">
        <h3 className="text-[17px] font-medium tracking-[-0.015em] text-ink-strong">Property details</h3>
        <dl className="mt-3 divide-y divide-line-soft">
          {essentials.map((e) => (
            <div key={e.label} className="flex items-baseline justify-between gap-4 py-2.5 text-[14px]">
              <dt className="text-ink-muted">{e.label}</dt>
              <dd className="text-right font-medium text-ink-strong tabular">{e.value}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}

function NeighborhoodTab({ p }: { p: MarketListing }) {
  const n = neighbourhoods[p.location] ?? fallbackNeighbourhood;
  return (
    <div>
      <h3 className="flex items-center gap-2 text-[18px] font-medium tracking-[-0.015em] text-ink-strong">About {p.location}</h3>
      <p className="mt-3 text-[15px] leading-7 text-ink">{n.about}</p>
      <NeighbourhoodScores p={p} className="mt-5" />
      <div className="mt-6 flex items-end justify-between gap-3">
        <h3 className="text-[17px] font-medium tracking-[-0.015em] text-ink-strong">Location</h3>
        <Link href={`/properties?deal=${p.deal === "sale" ? "Buy" : "Rent"}&focus=${p.id}`} className="inline-flex items-center gap-1 text-[14px] font-medium text-ink-strong hover:text-mustard-700">
          View on map
          <ArrowUp size={14} color="currentColor" className="rotate-45" />
        </Link>
      </div>
      <p className="mt-1 text-[14px] text-ink-muted">{listingPlaces[p.id]?.address}</p>
      <div className="mt-3">
        <LocationMap p={p} />
      </div>
    </div>
  );
}

function AgencyTab({ p, onContact }: { p: MarketListing; onContact: () => void }) {
  const agency = agencyByName(p.agency);
  const broker = brokerFor(p);
  const eligible = canContactAgency(p.agency);
  // Harbor & Elm agents are its branch managers; their direct line comes from the branch record.
  const brokerPhone = branches.find((b) => b.manager.name === broker?.name)?.manager.phone;
  const branchEmail = branches.find((b) => b.id === p.branchId)?.email;

  return (
    <div className="space-y-6">
      <section className="rounded-[20px] p-5 ring-1 ring-inset ring-line">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {agency && <AgencyLogo id={agency.id} name={agency.name} size="md" />}
            <div>
              <p className="flex items-center gap-2 text-[16px] font-medium text-ink-strong">
                {p.agency}
                {agency?.premium && (
                  <span className="inline-flex h-6 items-center gap-1 rounded-full bg-white px-2 text-[11px] font-semibold text-mustard-700 ring-1 ring-inset ring-mustard-200">
                    <Crown1 size={11} variant="Bold" color="currentColor" className="text-mustard-500" />
                    Premium
                  </span>
                )}
              </p>
              <p className="text-[13px] text-ink-muted">
                {agency?.base} · {agency?.listings} active listings
              </p>
            </div>
          </div>
          <Link href="/home#agencies" className="inline-flex items-center gap-1 text-[14px] font-medium text-ink-strong hover:text-mustard-700">
            View agency profile
            <ArrowUp size={14} color="currentColor" className="rotate-45" />
          </Link>
        </div>
      </section>

      {broker && (
        <section className="rounded-[20px] p-5 ring-1 ring-inset ring-line">
          <h3 className="text-[17px] font-medium tracking-[-0.015em] text-ink-strong">Listing agent</h3>
          <div className="mt-4 flex items-center gap-3">
            <img src={broker.photo} alt="" className="h-11 w-11 rounded-full object-cover" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-medium text-ink-strong">{broker.name}</p>
              <p className="text-[13px] text-ink-muted">{p.agency}</p>
            </div>
          </div>
          {eligible && (brokerPhone || branchEmail) && (
            <div className="mt-4 flex flex-wrap gap-2">
              {brokerPhone && (
                <a href={`tel:${brokerPhone.replace(/[^\d]/g, "")}`} className="inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium text-ink-strong ring-1 ring-inset ring-line hover:bg-mist-50">
                  <Call size={14} color="currentColor" />
                  {brokerPhone}
                </a>
              )}
              {branchEmail && (
                <a href={`mailto:${branchEmail}`} className="inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium text-ink-strong ring-1 ring-inset ring-line hover:bg-mist-50">
                  <Sms size={14} color="currentColor" />
                  {branchEmail}
                </a>
              )}
            </div>
          )}
        </section>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onContact}
          disabled={!eligible}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-char-700 px-5 text-[14px] font-medium text-white transition-colors hover:bg-char-950 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
        >
          <MessageText1 size={16} color="currentColor" />
          Send inquiry
        </button>
        {!eligible && <p className="text-[13px] text-ink-muted">This agency doesn’t take direct messages on Findvia yet — visit their profile for contact details.</p>}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Page */

type Tab = "overview" | "neighborhood" | "agency";

export function PropertyDetails({ id }: { id: string }) {
  const p = listingById(id)!;
  const { isSaved, toggle } = useFavorites();
  const saved = isSaved(p.id);
  const [tab, setTab] = useState<Tab>("overview");
  const [contact, setContact] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const eligible = canContactAgency(p.agency);
  const similar = similarTo(p, 3);
  const office = p.type === "Office";
  const dealLabel = p.deal === "sale" ? "Buy" : "Rent";

  useEffect(() => {
    window.scrollTo(0, 0);
    setTab("overview");
  }, [id]);

  const flash = (m: string) => {
    setNote(m);
    setTimeout(() => setNote(null), 2200);
  };
  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      flash("Link copied");
    } catch {
      flash("Copy the link from the address bar");
    }
  };

  // Same specification strip as the agency page; beds/baths only where they apply.
  const specs = [
    { label: "Type", value: p.type },
    { label: "Area", value: p.area.replace(" sqft", ""), unit: "sqft" },
    ...(!office && p.beds ? [{ label: "Beds", value: String(p.beds) }] : []),
    ...(!office && p.baths ? [{ label: "Baths", value: String(p.baths) }] : []),
  ];

  return (
    <div className="min-h-screen bg-canvas text-ink-strong">
      <SiteHeader deal={dealLabel} />

      <main className="px-3 pb-28 pt-4 sm:px-6 lg:px-8 lg:pb-10 2xl:px-12">
        {/* Breadcrumb */}
        <div className="mb-4 flex items-center gap-2">
          <Link
            href={`/properties?deal=${dealLabel}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-surface pl-2.5 pr-3.5 text-[13px] font-medium text-ink-strong ring-1 ring-line transition-colors hover:bg-mist-50"
          >
            <ArrowLeft2 size={15} color="currentColor" />
            Properties
          </Link>
          <span className="text-[13px] text-ink-subtle">/</span>
          <span className="truncate text-[13px] text-ink-muted">{p.name}</span>
        </div>

        <div className="grid grid-cols-12 items-start gap-[var(--spacing-gap)]">
          <Showcase p={p} />

          {/* Property information + customer actions */}
          <aside className="col-span-12 flex min-w-0 flex-col rounded-[24px] card-edge p-6 max-sm:p-4 lg:col-span-6 lg:p-8">
            {/* Label + actions — stays in reach while the panel scrolls */}
            <div className="sticky top-[72px] z-10 -mx-2 -mt-2 flex items-center gap-2 rounded-[18px] bg-surface/95 px-2 py-2 backdrop-blur lg:top-[80px]">
              <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-panel px-2.5 text-[12px] font-medium text-ink-strong">
                <span className={cn("h-1.5 w-1.5 rounded-full", p.deal === "sale" ? "bg-char-700" : "bg-mustard-500")} />
                {p.deal === "sale" ? "For sale" : "For rent"}
              </span>
              <div className="ml-auto flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => toggle(p.id)}
                  aria-pressed={saved}
                  aria-label={saved ? "Remove from saved" : "Save property"}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-surface text-ink-strong ring-1 ring-inset ring-line transition-colors hover:bg-mist-50 cursor-pointer"
                >
                  <Heart size={16} color="currentColor" variant={saved ? "Bold" : "Linear"} className={saved ? "text-mustard-500" : ""} />
                </button>
                <button type="button" onClick={share} aria-label="Share property" className="flex h-9 w-9 items-center justify-center rounded-full bg-surface text-ink-strong ring-1 ring-inset ring-line transition-colors hover:bg-mist-50 cursor-pointer">
                  <Share size={16} color="currentColor" />
                </button>
                {eligible ? (
                  <button type="button" onClick={() => setContact(true)} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-char-700 px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-char-950 cursor-pointer">
                    <MessageText1 size={15} color="currentColor" />
                    Contact agency
                  </button>
                ) : (
                  <button type="button" onClick={() => setTab("agency")} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-char-700 px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-char-950 cursor-pointer">
                    View agency
                  </button>
                )}
              </div>
            </div>

            {/* Title, location, price */}
            <div className="mt-4 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
              <div className="min-w-0">
                <h1 className="text-[26px] font-medium leading-8 tracking-[-0.03em] text-ink-strong sm:text-[32px] sm:leading-10">{p.name}</h1>
                <p className="mt-1.5 flex items-center gap-1.5 text-[14px] text-ink-muted">
                  <Location size={15} color="currentColor" />
                  {p.location}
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
            <dl className={cn("mt-6 grid border-y border-line-soft", specs.length === 4 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-2")}>
              {specs.map((s, i) => (
                <div key={s.label} className={cn("py-3", i ? "border-l border-line-soft pl-3" : "pr-3", i === 2 && "max-sm:border-l-0 max-sm:pl-0", i >= 2 && "max-sm:border-t max-sm:border-line-soft")}>
                  <dt className="text-[11px] text-ink-muted">{s.label}</dt>
                  <dd className="mt-0.5 truncate text-[14px] font-medium text-ink-strong tabular">
                    {s.value}
                    {"unit" in s && s.unit && <span className="ml-0.5 text-[11px] font-normal text-ink-subtle">{s.unit}</span>}
                  </dd>
                </div>
              ))}
            </dl>

            <TabPill
              value={tab}
              onChange={setTab}
              label="Property sections"
              className="mt-6 self-start"
              items={[
                { key: "overview", label: "Overview" },
                { key: "neighborhood", label: "Neighborhood" },
                { key: "agency", label: "Agency" },
              ]}
            />

            <div key={tab} className="animate-fade-up mt-6">
              {tab === "overview" && <OverviewTab p={p} />}
              {tab === "neighborhood" && <NeighborhoodTab p={p} />}
              {tab === "agency" && <AgencyTab p={p} onContact={() => setContact(true)} />}
            </div>
          </aside>
        </div>
      </main>

      {/* Similar properties */}
      {similar.length > 0 && (
        <section className={cn("pb-16 pt-6 lg:pb-20", WRAP)}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-[26px] font-medium tracking-[-0.035em] text-ink-strong sm:text-[30px]">Similar homes</h2>
              <p className="mt-1 text-[14px] text-ink-muted">Matched by location, listing type, category and price.</p>
            </div>
            <Link href={`/properties?deal=${dealLabel}`} className="inline-flex h-10 items-center gap-2 rounded-full bg-surface px-4 text-[14px] font-medium text-ink-strong ring-1 ring-inset ring-line hover:bg-mist-50">
              Browse all properties
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((s) => (
              <MarketCard key={s.id} p={s} />
            ))}
          </div>
        </section>
      )}

      <SiteFooter />

      {/* Mobile: sticky contact bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t border-line-soft bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <p className="text-[18px] font-medium text-ink-strong tabular">
          {p.price}
          {p.priceSuffix && <span className="text-[13px] font-normal text-ink-muted">{p.priceSuffix}</span>}
        </p>
        {eligible ? (
          <button type="button" onClick={() => setContact(true)} className="inline-flex h-11 items-center gap-2 rounded-full bg-char-700 px-5 text-[14px] font-medium text-white cursor-pointer">
            <MessageText1 size={16} color="currentColor" />
            Contact agency
          </button>
        ) : (
          <Link href="/home#agencies" className="inline-flex h-11 items-center gap-2 rounded-full bg-char-700 px-5 text-[14px] font-medium text-white">
            View agency
          </Link>
        )}
      </div>

      <InquiryDrawer p={p} open={contact} onClose={() => setContact(false)} />

      {note && <div className="animate-pop-in fixed bottom-24 left-1/2 z-[90] -translate-x-1/2 rounded-full bg-char-700 px-4 py-2.5 text-[13px] font-medium text-white shadow-[var(--shadow-pop)] lg:bottom-8">{note}</div>}
    </div>
  );
}
