"use client";

import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { cn } from "@/lib/cn";

/**
 * Tab Pill — a white pill slides under the active tab on the grey track.
 *
 * Ported from designbookmark.com/motion/tab-pill. Two springs, one per pill edge:
 * the edge facing the move is stiff ("lead"), the other is soft ("trail"), so the
 * pill stretches toward the new tab and then pulls its tail in.
 *
 * Spring values ("stiffness damping") are the ones the original component runs with:
 *   lead  620 40   trail  170 19
 * Same integrator as the original motion.js: semi-implicit Euler, dt capped at 1/30s,
 * 4 sub-steps per frame. With reduced motion, damping becomes critical (2·√k): no overshoot.
 */

const LEAD = { k: 620, c: 40 };
const TRAIL = { k: 170, c: 19 };

type Spring = { x: number; v: number; t: number; k: number; c: number };

const spring = (x: number): Spring => ({ x, v: 0, t: x, k: 400, c: 30 });
const step = (s: Spring, dt: number) => {
  const a = -s.k * (s.x - s.t) - s.c * s.v;
  s.v += a * dt;
  s.x += s.v * dt;
};
const settled = (s: Spring) => Math.abs(s.x - s.t) < 0.05 && Math.abs(s.v) < 0.05;

export type TabPillItem<T extends string> = { key: T; label: React.ReactNode; count?: number; ariaLabel?: string };

export function TabPill<T extends string>({
  value,
  items,
  onChange,
  fill,
  size = "md",
  className,
  label,
}: {
  value: T;
  items: TabPillItem<T>[];
  onChange: (v: T) => void;
  /** Stretch tabs to fill the track width. */
  fill?: boolean;
  size?: "sm" | "md";
  className?: string;
  label?: string;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const A = useRef(spring(0)); // left edge
  const B = useRef(spring(0)); // right edge
  const cur = useRef(-1);
  const raf = useRef(0);
  const last = useRef(0);
  const reduce = useRef(false);

  const render = () => {
    const pill = pillRef.current;
    if (!pill) return;
    pill.style.transform = `translateX(${A.current.x.toFixed(2)}px)`;
    pill.style.width = `${Math.max(0, B.current.x - A.current.x).toFixed(2)}px`;
  };

  const loop = useCallback((now: number) => {
    const dt = Math.min((now - last.current) / 1000, 1 / 30);
    last.current = now;
    const sub = 4;
    for (let i = 0; i < sub; i++) {
      step(A.current, dt / sub);
      step(B.current, dt / sub);
    }
    render();
    if (settled(A.current) && settled(B.current)) {
      A.current.x = A.current.t;
      B.current.x = B.current.t;
      render();
      raf.current = 0;
      return;
    }
    raf.current = requestAnimationFrame(loop);
  }, []);

  const tune = (s: Spring, p: { k: number; c: number }) => {
    s.k = p.k;
    s.c = reduce.current ? 2 * Math.sqrt(p.k) : p.c;
  };

  const pick = useCallback(
    (i: number, snap: boolean) => {
      const el = tabRefs.current[i];
      if (!el) return;
      const dir = i > cur.current ? 1 : -1;
      cur.current = i;
      A.current.t = el.offsetLeft;
      B.current.t = el.offsetLeft + el.offsetWidth;
      if (dir > 0) {
        tune(B.current, LEAD);
        tune(A.current, TRAIL);
      } else {
        tune(A.current, LEAD);
        tune(B.current, TRAIL);
      }
      if (snap) {
        A.current.x = A.current.t;
        B.current.x = B.current.t;
        A.current.v = B.current.v = 0;
        render();
        return;
      }
      if (!raf.current) {
        last.current = performance.now();
        raf.current = requestAnimationFrame(loop);
      }
    },
    [loop],
  );

  const index = Math.max(0, items.findIndex((t) => t.key === value));

  // First paint: place the pill without animating.
  useLayoutEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    pick(index, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Selection changes animate.
  useLayoutEffect(() => {
    if (cur.current === -1 || index === cur.current) return;
    pick(index, false);
  }, [index, pick]);

  // Labels or counts changed size: retarget the current tab without restarting the motion.
  useLayoutEffect(() => {
    const el = tabRefs.current[cur.current];
    if (!el) return;
    A.current.t = el.offsetLeft;
    B.current.t = el.offsetLeft + el.offsetWidth;
    if (!raf.current && (!settled(A.current) || !settled(B.current))) {
      last.current = performance.now();
      raf.current = requestAnimationFrame(loop);
    }
  }, [items, loop]);

  // Track resizes (responsive layouts, font load): snap to the new geometry.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const ro = new ResizeObserver(() => {
      if (!raf.current) pick(cur.current, true);
    });
    ro.observe(track);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
  }, [pick]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (index + (e.key === "ArrowRight" ? 1 : -1) + items.length) % items.length;
    onChange(items[next].key);
    tabRefs.current[next]?.focus();
  };

  return (
    <div
      ref={trackRef}
      role="tablist"
      aria-label={label}
      onKeyDown={onKey}
      className={cn(
        "relative max-w-full items-center overflow-x-auto rounded-full tab-track p-1 [scrollbar-width:none]",
        fill ? "flex" : "inline-flex",
        className,
      )}
    >
      <span
        ref={pillRef}
        aria-hidden
        className="pointer-events-none absolute bottom-1 left-0 top-1 rounded-full bg-surface shadow-[0_1px_3px_rgba(25,27,35,0.10),0_0_0_0.5px_rgba(25,27,35,0.06)] will-change-[transform,width]"
      />
      {items.map((t, i) => {
        const on = i === index;
        return (
          <button
            key={t.key}
            ref={(el) => {
              tabRefs.current[i] = el;
            }}
            role="tab"
            type="button"
            aria-selected={on}
            aria-label={t.ariaLabel}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(t.key)}
            className={cn(
              "relative z-[1] flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full text-[13px] transition-colors duration-[250ms] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-char-300",
              size === "sm" ? "h-7 px-3" : "h-8 px-3.5 max-sm:h-9",
              fill && "flex-1",
              on ? "font-medium text-ink-strong" : "text-ink-muted hover:text-ink-strong",
            )}
          >
            {t.label}
            {t.count != null && <span className={cn("text-xs tabular", on ? "text-ink-muted" : "text-ink-subtle")}>{t.count}</span>}
          </button>
        );
      })}
    </div>
  );
}
