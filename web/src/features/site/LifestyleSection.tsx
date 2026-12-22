"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUp, Home2, Location } from "iconsax-react";
import { cn } from "@/lib/cn";
import { lifestyleCount, lifestyles, type Lifestyle } from "@/data/lifestyles";
import { WRAP, photo } from "./SiteSections";
import { Reveal } from "./Reveal";

const N = lifestyles.length;
const EASE = "cubic-bezier(0.65, 0, 0.35, 1)";
const DURATION = 700;
const GAP = 22;

/**
 * Card geometry at full size (scaled by `k` to the available width).
 * Slot 0 = centre, 1 = adjacent, 2 = outer. Cards sit on a gentle curve: x is centre-to-centre
 * spacing (card halves + 22px gap), y lowers each step slightly, r tilts outwards.
 */
const SLOTS = [
  { w: 360, h: 480, x: 0, y: 0, r: 0, z: 30 },
  { w: 320, h: 427, x: 180 + GAP + 160, y: 20, r: 8, z: 20 },
  { w: 280, h: 373, x: 180 + GAP + 320 + GAP + 140, y: 60, r: 16, z: 10 },
];
const FULL_SPAN = SLOTS[2].x * 2 + SLOTS[2].w + 60; // all five cards incl. tilt spill ≈ 1708px
const THREE_SPAN = SLOTS[1].x * 2 + SLOTS[1].w + 40; // centre + adjacents ≈ 1084px

/** Scale so all five cards fit on desktop; on smaller screens the outer pair peeks in from the edges. */


function scaleFor(width: number) {
  if (width >= 1024) return Math.min(1, width / FULL_SPAN);
  if (width >= 640) return Math.min(1, width / THREE_SPAN);
  return (width * 0.7) / SLOTS[0].w;
}

/** Signed shortest distance from the active index on a loop of N cards. */
const offsetOf = (i: number, active: number) => {
  let d = (i - active + N) % N;
  if (d > N / 2) d -= N;
  return d;
};

