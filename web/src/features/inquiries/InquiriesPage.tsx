"use client";

import { useMemo, useState } from "react";
import { Calendar2, Kanban, MessageText1, RowVertical, Timer1, UserTick } from "iconsax-react";
import { Dropdown } from "@/components/ui/Dropdown";
import { SearchInput } from "@/components/ui/Field";
import { CountTabs, EmptyState, Metric, ModuleHeader, ViewSwitch } from "@/components/ui/ModuleKit";
import { inquiryTotals, propertyById } from "@/data/catalog";
import type { InquiryStage } from "@/data/dashboard";
import { useAppData } from "@/store/AppData";
import { InquiryBoard, InquiryTable } from "./InquiryViews";
import { InquiryDetail } from "./InquiryDetail";
import { STAGES } from "./stage";

type StageTab = "all" | InquiryStage;
const INTENTS = ["Buy & rent", "Buy", "Rent"] as const;

export function InquiriesPage() {
  const { inquiries, branches, setInquiryStage, toast } = useAppData();
  const [view, setView] = useState<"table" | "board">("board");
  const [stage, setStage] = useState<StageTab>("all");
  const [q, setQ] = useState("");
  const [branch, setBranch] = useState("All branches");
  const [intent, setIntent] = useState<(typeof INTENTS)[number]>("Buy & rent");
  const [openId, setOpenId] = useState<string | null>(null);

  const base = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return inquiries.filter((i) => {
      const p = propertyById(i.propertyId)!;
      if (branch !== "All branches" && branches.find((b) => b.id === p.branchId)?.name !== branch) return false;
      if (intent !== "Buy & rent" && i.intent !== intent) return false;
      if (needle && !`${i.customer} ${p.name} ${i.message}`.toLowerCase().includes(needle)) return false;
      return true;
    });
  }, [inquiries, branches, q, branch, intent]);

  const count = (s: InquiryStage) => base.filter((i) => i.stage === s).length;
  const rows = stage === "all" ? base : base.filter((i) => i.stage === stage);
  const awaiting = inquiries.filter((i) => i.stage === "New").length;
  const open = inquiries.find((i) => i.id === openId) ?? null;

  return (
    <div className="flex flex-col gap-[var(--spacing-gap)]">
      <div className="animate-fade-up">
        <ModuleHeader eyebrow="Clients" title="Inquiries" />
      </div>

      <div className="animate-fade-up grid grid-cols-2 gap-3 sm:gap-[var(--spacing-gap)] xl:grid-cols-4" style={{ animationDelay: "50ms" }}>
        <Metric label="Inquiries this month" value={String(inquiryTotals.thisMonth)} delta={inquiryTotals.delta} caption="From the customer app, calls and email" icon={<MessageText1 size={16} color="currentColor" />} />
        <Metric label="Awaiting first reply" value={String(awaiting)} caption="New inquiries in the pipeline" icon={<UserTick size={16} color="currentColor" />} />
        <Metric label="Avg. first response" value={inquiryTotals.avgFirstResponse} caption="Target: under 2 hours" icon={<Timer1 size={16} color="currentColor" />} />
        <Metric label="Booked a viewing" value={inquiryTotals.viewingRate} caption="Of inquiries this month" icon={<Calendar2 size={16} color="currentColor" />} />
      </div>

      {/* Toolbar — stage tabs (table view only), then search and filters with the view switch on the right */}
      <div className="animate-fade-up flex flex-col gap-3" style={{ animationDelay: "100ms" }}>
        {view === "table" && (
          <CountTabs
            value={stage}
            onChange={setStage}
            tabs={[{ key: "all" as StageTab, label: "All", count: base.length }, ...STAGES.map((s) => ({ key: s as StageTab, label: s, count: count(s) }))]}
          />
        )}
        <div className="flex flex-wrap items-center gap-2">
          <SearchInput value={q} onChange={setQ} placeholder="Search customer or property" className="w-full sm:w-[280px]" />
          <Dropdown value={branch} options={["All branches", ...branches.map((b) => b.name)]} onChange={setBranch} label="Branch" align="left" />
          <Dropdown value={intent} options={INTENTS} onChange={setIntent} label="Intent" align="left" />
          <div className="sm:ml-auto">
            <ViewSwitch
              value={view}
              onChange={setView}
              options={[
                { key: "board", label: "Kanban view", icon: <Kanban size={16} color="currentColor" variant={view === "board" ? "Bold" : "Linear"} /> },
                { key: "table", label: "Table view", icon: <RowVertical size={16} color="currentColor" variant={view === "table" ? "Bold" : "Linear"} /> },
              ]}
            />
          </div>
        </div>
      </div>

      <div className="animate-fade-up" style={{ animationDelay: "150ms" }}>
        {view === "board" ? (
          <InquiryBoard
            items={base}
            onOpen={(i) => setOpenId(i.id)}
            onMove={(id, s) => {
              const cur = inquiries.find((x) => x.id === id);
              if (!cur || cur.stage === s) return;
              setInquiryStage(id, s);
              toast(`${cur.customer} moved to ${s}`);
            }}
          />
        ) : rows.length ? (
          <InquiryTable items={rows} onOpen={(i) => setOpenId(i.id)} />
        ) : (
          <EmptyState title="No inquiries here" text="Try another stage, branch or search." />
        )}
        <p className="mt-4 text-center text-[13px] text-ink-muted tabular">
          {base.length} open {base.length === 1 ? "inquiry" : "inquiries"} in the pipeline · {inquiryTotals.thisMonth} received this month
        </p>
      </div>

      <InquiryDetail inquiry={open} onClose={() => setOpenId(null)} />
    </div>
  );
}
