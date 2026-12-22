"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowDown2, ArrowRight } from "iconsax-react";
import { cn } from "@/lib/cn";
import { TOOLS } from "./tools";

/** Header "Tools" item with a two-column mega menu (opens on hover or click; Escape / outside click closes). */
export function ToolsMenu({ solid }: { solid: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const enter = () => {
    if (timer.current) clearTimeout(timer.current);
    setOpen(true);
  };
  const leave = () => {
    timer.current = setTimeout(() => setOpen(false), 140);
  };

  return (
    <div ref={ref} className="relative" onMouseEnter={enter} onMouseLeave={leave}>
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "flex items-center gap-1 rounded-full py-1 text-[15px] font-medium transition-colors cursor-pointer",
          solid ? (open ? "text-ink-strong" : "text-ink-muted hover:text-ink-strong") : open ? "text-white" : "text-white/75 hover:text-white",
        )}
      >
        Tools
        <ArrowDown2 size={13} color="currentColor" className={cn("transition-transform duration-200", open && "rotate-180")} />
      </button>

      {open && (
        <div className="absolute left-1/2 top-full z-50 -translate-x-1/2 pt-5">
          <div className="animate-pop-in w-[min(760px,calc(100vw-48px))] rounded-[24px] bg-white p-3 shadow-[0_30px_70px_-30px_rgba(25,27,35,0.45)] ring-1 ring-line-soft">
            <div className="grid grid-cols-2 gap-1">
              {TOOLS.map(({ slug, title, desc, href, Icon, isNew }) => (
                <Link key={slug} href={href} onClick={() => setOpen(false)} className="group flex gap-3 rounded-[16px] p-3 transition-colors hover:bg-ivory">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-ivory text-mustard-700 transition-colors group-hover:bg-white">
                    <Icon size={20} color="currentColor" />
                  </span>
                  <span className="min-w-0">
                    <span className="flex items-center gap-2 text-[15px] font-medium text-ink-strong">
                      {title}
                      {isNew && <span className="rounded-full bg-mustard-500 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-char-950">New</span>}
                    </span>
                    <span className="mt-0.5 block text-[13px] leading-5 text-ink-muted">{desc}</span>
                  </span>
                </Link>
              ))}
            </div>
            <Link href="/tools" onClick={() => setOpen(false)} className="mt-2 flex items-center justify-between rounded-[16px] bg-mist-50 px-4 py-3 text-[14px] font-medium text-ink-strong transition-colors hover:bg-ivory">
              Every property tool in one place
              <span className="inline-flex items-center gap-1.5 text-mustard-700">
                All tools <ArrowRight size={15} color="currentColor" />
              </span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
