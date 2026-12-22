"use client";

import { useState } from "react";
import { ArrowLeft2, ArrowRight2, Location, TickCircle } from "iconsax-react";
import { cn } from "@/lib/cn";
import { Drawer } from "@/components/ui/Drawer";
import { Button } from "@/components/ui/Button";
import { ChipToggle, Field, Select, TextArea, TextInput } from "@/components/ui/Field";
import { PropertyImage } from "@/components/ui/PropertyImage";
import { StatusChip } from "@/components/ui/StatusChip";
import type { PropertyRecord } from "@/data/catalog";
import { useAppData } from "@/store/AppData";
import { formatPrice, priceValue, propertyTypes } from "./shared";

const STEPS = ["Basics", "Specs & amenities", "Location", "Media & branch", "Preview"] as const;
const AMENITIES = ["Private pool", "Ocean view", "City view", "Balcony", "Backyard", "Gym", "Pool", "Guest suite", "Smart home", "Furnished", "2-car garage", "Doorman"];
const STATES = ["California", "Texas", "Florida", "New York", "Arizona", "Illinois", "Georgia"] as const;
/** Listing reference prefix per branch. */
const REF: Record<string, string> = { b1: "LA", b2: "SF", b3: "ATX", b4: "MIA" };
const PHOTOS = ["p7.jpg", "p9.jpg", "p17.jpg", "p8.jpg", "p16.jpg", "p18.jpg", "p13.jpg", "p14.jpg"];

type Draft = {
  name: string;
  deal: "sale" | "rent";
  type: (typeof propertyTypes)[number];
  price: string;
  description: string;
  beds: string;
  baths: string;
  area: string;
  amenities: string[];
  community: string;
  state: (typeof STATES)[number];
  branchName: string;
  cover: string;
  gallery: string[];
};

function toDraft(p: PropertyRecord | undefined, branchName: string): Draft {
  return {
    name: p?.name ?? "",
    deal: p?.deal ?? "sale",
    type: p?.type ?? "Apartment",
    price: p ? String(priceValue(p)) : "",
    description: p?.description ?? "",
    beds: p?.beds ? String(p.beds) : "",
    baths: p?.baths ? String(p.baths) : "",
    area: p?.area.replace(/[^\d]/g, "") ?? "",
    amenities: p?.amenities ?? [],
    community: p?.location ?? "",
    state: "California",
    branchName: branchName,
    cover: p?.image ?? PHOTOS[0],
    gallery: p?.gallery ?? [PHOTOS[0]],
  };
}

