"use client";

import Link from "next/link";
import { ArrowRight, ArrowRight2 } from "iconsax-react";
import { cn } from "@/lib/cn";
import { SiteHeader } from "../SiteHeader";
import { SiteFooter, WRAP } from "../SiteSections";
import { TOOLS } from "./tools";

/**
 * Shared layout for every customer tool page: breadcrumb, a soft ivory → champagne hero band with the title,
 * the tool card overlapping the band, optional content below, a "More tools" row and the site footer.
 */
export function ToolShell({
  slug,
  title,
  subtitle,
  width = "max-w-[880px]",
  children,
  below,
}: {
  slug: string;
  title: string;
  subtitle: string;
  /** Max width of the tool card. */
  width?: string;
  children: React.ReactNode;
  /** Sections under the tool card (popular calculations, guides, notes). */
  below?: React.ReactNode;
}) {
  const others = TOOLS.filter((t) => t.slug !== slug).slice(0, 4);
  return (
    <div className="min-h-screen bg-surface">
      <SiteHeader />
      <main>
        {/* Hero band */}
        <section className={cn("relative overflow-hidden bg-[linear-gradient(115deg,#F8F5ED_0%,#FBF7EE_45%,#F3E8CC_100%)] pb-40 pt-6", WRAP)}>
          <span aria-hidden className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full bg-mustard-200/40 blur-3xl" />
          <span aria-hidden className="pointer-events-none absolute -left-10 bottom-0 h-40 w-40 rounded-full border-[10px] border-white/70" />
          <nav aria-label="Breadcrumb" className="relative flex items-center gap-1.5 text-[13px] text-ink-muted">
            <Link href="/home" className="hover:text-ink-strong">
              Findvia
            </Link>
            <ArrowRight2 size={12} color="currentColor" />
            <Link href="/tools" className="hover:text-ink-strong">
              Tools
            </Link>
            {slug !== "hub" && (
              <>
                <ArrowRight2 size={12} color="currentColor" />
                <span className="text-ink-strong">{title}</span>
              </>
            )}
          </nav>
          <div className="relative mx-auto mt-10 max-w-[720px] text-center">
            <h1 className="text-[32px] font-medium leading-[1.1] tracking-[-0.035em] text-ink-strong sm:text-[40px]">{title}</h1>
            <p className="mt-3 text-[15px] leading-6 text-ink-muted sm:text-[17px] sm:leading-7">{subtitle}</p>
          </div>
        </section>

        {/* Tool card overlapping the band */}
        <section className={cn("relative -mt-28", WRAP)}>
          <div className={cn("mx-auto rounded-[24px] bg-white p-5 shadow-[0_24px_60px_-30px_rgba(25,27,35,0.35)] ring-1 ring-line-soft sm:p-7", width)}>{children}</div>
        </section>

        {below && <div className={cn("mx-auto mt-14 max-w-[1240px]", WRAP)}>{below}</div>}

        {/* More tools */}
        {slug !== "hub" && (
          <section className={cn("mx-auto mt-16 max-w-[1240px] pb-20", WRAP)}>
            <div className="flex flex-col gap-4 rounded-[24px] bg-ivory p-5 ring-1 ring-inset ring-mustard-100 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <p className="text-[18px] font-medium tracking-[-0.02em] text-ink-strong">Every property tool in one place</p>
                <p className="mt-1 text-[14px] text-ink-muted">Calculators, converters and neighborhood guides for buyers and renters.</p>
              </div>
              <Link href="/tools" className="inline-flex h-11 shrink-0 items-center gap-2 self-start rounded-full bg-char-700 px-5 text-[14px] font-medium text-white transition-colors hover:bg-char-950 sm:self-auto">
                All tools
                <ArrowRight size={16} color="currentColor" />
              </Link>
            </div>
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {others.map(({ slug: s, title: t, desc, href, Icon }) => (
                <Link key={s} href={href} className="group flex gap-3 rounded-[18px] bg-white p-4 ring-1 ring-inset ring-line-soft transition-shadow hover:shadow-[0_14px_30px_-20px_rgba(25,27,35,0.4)]">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-ivory text-mustard-700">
                    <Icon size={20} color="currentColor" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[14px] font-medium text-ink-strong group-hover:text-mustard-700">{t}</span>
                    <span className="mt-0.5 block text-[13px] leading-5 text-ink-muted">{desc}</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

/** Small uppercase-free section label used inside tool cards. */
export function ToolLabel({ children }: { children: React.ReactNode }) {
  return <p className="text-[13px] font-medium text-ink-muted">{children}</p>;
}
