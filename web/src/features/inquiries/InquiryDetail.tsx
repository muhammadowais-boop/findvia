"use client";

import { useState } from "react";
import { Call, Location, Send2, Sms, Wallet2 } from "iconsax-react";
import { cn } from "@/lib/cn";
import { Drawer } from "@/components/ui/Drawer";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { PropertyImage } from "@/components/ui/PropertyImage";
import { TextArea } from "@/components/ui/Field";
import { TabPill } from "@/components/ui/TabPill";
import { branchById, propertyById, type InquiryRecord } from "@/data/catalog";
import { useAppData } from "@/store/AppData";
import { channelIcon, STAGES, stageStyle } from "./stage";

export function InquiryDetail({ inquiry: i, onClose }: { inquiry: InquiryRecord | null; onClose: () => void }) {
  const { setInquiryStage, addInquiryNote, toast } = useAppData();
  const [note, setNote] = useState("");
  if (!i) return null;

  const p = propertyById(i.propertyId)!;
  const branch = branchById(p.branchId)!;
  const Ch = channelIcon[i.channel];
  const stageIdx = STAGES.indexOf(i.stage);

  return (
    <Drawer
      open
      onClose={() => {
        setNote("");
        onClose();
      }}
      width={600}
      title={i.customer}
      subtitle={
        <span className="flex items-center gap-1">
          <Ch size={13} color="currentColor" /> {i.channel} inquiry · {i.received}
        </span>
      }
      footer={
        <>
          <Button variant="secondary" icon={<Call size={16} color="currentColor" />} onClick={() => toast(`Calling ${i.phone}`)}>
            Call
          </Button>
          <Button className="ml-auto" icon={<Send2 size={16} color="currentColor" />} onClick={() => toast(`Reply sent to ${i.customer.split(" ")[0]} in the app`)}>
            Reply in app
          </Button>
        </>
      }
    >
      {/* Customer */}
      <div className="flex items-center gap-4">
        <Avatar initials={i.initials} src={i.photo} alt={i.customer} size={60} />
        <div className="min-w-0 flex-1 space-y-1 text-[13px]">
          <p className="flex items-center gap-2 text-ink">
            <Sms size={14} color="currentColor" className="text-ink-muted" />
            {i.email}
          </p>
          <p className="flex items-center gap-2 text-ink tabular">
            <Call size={14} color="currentColor" className="text-ink-muted" />
            {i.phone}
          </p>
          <p className="flex items-center gap-2 text-ink">
            <Wallet2 size={14} color="currentColor" className="text-ink-muted" />
            {i.intent === "Buy" ? "Buying" : "Renting"} · budget {i.budget}
          </p>
        </div>
      </div>

      {/* Pipeline status */}
      <p className="mt-6 text-[13px] font-medium text-ink-strong">Status</p>
      <TabPill
        value={i.stage}
        fill
        label="Inquiry status"
        className="mt-2"
        onChange={(s) => {
          if (s === i.stage) return;
          setInquiryStage(i.id, s);
          toast(`Moved to ${s}`);
        }}
        items={STAGES.map((s, idx) => ({
          key: s,
          label: (
            <>
              <span className={cn("h-1.5 w-1.5 rounded-full", idx <= stageIdx ? stageStyle[s].dot : "bg-mist-200")} />
              {s}
            </>
          ),
        }))}
      />

      {/* Message */}
      <p className="mt-6 text-[13px] font-medium text-ink-strong">Message</p>
      <div className="mt-2 rounded-[18px] rounded-tl-[6px] bg-panel px-4 py-3 text-[14px] leading-6 text-ink-strong">{i.message}</div>

      {/* Property */}
      <p className="mt-6 text-[13px] font-medium text-ink-strong">Interested in</p>
      <div className="mt-2 flex items-center gap-3 rounded-[18px] p-2 ring-1 ring-line">
        <PropertyImage src={p.image} label={p.imageLabel} alt={p.name} className="h-16 w-20 shrink-0 rounded-[12px]" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14px] font-medium text-ink-strong">{p.name}</p>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-muted">
            <Location size={12} color="currentColor" />
            {p.location} · {branch.name} branch
          </p>
        </div>
        <p className="pr-2 text-[14px] font-medium text-ink-strong tabular">
          {p.price}
          {p.priceSuffix && <span className="text-xs text-ink-subtle">{p.priceSuffix}</span>}
        </p>
      </div>

      {/* Notes */}
      <p className="mt-6 text-[13px] font-medium text-ink-strong">Internal notes</p>
      <p className="text-xs text-ink-muted">Only your team can see these.</p>
      <div className="mt-2">
        <TextArea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a note for the team…" className="min-h-[76px]" />
        <div className="mt-2 flex justify-end">
          <Button
            size="sm"
            variant="dark"
            disabled={!note.trim()}
            onClick={() => {
              addInquiryNote(i.id, note.trim());
              setNote("");
              toast("Note added");
            }}
          >
            Add note
          </Button>
        </div>
      </div>
      <ul className="mt-3 space-y-2">
        {i.notes.map((n, k) => (
          <li key={k} className="rounded-[14px] bg-mustard-50 px-3.5 py-2.5 ring-1 ring-inset ring-mustard-100">
            <p className="text-[13px] leading-5 text-ink-strong">{n.text}</p>
            <p className="mt-1 text-[11px] text-ink-muted">
              {n.author} · {n.time}
            </p>
          </li>
        ))}
        {i.notes.length === 0 && <li className="text-[13px] text-ink-subtle">No notes yet.</li>}
      </ul>
    </Drawer>
  );
}
