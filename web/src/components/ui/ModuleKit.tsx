"use client";

import { useState } from "react";
import { ArrowUp, More } from "iconsax-react";
import { cn } from "@/lib/cn";
import { Card } from "./Card";
import { useClickOutside } from "./Dropdown";
import { TabPill } from "./TabPill";

/** Module page title row — same scale as the dashboard greeting. */
export function ModuleHeader({ eyebrow, title, actions }: { eyebrow?: string; title: string; actions?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div>
        {eyebrow && <p className="text-[13px] text-ink-muted">{eyebrow}</p>}
        <h1 className="mt-1 text-[26px] font-medium leading-8 tracking-[-0.03em] text-ink-strong sm:text-[30px] sm:leading-9">{title}</h1>
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  );
}

/** Compact overview metric: label, value (with optional muted unit), optional delta pill and caption. */
export function Metric({
  label,
  value,
  unit,
  delta,
  caption,
  icon,
  children,
}: {
  label: string;
  value: string;
  unit?: string;
  delta?: string;
  caption?: string;
  icon?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <Card className="flex min-w-0 flex-col gap-3 p-5 max-sm:gap-2 max-sm:p-4">
      <div className="flex items-center justify-between">
        <p className="text-[13px] text-ink-muted">{label}</p>
        {icon && <span className="flex h-8 w-8 items-center justify-center rounded-full bg-panel text-ink-strong">{icon}</span>}
      </div>
      <div className="flex items-end gap-2.5">
        <p className="text-[26px] font-medium leading-8 tracking-[-0.035em] text-ink-strong tabular sm:text-[30px] sm:leading-9">
          {value}
          {unit && <span className="ml-1 text-ink-subtle">{unit}</span>}
        </p>
        {delta && (
          <span className="mb-1.5 inline-flex items-center gap-0.5 rounded-full bg-success-soft px-1.5 py-0.5 text-[11px] font-semibold text-success tabular">
            <ArrowUp size={10} color="currentColor" />
            {delta}
          </span>
        )}
      </div>
      {caption && <p className="-mt-1.5 text-xs text-ink-muted">{caption}</p>}
      {children}
    </Card>
  );
}

/** Pill tabs with counts — animated Tab Pill. */
export function CountTabs<T extends string>({ value, tabs, onChange }: { value: T; tabs: { key: T; label: string; count?: number }[]; onChange: (v: T) => void }) {
  return <TabPill value={value} items={tabs} onChange={onChange} />;
}

/** Icon-only view switch (grid / table / board) — animated Tab Pill. */
export function ViewSwitch<T extends string>({ value, options, onChange }: { value: T; options: { key: T; label: string; icon: React.ReactNode }[]; onChange: (v: T) => void }) {
  return <TabPill value={value} label="View" items={options.map((o) => ({ key: o.key, label: o.icon, ariaLabel: o.label }))} onChange={onChange} />;
}

/** Kebab menu for row / card actions. */
export function ActionMenu({ items, label = "More actions", light }: { items: { label: string; icon?: React.ReactNode; onClick: () => void; danger?: boolean }[]; label?: string; light?: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useClickOutside<HTMLDivElement>(() => setOpen(false));
  return (
    <div className="relative" ref={ref} onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-full transition-colors duration-200 cursor-pointer",
          light ? "bg-white/95 text-ink-strong hover:bg-white" : "border border-line bg-surface text-ink-strong hover:bg-mist-50",
        )}
      >
        <More size={16} color="currentColor" className="rotate-90" />
      </button>
      {open && (
        <ul role="menu" className="animate-pop-in absolute right-0 z-30 mt-2 min-w-[184px] rounded-[14px] border border-line bg-surface p-1.5 shadow-[var(--shadow-pop)]">
          {items.map((it) => (
            <li key={it.label}>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  it.onClick();
                }}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-left text-[13px] transition-colors hover:bg-mist-50 cursor-pointer",
                  it.danger ? "text-danger" : "text-ink-strong",
                )}
              >
                {it.icon && <span className="text-ink-muted">{it.icon}</span>}
                {it.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Empty state used inside lists and boards. */
export function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[20px] border border-dashed border-char-200 px-6 py-14 text-center">
      <p className="text-[15px] font-medium text-ink-strong">{title}</p>
      <p className="mt-1 max-w-xs text-[13px] text-ink-muted">{text}</p>
    </div>
  );
}
