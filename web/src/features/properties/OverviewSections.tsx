"use client";

import { useState } from "react";
import {
  ArrowDown2,
  ArrowUp2,
  Book,
  Building4,
  Buildings,
  Buildings2,
  Bus,
  Car,
  Clock,
  Drop,
  Element4,
  Eye,
  Flag,
  Grid1,
  InfoCircle,
  Key,
  Lamp,
  MagicStar,
  Monitor,
  People,
  Profile2User,
  Routing,
  Shop,
  SmartHome,
  Sun1,
  TickCircle,
  Tree,
  VolumeSlash,
  Weight,
} from "iconsax-react";
import { cn } from "@/lib/cn";
import type { PropertyRecord } from "@/data/catalog";
import { fallbackNeighbourhood, neighbourhoods } from "@/data/neighbourhoods";

/* ------------------------------------------------------------------ About + neighbourhood scores */

type ScoreKey = keyof (typeof fallbackNeighbourhood)["scores"];

/** Plain-language label for each score band, like the reference ("Car required", "Silent zone"…). */
const SCORE_META: Record<ScoreKey, { icon: typeof Routing; bands: [number, string, string][] }> = {
  walk: {
    icon: Routing,
    bands: [
      [8, "Very walkable", "Most errands on foot"],
      [5, "Somewhat walkable", "Some errands on foot"],
      [0, "Car required", "Almost all errands need a car"],
    ],
  },
  transit: {
    icon: Bus,
    bands: [
      [8, "Excellent transit", "Rail or subway within walking distance"],
      [4, "Some transit", "Bus routes nearby"],
      [0, "Minimal transit", "Taxi or car for most trips"],
    ],
  },
  family: {
    icon: Profile2User,
    bands: [
      [8, "Family favourite", "Schools and parks close by"],
      [5, "Family friendly", "Schools within a short drive"],
      [0, "Few family amenities", "Schools and parks further out"],
    ],
  },
  quiet: {
    icon: VolumeSlash,
    bands: [
      [8, "Very quiet", "Little traffic or nearby noise"],
      [5, "Moderate noise", "Some traffic at peak hours"],
      [0, "Lively", "Busy streets and evening activity"],
    ],
  },
  essentials: {
    icon: Shop,
    bands: [
      [8, "Everything nearby", "Groceries and cafés within minutes"],
      [5, "Essentials close", "Daily needs a short drive away"],
      [0, "Plan ahead", "Most shops need a drive"],
    ],
  },
};

const ORDER: ScoreKey[] = ["walk", "transit", "family", "quiet", "essentials"];

