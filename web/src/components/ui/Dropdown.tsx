"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown2, TickCircle } from "iconsax-react";
import { cn } from "@/lib/cn";

export function useClickOutside<T extends HTMLElement>(onOutside: () => void) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onOutside();
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onOutside();
    document.addEventListener("mousedown", handler);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("keydown", esc);
    };
  }, [onOutside]);
  return ref;
}

export function Dropdown<T extends string>({
  value,
  options,
  onChange,
  icon,
  align = "right",
  size = "md",
  label,
}: {
  value: T;
  options: readonly T[];
  onChange: (v: T) => void;
  icon?: React.ReactNode;
  align?: "left" | "right";
  size?: "sm" | "md";
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useClickOutside<HTMLDivElement>(() => setOpen(false));

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "inline-flex shrink-0 items-center gap-2 whitespace-nowrap border border-line bg-surface font-medium text-ink-strong transition-colors duration-200 hover:border-mist-200 hover:bg-mist-50 cursor-pointer",
          size === "md" ? "h-10 rounded-[12px] px-3.5 text-sm" : "h-8 rounded-[10px] px-3 text-[13px]",
          open && "border-mist-200 bg-mist-50",
        )}
      >
        {icon}
        <span>{value}</span>
        <ArrowDown2
          size={14}
          color="currentColor"
          className={cn("text-ink-subtle transition-transform duration-200", open && "rotate-180")}
        />
      </button>
      {open && (
        <ul
          role="listbox"
          className={cn(
            "animate-pop-in absolute z-30 mt-2 min-w-[180px] rounded-[14px] border border-line bg-surface p-1.5 shadow-[var(--shadow-pop)]",
            align === "right" ? "right-0" : "left-0",
          )}
        >
          {options.map((o) => (
            <li key={o}>
              <button
                type="button"
                role="option"
                aria-selected={o === value}
                onClick={() => {
                  onChange(o);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-center justify-between gap-3 rounded-[10px] px-3 py-2 text-left text-[13px] transition-colors cursor-pointer",
                  o === value ? "bg-mist-50 font-medium text-char-700" : "text-ink hover:bg-mist-50",
                )}
              >
                {o}
                {o === value && <TickCircle size={16} variant="Bold" color="currentColor" className="text-char-700" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
