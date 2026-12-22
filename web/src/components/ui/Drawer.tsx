"use client";

import { useEffect } from "react";
import { CloseCircle } from "iconsax-react";
import { cn } from "@/lib/cn";

/** Right-hand panel for details and forms. Esc and backdrop click close it. */
export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  width = 560,
  footer,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  width?: number;
  footer?: React.ReactNode;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", esc);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", esc);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
      <button type="button" aria-label="Close panel" onClick={onClose} className="animate-[fade-in_200ms_ease-out] absolute inset-0 bg-char-900/25 backdrop-blur-[2px] cursor-default" />
      <aside
        className="animate-[drawer-in_320ms_var(--ease-out-soft)] relative m-3 flex max-h-[calc(100vh-24px)] w-full flex-col overflow-hidden rounded-[24px] bg-surface shadow-[var(--shadow-pop)]"
        style={{ maxWidth: width }}
      >
        <header className="flex items-start justify-between gap-4 border-b border-line-soft px-6 py-5">
          <div className="min-w-0">
            <h2 className="truncate text-[18px] font-medium tracking-[-0.015em] text-ink-strong">{title}</h2>
            {subtitle && <div className="mt-0.5 text-[13px] text-ink-muted">{subtitle}</div>}
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="-mr-1 rounded-full p-1 text-ink-subtle transition-colors hover:text-ink-strong cursor-pointer">
            <CloseCircle size={24} color="currentColor" />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer && <footer className={cn("flex items-center gap-2 border-t border-line-soft px-6 py-4")}>{footer}</footer>}
      </aside>
    </div>
  );
}
