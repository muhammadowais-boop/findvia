"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CloseCircle, HambergerMenu } from "iconsax-react";
import { cn } from "@/lib/cn";
import { Logo } from "@/components/brand/Logo";
import { WRAP } from "./SiteSections";
import { ToolsMenu } from "./tools/ToolsMenu";
import { Fragment } from "react";

/** "Agency sign in" target: the dashboard deployment when the website is hosted on its own (NEXT_PUBLIC_DASHBOARD_URL), else this app's dashboard at "/". */
const DASHBOARD_HREF = process.env.NEXT_PUBLIC_DASHBOARD_URL || "/";

const NAV = ["Buy", "Rent", "Sold", "Agencies", "Guides"] as const;
type Deal = "Buy" | "Rent" | "Sold";

/**
 * Customer-facing navigation shared by the landing, browse and property pages.
 * `overlay` — transparent with white type over a hero photo, turning solid once the page scrolls.
 * `onDeal` — on the landing page Buy/Rent/Sold switch the search in place; elsewhere they link to /properties.
 */
export function SiteHeader({ overlay = false, deal, onDeal }: { overlay?: boolean; deal?: Deal; onDeal?: (d: Deal) => void }) {
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    if (!overlay) return;
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [overlay]);
  const solid = !overlay || scrolled || menu;
  const onLanding = !!onDeal;

  const hrefFor = (n: (typeof NAV)[number]) => {
    if (n === "Agencies") return onLanding ? "#agencies" : "/home#agencies";
    if (n === "Guides") return "/tools/neighborhood-guides";
    return onLanding ? "#top" : `/properties?deal=${n}`;
  };

  return (
    <header
      className={cn(
        "inset-x-0 top-0 z-50 transition-[background-color,border-color,box-shadow] duration-500",
        overlay ? "fixed" : "sticky",
        solid ? "border-b border-line-soft bg-white/95 backdrop-blur" : "border-b border-transparent bg-transparent",
        WRAP,
      )}
    >
      <div className="flex h-[72px] items-center justify-between gap-6">
        <Link href={onLanding ? "#top" : "/home"} aria-label="Findvia home">
          <Logo height={30} tone={solid ? "dark" : "light"} />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
          {NAV.map((n) => {
            const active = n !== "Agencies" && n !== "Guides" && deal === n;
            return (
              <Fragment key={n}>
              {n === "Guides" && <ToolsMenu solid={solid} />}
              <Link
                key={n}
                href={hrefFor(n)}
                onClick={() => onDeal && n !== "Agencies" && n !== "Guides" && onDeal(n)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative py-1 text-[15px] font-medium transition-colors after:absolute after:inset-x-0 after:-bottom-[23px] after:h-0.5 after:rounded-full",
                  solid
                    ? active
                      ? "text-ink-strong after:bg-char-700"
                      : "text-ink-muted hover:text-ink-strong"
                    : active
                      ? "text-white after:bg-white"
                      : "text-white/75 hover:text-white",
                )}
              >
                {n}
              </Link>
              </Fragment>
            );
          })}
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href={DASHBOARD_HREF}
            className={cn("hidden h-11 items-center rounded-full px-5 text-[15px] font-medium transition-colors sm:inline-flex", solid ? "text-ink-strong hover:bg-mist-50" : "text-white hover:bg-white/15")}
          >
            Agency sign in
          </Link>
          <Link
            href={onLanding ? "#agencies" : "/home#agencies"}
            className={cn(
              "hidden h-11 items-center rounded-full px-5 text-[15px] font-medium transition-colors sm:inline-flex",
              solid ? "bg-char-700 text-white hover:bg-char-950" : "bg-white text-ink-strong hover:bg-mist-50",
            )}
          >
            List a property
          </Link>
          <button
            type="button"
            aria-label={menu ? "Close menu" : "Open menu"}
            aria-expanded={menu}
            onClick={() => setMenu((m) => !m)}
            className={cn("flex h-11 w-11 items-center justify-center rounded-full ring-1 ring-inset transition-colors lg:hidden cursor-pointer", solid ? "text-ink-strong ring-line" : "text-white ring-white/60")}
          >
            {menu ? <CloseCircle size={19} color="currentColor" /> : <HambergerMenu size={19} color="currentColor" />}
          </button>
        </div>
      </div>
      {menu && (
        <div className="animate-pop-in mb-3 rounded-[20px] bg-white p-2 shadow-[var(--shadow-pop)] lg:hidden">
          {NAV.map((n) => (
            <Link
              key={n}
              href={onLanding && n !== "Agencies" && n !== "Guides" ? "#listings" : hrefFor(n)}
              onClick={() => setMenu(false)}
              className="block rounded-[12px] px-3 py-3 text-[16px] font-medium text-ink-strong hover:bg-mist-50"
            >
              {n}
            </Link>
          ))}
          <Link href="/tools" onClick={() => setMenu(false)} className="block rounded-[12px] px-3 py-3 text-[16px] font-medium text-ink-strong hover:bg-mist-50">
            Tools
          </Link>
          <div className="mt-2 grid grid-cols-2 gap-2 p-1">
            <Link href={DASHBOARD_HREF} className="flex h-11 items-center justify-center rounded-full text-[15px] font-medium ring-1 ring-inset ring-line">
              Agency sign in
            </Link>
            <Link href={onLanding ? "#agencies" : "/home#agencies"} className="flex h-11 items-center justify-center rounded-full bg-char-700 text-[15px] font-medium text-white">
              List a property
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