export function AboutSection({ p }: { p: PropertyRecord }) {
  const [more, setMore] = useState(false);
  const n = neighbourhoods[p.location] ?? fallbackNeighbourhood;

  return (
    <section>
      <h3 className="flex items-center gap-2 text-[18px] font-medium tracking-[-0.015em] text-ink-strong">
        <MagicStar size={18} color="currentColor" className="text-mustard-500" />
        About {p.location}
        <span title="Neighbourhood scores are indicative, based on Findvia agent insights." className="text-ink-subtle">
          <InfoCircle size={15} variant="Bold" color="currentColor" />
        </span>
      </h3>

      <div className="relative mt-3">
        <p className={cn("text-[15px] leading-7 text-ink", !more && "line-clamp-3")}>
          {p.description} {n.about}
        </p>
        {!more && <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-7 bg-gradient-to-t from-surface to-transparent" />}
      </div>
      <button
        type="button"
        onClick={() => setMore((m) => !m)}
        className="mt-1.5 inline-flex items-center gap-1 text-[14px] font-medium text-ink-strong transition-colors hover:text-mustard-600 cursor-pointer"
      >
        {more ? "Show less" : "Show more"}
        {more ? <ArrowUp2 size={14} color="currentColor" /> : <ArrowDown2 size={14} color="currentColor" />}
      </button>

      <NeighbourhoodScores p={p} className="mt-4" />
    </section>
  );
}

/** Neighbourhood insight cards (walkability, transit, family, noise, essentials) for a listing's community. */
export function NeighbourhoodScores({ p, className }: { p: PropertyRecord; className?: string }) {
  const n = neighbourhoods[p.location] ?? fallbackNeighbourhood;
  return (
      <div className={cn("grid grid-cols-2 gap-2.5 sm:grid-cols-3", className)}>
        {ORDER.map((k) => {
          const v = n.scores[k];
          const meta = SCORE_META[k];
          const [, title, note] = meta.bands.find(([min]) => v >= min)!;
          const Icon = meta.icon;
          return (
            <div key={k} className="rounded-[16px] p-3.5 ring-1 ring-inset ring-line transition-colors hover:bg-mist-50">
              <div className="flex items-start justify-between gap-2">
                <Icon size={20} color="currentColor" className="text-ink-strong" />
                <p className="border-b border-dashed border-line pb-0.5 text-[14px] font-semibold text-ink-strong tabular">
                  {v.toFixed(1)}
                  <span className="text-[12px] font-normal text-ink-muted"> /10</span>
                </p>
              </div>
              <p className="mt-3 text-[14px] font-medium leading-5 text-ink-strong">{title}</p>
              <p className="mt-0.5 text-[12.5px] leading-5 text-ink-muted">{note}</p>
            </div>
          );
        })}
      </div>
  );
}

/* ------------------------------------------------------------------ Features / amenities */

/** Iconsax icon for an amenity label (first keyword that matches). */
const AMENITY_ICONS: [RegExp, typeof Routing][] = [
  [/pool|hot tub/i, Drop],
  [/parking|garage/i, Car],
  [/guest suite|staff/i, Profile2User],
  [/smart/i, SmartHome],
  [/balcony|terrace|deck/i, Buildings],
  [/gym/i, Weight],
  [/concierge|doorman|valet/i, Key],
  [/garden|backyard|park/i, Tree],
  [/study|office/i, Book],
  [/elevator/i, Building4],
  [/built out/i, Element4],
  [/bart|metro/i, Bus],
  [/24\/7/i, Clock],
  [/beach|dock/i, Sun1],
  [/kids/i, People],
  [/furnished/i, Lamp],
  [/theater|cinema/i, Monitor],
  [/corner/i, Grid1],
  [/golf/i, Flag],
  [/duplex/i, Buildings2],
  [/view/i, Eye],
];
const iconFor = (a: string) => AMENITY_ICONS.find(([re]) => re.test(a))?.[1] ?? TickCircle;

const VISIBLE = 5;

export function AmenitiesSection({ p }: { p: PropertyRecord }) {
  const [all, setAll] = useState(false);
  const extra = p.amenities.length - VISIBLE;
  const shown = all || extra <= 0 ? p.amenities : p.amenities.slice(0, VISIBLE);

  return (
    <section className="rounded-[20px] p-5 ring-1 ring-inset ring-line">
      <h3 className="text-[17px] font-medium tracking-[-0.015em] text-ink-strong">Features &amp; amenities</h3>
      <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
        {shown.map((a) => {
          const Icon = iconFor(a);
          return (
            <li key={a} className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-mustard-50 text-mustard-600 ring-1 ring-inset ring-mustard-100">
                <Icon size={18} variant="Linear" color="currentColor" />
              </span>
              <span className="line-clamp-2 text-[13.5px] leading-[18px] text-ink-strong">{a}</span>
            </li>
          );
        })}
        {extra > 0 && (
          <li className="flex items-center">
            <button
              type="button"
              onClick={() => setAll((v) => !v)}
              className="text-[13.5px] font-medium text-mustard-700 underline-offset-4 transition-colors hover:underline cursor-pointer"
            >
              {all ? "Show fewer" : `+ ${extra} more`}
            </button>
          </li>
        )}
      </ul>
    </section>
  );
}
