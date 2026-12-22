"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { photo } from "./SiteSections";

/** Three US property types. Photos: Unsplash (brownstone by Bee, @bee_bee_bee). */
const PANELS = [
  { id: "1570129477492-45c003edd2be", alt: "Colonial-style family home with a porch and front lawn", pos: "50% 62%" },
  { id: "1555109307-f7d9da25c244", alt: "Empire State Building rising above Midtown Manhattan", pos: "50% 35%" },
  { id: "1786254554660-4bb2deb40831", alt: "Row of Brooklyn brownstones with iron railings and stoops", pos: "50% 55%" },
];

const FIRST_MS = 2400; // equal-width opening beat before the first expansion
const HOLD_MS = 6200; // time each panel stays emphasised
const EASE = "cubic-bezier(0.65, 0, 0.35, 1)"; // slow ease-in-out
/* One grade across all three photos so they read as a single backdrop. */
const GRADE = "contrast(1.06) saturate(1.06) brightness(0.98)"; // light cinematic lift, natural colour kept

/**
 * Seamless full-bleed backdrop of three photos. Opens at equal widths, then emphasis moves
 * left → centre → right on a slow loop (active ≈ 46% width). Purely decorative: content sits above it.
 * Reduced-motion keeps the equal-width still.
 */
export function HeroCollage({ className }: { className?: string }) {
  const [active, setActive] = useState(-1); // -1 = all equal
  const [still, setStill] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setStill(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (still) {
      setActive(-1);
      return;
    }
    const t = setTimeout(() => setActive((a) => (a + 1) % PANELS.length), active === -1 ? FIRST_MS : HOLD_MS);
    return () => clearTimeout(t);
  }, [active, still]);

  return (
    <div className={cn("flex overflow-hidden", className)} aria-hidden>
      {PANELS.map((p, i) => {
        const on = i === active;
        return (
          <div
            key={p.id}
            className="relative h-full min-w-0 overflow-hidden"
            style={{ flexGrow: on ? 1.7 : 1, flexBasis: 0, transition: `flex-grow 2200ms ${EASE}`, willChange: "flex-grow" }}
          >
            <img
              src={photo(p.id, 2000)}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
              style={{ objectPosition: p.pos, filter: GRADE, transform: `scale(${on ? 1.03 : 1.1})`, transition: `transform 3200ms ${EASE}` }}
            />
          </div>
        );
      })}
    </div>
  );
}
