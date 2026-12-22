import { ArrowRight } from "iconsax-react";
import { cn } from "@/lib/cn";

/** Round "open" button used on cards (↗). `solid` = charcoal fill, otherwise white. */
export function ArrowButton({ label, solid, className }: { label: string; solid?: boolean; className?: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(
        "group/arrow flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-all duration-200 ease-[var(--ease-out-soft)] cursor-pointer",
        solid
          ? "bg-char-700 text-white hover:bg-char-800"
          : "border border-line bg-surface text-ink-strong hover:border-mist-200 hover:bg-mist-50",
        className,
      )}
    >
      <ArrowRight
        size={17}
        color="currentColor"
        className="-rotate-45 transition-transform duration-200 group-hover/arrow:-translate-y-px group-hover/arrow:translate-x-px"
      />
    </button>
  );
}
