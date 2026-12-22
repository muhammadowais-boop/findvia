"use client";

import { useState } from "react";
import { ArrowRight2, Note1 } from "iconsax-react";
import { cn } from "@/lib/cn";
import { Avatar } from "@/components/ui/Avatar";
import { PropertyImage } from "@/components/ui/PropertyImage";
import { branchById, propertyById, type InquiryRecord } from "@/data/catalog";
import type { InquiryStage } from "@/data/dashboard";
import { channelIcon, STAGES, StagePill, stageStyle } from "./stage";

const th = "pb-3 text-left text-[13px] font-normal text-ink-muted whitespace-nowrap";
const td = "py-3 align-middle transition-colors duration-200 group-hover:bg-panel";

export function InquiryTable({ items, onOpen }: { items: InquiryRecord[]; onOpen: (i: InquiryRecord) => void }) {
  return (
    <div className="overflow-x-auto rounded-[24px] card-edge p-6 max-sm:p-4">
      <table className="w-full min-w-[820px] table-fixed border-separate border-spacing-0">
        <colgroup>
          <col />
          <col className="w-[230px]" />
          <col className="w-[140px]" />
          <col className="w-[110px]" />
          <col className="w-[120px]" />
          <col className="w-[52px]" />
        </colgroup>
        <thead>
          <tr>
            <th className={cn(th, "pl-3")}>Customer</th>
            <th className={th}>Interested in</th>
            <th className={th}>Branch</th>
            <th className={th}>Received</th>
            <th className={th}>Status</th>
            <th className={th} />
          </tr>
        </thead>
        <tbody>
          {items.map((i) => {
            const p = propertyById(i.propertyId)!;
            const Ch = channelIcon[i.channel];
            return (
              <tr key={i.id} className="group cursor-pointer" onClick={() => onOpen(i)}>
                <td className={cn(td, "rounded-l-[16px] pl-3")}>
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar initials={i.initials} src={i.photo} alt={i.customer} size={42} />
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-medium text-ink-strong">{i.customer}</p>
                      <p className="mt-0.5 truncate pr-4 text-[12.5px] text-ink-muted">{i.message}</p>
                    </div>
                  </div>
                </td>
                <td className={td}>
                  <div className="flex min-w-0 items-center gap-2.5">
                    <PropertyImage src={p.image} label={p.imageLabel} alt={p.name} className="h-10 w-10 shrink-0 rounded-[12px]" />
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-ink-strong">{p.name}</p>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        {i.intent} · {p.price}
                        {p.priceSuffix}
                      </p>
                    </div>
                  </div>
                </td>
                <td className={cn(td, "text-[13px] text-ink")}>{branchById(p.branchId)?.name}</td>
                <td className={td}>
                  <p className="text-[13px] text-ink-strong">{i.time}</p>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-muted">
                    <Ch size={12} color="currentColor" />
                    {i.channel}
                  </p>
                </td>
                <td className={td}>
                  <StagePill stage={i.stage} />
                </td>
                <td className={cn(td, "rounded-r-[16px] pr-2 text-right")}>
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-ink-strong transition-colors group-hover:border-char-700 group-hover:bg-char-700 group-hover:text-white">
                    <ArrowRight2 size={15} color="currentColor" />
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** Kanban: drag a card to another column to move it through the pipeline. */
export function InquiryBoard({ items, onOpen, onMove }: { items: InquiryRecord[]; onOpen: (i: InquiryRecord) => void; onMove: (id: string, stage: InquiryStage) => void }) {
  const [over, setOver] = useState<InquiryStage | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);

  return (
    <div className="-mx-4 flex snap-x snap-mandatory items-start gap-3 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:snap-none lg:grid-cols-4 lg:gap-[var(--spacing-gap)] lg:overflow-visible lg:px-0 lg:pb-0">
      {STAGES.map((stage) => {
        const col = items.filter((i) => i.stage === stage);
        return (
          <section
            key={stage}
            onDragOver={(e) => {
              e.preventDefault();
              setOver(stage);
            }}
            onDragLeave={() => setOver((o) => (o === stage ? null : o))}
            onDrop={(e) => {
              e.preventDefault();
              const id = e.dataTransfer.getData("text/plain");
              setOver(null);
              setDragging(null);
              if (id) onMove(id, stage);
            }}
            className={cn("w-[290px] shrink-0 snap-start rounded-[24px] bg-panel/70 p-2 ring-1 ring-inset transition-colors duration-200 lg:w-auto", over === stage ? "bg-mustard-50 ring-mustard-200" : "ring-line-soft")}
          >
            <header className="flex items-center gap-2 px-3 pb-3 pt-2.5">
              <span className={cn("h-2 w-2 rounded-full", stageStyle[stage].dot)} />
              <h3 className="text-[14px] font-medium text-ink-strong">{stage}</h3>
              <span className="ml-auto rounded-full bg-surface px-2 py-0.5 text-xs font-medium text-ink-muted ring-1 ring-line tabular">{col.length}</span>
            </header>
            <div className="flex min-h-[120px] flex-col gap-2">
              {col.map((i) => {
                const p = propertyById(i.propertyId)!;
                const Ch = channelIcon[i.channel];
                return (
                  <article
                    key={i.id}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData("text/plain", i.id);
                      e.dataTransfer.effectAllowed = "move";
                      setDragging(i.id);
                    }}
                    onDragEnd={() => setDragging(null)}
                    onClick={() => onOpen(i)}
                    className={cn(
                      "cursor-grab rounded-[18px] bg-surface p-3.5 shadow-[var(--shadow-card)] transition-all duration-200 hover:shadow-[var(--shadow-lift)] active:cursor-grabbing",
                      dragging === i.id && "opacity-40",
                    )}
                  >
                    <div className="flex items-center gap-2.5">
                      <Avatar initials={i.initials} src={i.photo} alt={i.customer} size={32} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-medium text-ink-strong">{i.customer}</p>
                        <p className="flex items-center gap-1 text-[11px] text-ink-muted">
                          <Ch size={11} color="currentColor" />
                          {i.time}
                        </p>
                      </div>
                      <span className="rounded-full bg-mist-50 px-2 py-0.5 text-[10.5px] font-medium text-ink ring-1 ring-inset ring-line">{i.intent}</span>
                    </div>
                    <p className="mt-2.5 line-clamp-2 text-[12.5px] leading-5 text-ink">{i.message}</p>
                    <div className="mt-3 flex items-center gap-2 rounded-[12px] bg-panel p-1.5">
                      <PropertyImage src={p.image} label={p.imageLabel} alt={p.name} className="h-8 w-8 shrink-0 rounded-[9px]" />
                      <p className="min-w-0 flex-1 truncate text-[12px] font-medium text-ink-strong">{p.name}</p>
                      {i.notes.length > 0 && (
                        <span className="flex items-center gap-0.5 pr-1 text-[11px] text-ink-muted" title={`${i.notes.length} internal note`}>
                          <Note1 size={12} color="currentColor" />
                          {i.notes.length}
                        </span>
                      )}
                    </div>
                  </article>
                );
              })}
              {col.length === 0 && <p className="px-3 py-8 text-center text-xs text-ink-subtle">Drop an inquiry here</p>}
            </div>
          </section>
        );
      })}
    </div>
  );
}