/** Five-step add / edit flow: Basics → Specs → Location → Media & branch → Preview & publish. */
export function PropertyForm({ property, onClose }: { property?: PropertyRecord; onClose: () => void }) {
  const { branches, saveProperty, toast } = useAppData();
  const editing = !!property;
  const [step, setStep] = useState(0);
  const [d, setD] = useState<Draft>(() => toDraft(property, branches.find((b) => b.id === property?.branchId)?.name ?? branches[0].name));
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));

  const stepValid = [
    d.name.trim().length > 2 && Number(d.price) > 0,
    Number(d.area) > 0,
    d.community.trim().length > 1,
    !!d.cover,
    true,
  ];
  const canNext = stepValid[step];

  const branch = branches.find((b) => b.name === d.branchName)!;
  const preview: PropertyRecord = {
    ...(property ?? {
      id: `p${Date.now()}`,
      views: 0,
      inquiries: 0,
      saves: 0,
      ref: `HE-${REF[branch.id] ?? branch.state.slice(0, 2).toUpperCase()}-${1100 + Math.floor(Math.random() * 80)}`,
      listed: "Draft",
      imageLabel: "New",
      status: "Draft" as const,
    }),
    name: d.name.trim(),
    deal: d.deal,
    type: d.type,
    price: formatPrice(Number(d.price)),
    priceSuffix: d.deal === "rent" ? "/mo" : undefined,
    beds: d.beds ? Number(d.beds) : undefined,
    baths: d.baths ? Number(d.baths) : undefined,
    area: `${Number(d.area).toLocaleString()} sqft`,
    amenities: d.amenities,
    location: d.community.trim(),
    description: d.description.trim() || "Description to follow.",
    branchId: branch.id,
    agent: branch.manager.name,
    image: d.cover,
    gallery: [d.cover, ...d.gallery.filter((g) => g !== d.cover)].slice(0, 4),
    updated: "Dec 10, 2026",
  };

  const finish = (publish: boolean) => {
    saveProperty({ ...preview, status: publish ? "Published" : editing ? preview.status : "Draft", listed: publish && preview.listed === "Draft" ? "Dec 10, 2026" : preview.listed });
    toast(publish ? `${preview.name} is live in the app` : editing ? "Changes saved" : `${preview.name} saved as a draft`);
    onClose();
  };

  return (
    <Drawer
      open
      onClose={onClose}
      width={640}
      title={editing ? `Edit ${property!.name}` : "Add property"}
      subtitle={`Step ${step + 1} of ${STEPS.length} · ${STEPS[step]}`}
      footer={
        <>
          {step > 0 ? (
            <Button variant="ghost" icon={<ArrowLeft2 size={16} color="currentColor" />} onClick={() => setStep((s) => s - 1)}>
              Back
            </Button>
          ) : (
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
          )}
          <div className="ml-auto flex gap-2">
            {step < STEPS.length - 1 ? (
              <Button disabled={!canNext} iconRight={<ArrowRight2 size={16} color="currentColor" />} onClick={() => setStep((s) => s + 1)}>
                Continue
              </Button>
            ) : (
              <>
                <Button variant="secondary" onClick={() => finish(false)}>
                  {editing ? "Save changes" : "Save as draft"}
                </Button>
                <Button onClick={() => finish(true)}>{editing && property!.status === "Published" ? "Save & keep live" : "Publish listing"}</Button>
              </>
            )}
          </div>
        </>
      }
    >
      {/* Stepper */}
      <ol className="mb-6 grid grid-cols-5 gap-2">
        {STEPS.map((s, i) => (
          <li key={s}>
            <button
              type="button"
              onClick={() => i < step && setStep(i)}
              disabled={i > step}
              className="w-full text-left disabled:cursor-default cursor-pointer"
            >
              <span className={cn("block h-1 rounded-full transition-colors duration-300", i <= step ? "bg-char-700" : "bg-mist-100")} />
              <span className={cn("mt-2 block truncate text-xs", i === step ? "font-medium text-ink-strong" : "text-ink-muted")}>{s}</span>
            </button>
          </li>
        ))}
      </ol>

      {step === 0 && (
        <div className="space-y-4">
          <Field label="Listing title">
            <TextInput value={d.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Palm Crest Villa" autoFocus />
          </Field>
          <Field label="Listing type">
            <div className="flex gap-2">
              <ChipToggle on={d.deal === "sale"} onClick={() => set("deal", "sale")}>
                For sale
              </ChipToggle>
              <ChipToggle on={d.deal === "rent"} onClick={() => set("deal", "rent")}>
                For rent
              </ChipToggle>
            </div>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Property type">
              <Select value={d.type} options={propertyTypes} onChange={(v) => set("type", v)} />
            </Field>
            <Field label={d.deal === "rent" ? "Monthly rent (USD)" : "Price (USD)"} hint={Number(d.price) > 0 ? formatPrice(Number(d.price)) + (d.deal === "rent" ? " per month" : "") : undefined}>
              <TextInput inputMode="numeric" value={d.price} onChange={(e) => set("price", e.target.value.replace(/[^\d]/g, ""))} placeholder={d.deal === "rent" ? "3500" : "850000"} />
            </Field>
          </div>
          <Field label="Description">
            <TextArea value={d.description} onChange={(e) => set("description", e.target.value)} placeholder="What makes this property stand out?" />
          </Field>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <Field label="Bedrooms">
              <TextInput inputMode="numeric" value={d.beds} onChange={(e) => set("beds", e.target.value.replace(/[^\d]/g, ""))} placeholder="3" />
            </Field>
            <Field label="Bathrooms">
              <TextInput inputMode="numeric" value={d.baths} onChange={(e) => set("baths", e.target.value.replace(/[^\d]/g, ""))} placeholder="3" />
            </Field>
            <Field label="Built-up area (sqft)">
              <TextInput inputMode="numeric" value={d.area} onChange={(e) => set("area", e.target.value.replace(/[^\d]/g, ""))} placeholder="1960" />
            </Field>
          </div>
          <Field label="Amenities" hint={`${d.amenities.length} selected`}>
            <div className="flex flex-wrap gap-2">
              {AMENITIES.map((a) => (
                <ChipToggle key={a} on={d.amenities.includes(a)} onClick={() => set("amenities", d.amenities.includes(a) ? d.amenities.filter((x) => x !== a) : [...d.amenities, a])}>
                  {a}
                </ChipToggle>
              ))}
            </div>
          </Field>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Community / area">
              <TextInput value={d.community} onChange={(e) => set("community", e.target.value)} placeholder="Noe Valley, San Francisco" />
            </Field>
            <Field label="State">
              <Select value={d.state} options={STATES} onChange={(v) => set("state", v)} />
            </Field>
          </div>
          <div className="relative flex h-[220px] items-center justify-center overflow-hidden rounded-[18px] bg-panel ring-1 ring-line">
            <div className="absolute inset-0 opacity-60" style={{ backgroundImage: "radial-gradient(#D2D3D7 1.2px, transparent 1.2px)", backgroundSize: "14px 14px" }} />
            <div className="relative flex flex-col items-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-char-700 text-white shadow-[var(--shadow-pop)] ring-4 ring-white">
                <Location size={20} variant="Bold" color="currentColor" />
              </span>
              <p className="mt-2 text-[13px] font-medium text-ink-strong">{d.community || "Set a community"}</p>
              <p className="text-xs text-ink-muted">{d.state}, USA · pin is shown on the app map</p>
            </div>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-5">
          <Field label="Photos" hint="Tap to add or remove. Star a photo to make it the cover.">
            <div className="grid grid-cols-4 gap-2">
              {PHOTOS.map((ph) => {
                const inSet = d.gallery.includes(ph);
                const cover = d.cover === ph;
                return (
                  <div key={ph} className={cn("relative overflow-hidden rounded-[14px] ring-2 transition-all", cover ? "ring-mustard-500" : inSet ? "ring-char-700" : "ring-transparent")}>
                    <button
                      type="button"
                      aria-pressed={inSet}
                      onClick={() => set("gallery", inSet ? d.gallery.filter((g) => g !== ph) : [...d.gallery, ph])}
                      className={cn("block w-full cursor-pointer", !inSet && "opacity-55 hover:opacity-90")}
                    >
                      <PropertyImage src={ph} label="" alt="" className="h-[84px]" />
                    </button>
                    {inSet && (
                      <button
                        type="button"
                        onClick={() => set("cover", ph)}
                        className={cn("absolute bottom-1.5 left-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold cursor-pointer", cover ? "bg-mustard-500 text-char-950" : "bg-white/95 text-ink-strong")}
                      >
                        {cover ? "Cover" : "Set cover"}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </Field>
          <Field label="Branch" hint={`Listing agent: ${branch.manager.name}`}>
            <Select value={d.branchName} options={branches.map((b) => b.name)} onChange={(v) => set("branchName", v)} />
          </Field>
        </div>
      )}

      {step === 4 && (
        <div>
          <p className="mb-3 text-[13px] text-ink-muted">This is how the listing appears in the customer app.</p>
          <div className="overflow-hidden rounded-[22px] card-edge p-2">
            <PropertyImage src={preview.image} label="" alt={preview.name} className="h-[220px] rounded-[16px]" />
            <div className="px-3 pb-3 pt-4">
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-[17px] font-medium text-ink-strong">{preview.name}</p>
                <p className="text-[17px] font-medium text-ink-strong tabular">
                  {preview.price}
                  {preview.priceSuffix && <span className="text-[13px] text-ink-subtle">{preview.priceSuffix}</span>}
                </p>
              </div>
              <p className="mt-1 text-[13px] text-ink-muted">
                {preview.location}, {d.state} · {preview.type}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <StatusChip status={preview.deal === "sale" ? "For sale" : "For rent"} className="ring-line" />
                {[preview.beds && `${preview.beds} beds`, preview.baths && `${preview.baths} baths`, preview.area].filter(Boolean).map((s) => (
                  <span key={String(s)} className="rounded-full bg-mist-50 px-2.5 py-1 text-[11px] font-medium text-ink ring-1 ring-inset ring-line">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <ul className="mt-4 space-y-1.5 text-[13px] text-ink">
            {[`${preview.gallery.length} photos`, `${preview.amenities.length} amenities`, `${branch.name} branch · ${branch.manager.name}`].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <TickCircle size={15} variant="Bold" color="currentColor" className="text-success" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      )}
    </Drawer>
  );
}
