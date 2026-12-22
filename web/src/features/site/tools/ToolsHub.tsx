"use client";

import Link from "next/link";
import { ArrowRight2 } from "iconsax-react";
import { ToolShell } from "./ToolShell";
import { TOOLS } from "./tools";

/** /tools — every customer tool on one page. */
export function ToolsHub() {
  return (
    <ToolShell slug="hub" title="Findvia Tools" subtitle="Calculators, converters and neighborhood guides to help you plan your next move." width="max-w-[1040px]">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {TOOLS.map(({ slug, title, desc, href, Icon, isNew }) => (
          <Link key={slug} href={href} className="group flex items-center gap-4 rounded-[18px] p-4 ring-1 ring-inset ring-line-soft transition-colors hover:bg-ivory hover:ring-mustard-100">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-ivory text-mustard-700 transition-colors group-hover:bg-white">
              <Icon size={22} color="currentColor" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2 text-[16px] font-medium text-ink-strong">
                {title}
                {isNew && <span className="rounded-full bg-mustard-500 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-char-950">New</span>}
              </span>
              <span className="mt-0.5 block text-[14px] leading-5 text-ink-muted">{desc}</span>
            </span>
            <ArrowRight2 size={16} color="currentColor" className="shrink-0 text-ink-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-ink-strong" />
          </Link>
        ))}
      </div>
    </ToolShell>
  );
}
