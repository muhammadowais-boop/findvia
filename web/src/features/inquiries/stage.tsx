import { Call, Mobile, Sms } from "iconsax-react";
import { cn } from "@/lib/cn";
import type { InquiryStage } from "@/data/dashboard";

export const STAGES: InquiryStage[] = ["New", "Contacted", "Interested", "Closed"];
export const channelIcon = { App: Mobile, Call: Call, Email: Sms };

/** Same soft pills as the dashboard's Recent inquiries table. */
export const stageStyle: Record<InquiryStage, { pill: string; dot: string }> = {
  New: { pill: "bg-mustard-100 text-mustard-700", dot: "bg-mustard-500" },
  Contacted: { pill: "bg-mist-100 text-ink-strong", dot: "bg-char-300" },
  Interested: { pill: "bg-char-700 text-white", dot: "bg-mustard-400" },
  Closed: { pill: "bg-transparent text-ink-muted ring-1 ring-inset ring-line", dot: "bg-mist-200" },
};

export function StagePill({ stage, className }: { stage: InquiryStage; className?: string }) {
  const s = stageStyle[stage];
  return (
    <span className={cn("inline-flex h-7 min-w-[96px] items-center justify-center gap-1.5 rounded-full px-3 text-xs font-medium", s.pill, className)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", s.dot)} />
      {stage}
    </span>
  );
}