function Card({ l, d, k, front, wrapped, duration, onClick }: { l: Lifestyle; d: number; k: number; front: boolean; wrapped: boolean; duration: number; onClick: () => void }) {
  const s = SLOTS[Math.min(Math.abs(d), 2)];
  const sign = Math.sign(d);
  const count = lifestyleCount(l);
  const w = s.w * k;
  const h = s.h * k;
  const cy = (SLOTS[0].h / 2 + s.y) * k; // vertical centre on the curve
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={front ? `${l.title}: browse ${count} featured homes` : `Show ${l.title}`}
      aria-current={front ? "true" : undefined}
      className="group absolute left-1/2 top-0 cursor-pointer text-left"
      style={{
        width: w,
        height: h,
        zIndex: s.z,
        transform: `translate(calc(-50% + ${sign * s.x * k}px), ${cy - h / 2}px) rotate(${sign * s.r}deg)`,
        // A card that wraps from one end of the loop to the other fades in place instead of sweeping across.
        transition: wrapped ? "none" : `transform ${duration}ms ${EASE}, width ${duration}ms ${EASE}, height ${duration}ms ${EASE}`,
        animation: wrapped && duration ? `fade-in ${duration}ms ${EASE} both` : undefined,
      }}
    >
      <div className="relative h-full w-full overflow-hidden rounded-[28px] bg-mist-100">
        <img
          src={photo(l.photo, 900)}
          alt={`${l.title} — ${l.caption}`}
          draggable={false}
          className="h-full w-full select-none object-cover transition-transform duration-[1200ms] ease-[var(--ease-out-soft)] group-hover:scale-[1.05]"
          style={{ filter: "saturate(1.04) contrast(1.03)" }}
        />
        {/* Localized shades behind the text only */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-char-950/45 to-transparent" />
        {/* Bottom: soft progressive blur of the photo (strongest at the edge, fading upward) + a light charcoal tint */}
        {/* Blurred copy of the same photo, faded in by a soft mask — reads as a progressive blur and stays smooth when the card is rotated */}
        <img
          src={photo(l.photo, 500)}
          alt=""
          aria-hidden
          draggable={false}
          className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover transition-transform duration-[1200ms] ease-[var(--ease-out-soft)] group-hover:scale-[1.05]"
          style={{
            filter: "blur(18px) saturate(1.1)",
            transform: "scale(1.08)",
            maskImage: "linear-gradient(to bottom, transparent 38%, rgba(0,0,0,0.55) 58%, #000 78%)",
            WebkitMaskImage: "linear-gradient(to bottom, transparent 38%, rgba(0,0,0,0.55) 58%, #000 78%)",
          }}
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[60%] bg-[linear-gradient(to_top,rgba(16,17,22,0.62)_0%,rgba(16,17,22,0.38)_35%,rgba(16,17,22,0.12)_65%,rgba(16,17,22,0)_100%)]" />

        <p className="absolute left-4 top-4 max-w-[68%] text-[16px] font-medium leading-5 text-white sm:left-5 sm:top-5">{l.title}</p>
        <span
          className={cn(
            "absolute right-3.5 top-3.5 flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-300 sm:right-4 sm:top-4",
            front ? "bg-mustard-500 text-char-950" : "bg-white text-ink-strong group-hover:bg-mustard-500",
          )}
        >
          <ArrowUp size={16} color="currentColor" className="rotate-45" />
        </span>

        <div className="absolute inset-x-4 bottom-4 text-white sm:inset-x-5 sm:bottom-5">
          <p className="line-clamp-2 text-[14px] leading-5 text-white/90">{l.blurb}</p>
          <div className="mt-3 flex items-center justify-between gap-3 border-t border-white/20 pt-3">
            <span className="flex min-w-0 items-center gap-1.5 text-[13px] text-white/90">
              <Location size={15} color="currentColor" className="shrink-0" />
              <span className="truncate">{l.caption}</span>
            </span>
            <span className="flex shrink-0 items-center gap-1.5 text-[13px] font-medium tabular">
              <Home2 size={15} color="currentColor" />
              {front ? `${count} featured` : count}
            </span>
          </div>
        </div>
      </div>
    </button>
  );
}

/**
 * "Explore by lifestyle": centred heading, a curved fan carousel of five lifestyle cards, and
 * Previous / pagination / Next controls underneath. Arrows, dots, ←/→ keys, dragging/swiping or
 * clicking a side card rotate the loop; clicking the centre card filters Featured homes.
 */
