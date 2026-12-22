"use client";

import { useState } from "react";
import { ArrowRight2, Call, Mobile, Send2, Sms } from "iconsax-react";
import { cn } from "@/lib/cn";
import { Card, CardHeader } from "@/components/ui/Card";
import { TabPill } from "@/components/ui/TabPill";
import { ArrowButton } from "@/components/ui/ArrowButton";
import { Avatar } from "@/components/ui/Avatar";
import { PropertyImage } from "@/components/ui/PropertyImage";
import { inquiries, pipelineCounts, properties, type InquiryStage } from "@/data/dashboard";

type StageFilter = "All stages" | InquiryStage;

const channelIcon = { App: Mobile, Call: Call, Email: Sms };
const stageKeys = Object.keys(pipelineCounts) as InquiryStage[];

/** Soft filled status pills — mustard marks what needs attention, charcoal what is progressing. */
const badge: Record<InquiryStage, { pill: string; dot: string }> = {
  New: { pill: "bg-mustard-100 text-mustard-700", dot: "bg-mustard-500" },
  Contacted: { pill: "bg-mist-100 text-ink-strong", dot: "bg-char-300" },
  Interested: { pill: "bg-char-700 text-white", dot: "bg-mustard-400" },
  Closed: { pill: "bg-transparent text-ink-muted ring-1 ring-inset ring-line", dot: "bg-mist-200" },
};

const th = "pb-3 text-left text-[13px] font-normal text-ink-muted whitespace-nowrap";
/** Rows shown on the dashboard; the full list lives in the inquiry pipeline. */
const MAX_ROWS = 4;
const td = "py-3 align-middle";

export function RecentInquiries() {
  const [stage, setStage] = useState<StageFilter>("All stages");
  const list = inquiries.filter((i) => stage === "All stages" || i.stage === stage).slice(0, MAX_ROWS);
  const total = Object.values(pipelineCounts).reduce((a, b) => a + b, 0);

  const filters: { key: StageFilter; label: string; count: number }[] = [
    { key: "All stages", label: "All", count: total },
    ...stageKeys.map((s) => ({ key: s as StageFilter, label: s, count: pipelineCounts[s] })),
  ];

  return (
    <Card className="col-span-12 flex min-w-0 flex-col xl:col-span-8">
      <CardHeader
        title="Recent inquiries"
        subtitle="Latest requests from the customer app"
        action={<ArrowButton label="Open inquiry pipeline" />}
      />

      {/* Filter bar — animated Tab Pill */}
      <TabPill value={stage} items={filters} onChange={setStage} label="Filter by stage" className="mt-5 self-start" />

      <div className="mt-5">
        <div className="-mx-2 overflow-x-auto px-2">
        <table className="w-full min-w-[620px] table-fixed border-separate border-spacing-0">
          <colgroup>
            <col />
            <col className="w-[184px]" />
            <col className="w-[92px]" />
            <col className="w-[108px]" />
            <col className="w-[48px]" />
          </colgroup>
          <thead>
            <tr>
              <th className={cn(th, "pl-3")}>Customer</th>
              <th className={th}>Property</th>
              <th className={th}>Received</th>
              <th className={th}>Status</th>
              <th className={cn(th, "pr-2 text-right")}>Action</th>
            </tr>
          </thead>
          <tbody>
            {list.length === 0 && (
              <tr>
                <td colSpan={5} className="py-12 text-center text-sm text-ink-muted">
                  No inquiries in this stage.
                </td>
              </tr>
            )}
            {list.map((inq, idx) => {
              const p = properties.find((x) => x.id === inq.propertyId)!;
              const Ch = channelIcon[inq.channel];
              const b = badge[inq.stage];
              return (
                <tr key={inq.id} className="group">
                  {/* Customer */}
                  <td className={cn(td, "rounded-l-[16px] pl-3 transition-colors duration-200 group-hover:bg-panel")}>
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar initials={inq.initials} src={inq.photo} alt={inq.customer} size={44} tone={idx} />
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-medium text-ink-strong">{inq.customer}</p>
                        <p className="mt-0.5 truncate pr-4 text-[12.5px] text-ink-muted" title={inq.message}>{inq.message}</p>
                      </div>
                    </div>
                  </td>

                  {/* Property */}
                  <td className={cn(td, "transition-colors duration-200 group-hover:bg-panel")}>
                    <div className="flex min-w-0 items-center gap-2.5">
                      <PropertyImage src={p.image} label={p.imageLabel} alt={p.name} className="h-11 w-11 shrink-0 rounded-[12px]" />
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-medium text-ink-strong">{p.name}</p>
                        <p className="mt-0.5 text-xs text-ink-muted">
                          {inq.intent} · {p.type}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Received */}
                  <td className={cn(td, "transition-colors duration-200 group-hover:bg-panel")}>
                    <p className="text-[13px] text-ink-strong">{inq.time}</p>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-muted">
                      <Ch size={12} color="currentColor" />
                      {inq.channel}
                    </p>
                  </td>

                  {/* Status */}
                  <td className={cn(td, "transition-colors duration-200 group-hover:bg-panel")}>
                    <span className={cn("inline-flex h-7 min-w-[96px] items-center justify-center gap-1.5 rounded-full px-3 text-xs font-medium", b.pill)}>
                      <span className={cn("h-1.5 w-1.5 rounded-full", b.dot)} />
                      {inq.stage}
                    </span>
                  </td>

                  {/* Action */}
                  <td className={cn(td, "rounded-r-[16px] pr-2 text-right transition-colors duration-200 group-hover:bg-panel")}>
                    <button
                      type="button"
                      aria-label={`Reply to ${inq.customer}`}
                      title="Reply"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-ink-strong transition-all duration-200 ease-[var(--ease-out-soft)] hover:border-char-700 hover:bg-char-700 hover:text-white group-hover:border-mist-200 cursor-pointer"
                    >
                      <Send2 size={16} color="currentColor" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        </div>
      </div>
      <div className="min-h-3 flex-1" />

      <div className="mt-auto flex items-center justify-between border-t border-line-soft pt-4 text-[13px]">
        <span className="text-ink-muted tabular">
          Showing {list.length} of {stage === "All stages" ? total : pipelineCounts[stage]} {stage === "All stages" ? "open" : stage.toLowerCase()} inquiries
        </span>
        <button type="button" className="inline-flex items-center gap-1 font-medium text-ink-strong transition-colors hover:text-char-500 cursor-pointer">
          Open inquiry pipeline
          <ArrowRight2 size={14} color="currentColor" />
        </button>
      </div>
    </Card>
  );
}
