"use client";

import { useState } from "react";
import { ArrowLeft2, ArrowRight2, Location, Star1 } from "iconsax-react";
import { cn } from "@/lib/cn";
import { PropertyImage } from "@/components/ui/PropertyImage";
import { ArrowButton } from "@/components/ui/ArrowButton";
import { featuredSlides, properties } from "@/data/dashboard";

/** Photo-led featured listing — the visual anchor at the top of the dashboard. */
export function FeaturedShowcase() {
  const [slide, setSlide] = useState(0);
  const s = featuredSlides[slide];
  const p = properties.find((x) => x.id === s.propertyId)!;
  const go = (d: number) => setSlide((i) => (i + d + featuredSlides.length) % featuredSlides.length);

  return (
    <section className="group/hero relative col-span-12 min-h-[320px] lg:col-span-5 overflow-hidden rounded-[24px] bg-char-900">
      <div className="absolute inset-0">
        <PropertyImage
          key={s.image}
          src={s.image}
          label={s.imageLabel}
          alt={p.name}
          tone="dark"
          className="animate-fade-up h-full w-full"
          imgClassName="transition-transform duration-[1200ms] ease-[var(--ease-out-soft)] group-hover/hero:scale-[1.04]"
        />
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[60%] bg-gradient-to-t from-black/70 via-black/25 to-transparent" />

      <div className="absolute inset-x-5 top-5 flex items-center justify-between">
        <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-white px-3 text-xs font-medium text-ink-strong">
          <Star1 size={13} variant="Bold" color="currentColor" className="text-mustard-500" />
          {s.note}
        </span>
        <div className="flex gap-1.5">
          {[
            { d: -1, I: ArrowLeft2, l: "Previous" },
            { d: 1, I: ArrowRight2, l: "Next" },
          ].map(({ d, I, l }) => (
            <button
              key={l}
              type="button"
              aria-label={`${l} featured property`}
              onClick={() => go(d)}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-ink-strong transition-all duration-200 hover:bg-white cursor-pointer"
            >
              <I size={16} color="currentColor" />
            </button>
          ))}
        </div>
      </div>

      <div key={p.id} className="animate-fade-up absolute inset-x-5 bottom-5 flex items-end justify-between gap-4 text-white">
        <div className="min-w-0">
          <div className="mb-2 flex gap-1.5">
            {featuredSlides.map((f, i) => (
              <button
                key={f.propertyId}
                type="button"
                aria-label={`Show slide ${i + 1}`}
                onClick={() => setSlide(i)}
                className={cn("h-1 rounded-full transition-all duration-300 cursor-pointer", i === slide ? "w-6 bg-mustard-500" : "w-2 bg-white/50 hover:bg-white/80")}
              />
            ))}
          </div>
          <h2 className="text-[24px] font-semibold leading-8 tracking-[-0.03em]">{p.name}</h2>
          <p className="mt-1 flex items-center gap-1.5 text-[13px] text-white/80">
            <Location size={14} color="currentColor" />
            {p.location}
          </p>
          <p className="mt-2 text-lg font-medium tabular">
            <span className="text-white/60">$</span>
            {p.price.replace("$", "")}
            {p.priceSuffix && <span className="text-sm text-white/60">{p.priceSuffix}</span>}
          </p>
        </div>
        <ArrowButton label={`Open ${p.name}`} className="border-0" />
      </div>
    </section>
  );
}