export function LifestyleSection({ onSelect }: { onSelect: (l: Lifestyle) => void }) {
  const [active, setActive] = useState(0);
  const [k, setK] = useState(0.8);
  const [duration, setDuration] = useState(DURATION);
  const stage = useRef<HTMLDivElement>(null);
  const prev = useRef(active);
  const drag = useRef<{ x: number; moved: boolean } | null>(null);

  const step = useCallback((dir: number) => setActive((a) => (a + dir + N) % N), []);

  // Fit the arc to the stage width.
  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setK(scaleFor(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setDuration(0);
  }, []);

  // Keyboard: ← / → rotate the arc when focus is inside the section.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!document.getElementById("lifestyles")?.contains(document.activeElement)) return;
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step]);

  // Cards that jumped across the loop on this change (outer-left ↔ outer-right).
  const wrappedIds = new Set(
    lifestyles.filter((_, i) => {
      const before = offsetOf(i, prev.current);
      const now = offsetOf(i, active);
      return Math.abs(before - now) > 2;
    }).map((l) => l.id),
  );
  useEffect(() => {
    prev.current = active;
  }, [active]);

  // Tallest extent on the curve: outer card bottom (240 + 60 + 186) plus its tilt spill (~40) at full size.
  const height = 530 * k + 8;

  return (
    <section
      id="lifestyles"
      className={cn("relative isolate overflow-hidden bg-[linear-gradient(180deg,#FFFFFF_0%,#F5EFE1_50%,#FFFFFF_100%)] py-20 lg:py-24", WRAP)}
    >
      <Reveal className="mx-auto flex max-w-[860px] flex-col items-center text-center">
        <span className="inline-flex h-8 items-center rounded-full bg-white px-3.5 text-[13px] font-medium uppercase tracking-[0.1em] text-ink-muted ring-1 ring-inset ring-line">
          Explore by lifestyle
        </span>
        <h2 className="mt-5 text-balance text-[34px] font-medium leading-[1.1] tracking-[-0.035em] text-ink-strong sm:text-[48px] lg:text-[56px]">
          <span className="block">A place for every lifestyle.</span>
          <span className="block">
            A home for <span className="text-mustard-600">every chapter</span>.
          </span>
        </h2>
        <p className="mt-4 max-w-[560px] text-balance text-[16px] leading-7 text-ink-muted sm:text-[17px]">Discover neighborhoods, spaces and homes that reflect your lifestyle.</p>
      </Reveal>

      {/* Stage — ~90% of the viewport width */}
      <div
        ref={stage}
        className="relative mx-auto mt-10 w-full max-w-[1760px] touch-pan-y select-none lg:mt-12 lg:w-[90vw]"
        style={{ height }}
        aria-roledescription="carousel"
        aria-label="Lifestyles"
        onPointerDown={(e) => (drag.current = { x: e.clientX, moved: false })}
        onPointerMove={(e) => {
          if (drag.current && Math.abs(e.clientX - drag.current.x) > 8) drag.current.moved = true;
        }}
        onPointerUp={(e) => {
          const g = drag.current;
          drag.current = null;
          if (!g) return;
          const dx = e.clientX - g.x;
          if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
        }}
        onClickCapture={(e) => {
          // Suppress the click that ends a drag.
          if (drag.current?.moved) e.stopPropagation();
        }}
        onPointerLeave={() => (drag.current = null)}
      >
        {/* Restrained champagne light behind the centre card */}
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 -z-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(232,213,166,0.55),rgba(232,213,166,0))]"
          style={{ width: 760 * k, height: 620 * k }}
        />
        {lifestyles.map((l, i) => {
          const d = offsetOf(i, active);
          const wrapped = wrappedIds.has(l.id);
          return (
            <Card
              key={wrapped ? `${l.id}-${active}` : l.id}
              l={l}
              d={d}
              k={k}
              front={d === 0}
              wrapped={wrapped}
              duration={duration}
              onClick={() => (d === 0 ? onSelect(l) : setActive(i))}
            />
          );
        })}
      </div>

      {/* Controls below the carousel */}
      <div className="mt-8 flex items-center justify-center gap-4 lg:mt-10">
        <button
          type="button"
          onClick={() => step(-1)}
          aria-label="Previous lifestyle"
          className="flex h-11 w-14 items-center justify-center rounded-full bg-white text-ink-strong ring-1 ring-inset ring-line transition-colors hover:bg-char-700 hover:text-white hover:ring-char-700 cursor-pointer"
        >
          <ArrowLeft size={18} color="currentColor" />
        </button>
        <div className="flex items-center gap-1.5" role="tablist" aria-label="Choose a lifestyle">
          {lifestyles.map((l, i) => (
            <button
              key={l.id}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-label={l.title}
              onClick={() => setActive(i)}
              className={cn("h-2 rounded-full transition-all duration-500 cursor-pointer", i === active ? "w-7 bg-char-700" : "w-2 bg-char-200 hover:bg-char-300")}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => step(1)}
          aria-label="Next lifestyle"
          className="flex h-11 w-14 items-center justify-center rounded-full bg-char-700 text-white transition-colors hover:bg-char-950 cursor-pointer"
        >
          <ArrowRight size={18} color="currentColor" />
        </button>
      </div>
      <p className="mt-3 text-center text-[14px] text-ink-muted" aria-live="polite">
        <span className="font-medium text-ink-strong">{lifestyles[active].title}</span> · {lifestyleCount(lifestyles[active])} featured homes
      </p>
    </section>
  );
}
