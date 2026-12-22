"use client";

import { SearchNormal1 } from "iconsax-react";
import { cn } from "@/lib/cn";

const control =
  "w-full rounded-[12px] border border-line bg-surface px-3.5 text-[14px] text-ink-strong placeholder:text-ink-subtle transition-[border-color,box-shadow] duration-200 hover:border-mist-200 focus:border-char-300 focus:outline-none focus:shadow-[0_0_0_4px_rgba(25,27,35,0.06)]";

export function Field({ label, hint, children, className }: { label: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 block text-[13px] font-medium text-ink">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink-muted">{hint}</span>}
    </label>
  );
}

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn(control, "h-11", props.className)} />;
}

export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cn(control, "min-h-[96px] resize-none py-3 leading-6", props.className)} />;
}

export function Select<T extends string>({ value, options, onChange, className }: { value: T; options: readonly T[]; onChange: (v: T) => void; className?: string }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value as T)} className={cn(control, "h-11 appearance-none bg-[length:14px] bg-[right_14px_center] bg-no-repeat pr-9 cursor-pointer", className)} style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23B2B2B7' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")" }}>
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
  );
}

/** Choice chips for small option sets (amenities, deal type). */
export function ChipToggle({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        "inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium ring-1 ring-inset transition-colors duration-200 cursor-pointer",
        on ? "bg-char-700 text-white ring-char-700" : "bg-surface text-ink ring-line hover:bg-mist-50",
      )}
    >
      {children}
    </button>
  );
}

export function SearchInput({ value, onChange, placeholder, className }: { value: string; onChange: (v: string) => void; placeholder: string; className?: string }) {
  return (
    <label className={cn("group flex h-10 items-center gap-2.5 rounded-[12px] border border-line bg-surface px-3.5 transition-all duration-200 focus-within:border-char-300 focus-within:shadow-[0_0_0_4px_rgba(25,27,35,0.06)] hover:border-mist-200", className)}>
      <SearchNormal1 size={16} color="currentColor" className="shrink-0 text-ink-subtle group-focus-within:text-ink-strong" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="w-full bg-transparent text-[13px] text-ink-strong placeholder:text-ink-subtle focus:outline-none" />
    </label>
  );
}
