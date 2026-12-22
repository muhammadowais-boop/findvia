import { cn } from "@/lib/cn";
import type { InquiryStage, ListingStatus } from "@/data/dashboard";

type Status = InquiryStage | ListingStatus | "For sale" | "For rent" | "Featured";

const styles: Record<Status, string> = {
  New: "bg-mustard-50 text-mustard-700 ring-mustard-200",
  Contacted: "bg-char-100/60 text-char-700 ring-char-200",
  Interested: "bg-char-700 text-white ring-char-700",
  Closed: "bg-line-soft text-ink-muted ring-line",
  Draft: "bg-line-soft text-ink-muted ring-line",
  Published: "bg-success-soft text-success ring-success/20",
  Unpublished: "bg-line-soft text-ink-subtle ring-line",
  Sold: "bg-char-100/60 text-char-700 ring-char-200",
  Rented: "bg-mustard-50 text-mustard-700 ring-mustard-200",
  "For sale": "bg-white text-char-700 ring-white",
  "For rent": "bg-white text-char-700 ring-white",
  Featured: "bg-mustard-500 text-char-950 ring-mustard-500",
};

const dot: Partial<Record<Status, string>> = {
  New: "bg-mustard-500",

  Interested: "bg-white",
  Closed: "bg-ink-subtle",
  Published: "bg-success",
  Draft: "bg-ink-subtle",
  Sold: "bg-char-600",
  Rented: "bg-mustard-500",
};

export function StatusChip({ status, className }: { status: Status; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium ring-1 ring-inset whitespace-nowrap",
        styles[status],
        className,
      )}
    >
      {dot[status] && <span className={cn("h-1.5 w-1.5 rounded-full", dot[status])} />}
      {status}
    </span>
  );
}
