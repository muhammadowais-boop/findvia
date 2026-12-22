"use client";

import { useState } from "react";
import { Add, ArrowRight2, Buildings2, Call, Clock, Crown1, Edit2, Location, MessageText1, Sms } from "iconsax-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { Drawer } from "@/components/ui/Drawer";
import { Field, Select, TextInput } from "@/components/ui/Field";
import { Metric, ModuleHeader } from "@/components/ui/ModuleKit";
import { PropertyImage } from "@/components/ui/PropertyImage";
import { StatusChip } from "@/components/ui/StatusChip";
import { branchLimit, branchStates, type Branch } from "@/data/catalog";
import { subscription } from "@/data/dashboard";
import { useAppData } from "@/store/AppData";

export function BranchesPage({ onOpenProperties }: { onOpenProperties: () => void }) {
  const { branches } = useAppData();
  const [openId, setOpenId] = useState<string | null>(null);
  const [form, setForm] = useState<{ branch?: Branch } | null>(null);

  const totals = branches.reduce(
    (a, b) => ({ properties: a.properties + b.properties, live: a.live + b.activeListings, inquiries: a.inquiries + b.inquiriesThisMonth }),
    { properties: 0, live: 0, inquiries: 0 },
  );
  const atLimit = branches.length >= branchLimit;
  const open = branches.find((b) => b.id === openId) ?? null;

  return (
    <div className="flex flex-col gap-[var(--spacing-gap)]">
      <div className="animate-fade-up">
        <ModuleHeader
          eyebrow="Inventory"
          title="Branches"
          actions={
            <Button icon={<Add size={18} color="currentColor" />} disabled={atLimit} onClick={() => setForm({})} title={atLimit ? "Branch limit reached on your plan" : undefined}>
              Add branch
            </Button>
          }
        />
      </div>

      {/* Overview: plan usage + network totals */}
      <div className="animate-fade-up grid grid-cols-2 gap-3 sm:gap-[var(--spacing-gap)] xl:grid-cols-4" style={{ animationDelay: "50ms" }}>
        <Metric label="Branches" value={String(branches.length)} unit={`/ ${branchLimit}`} icon={<Crown1 size={16} variant="Bold" color="currentColor" className="text-mustard-500" />}>
          <div>
            <div className="flex h-2 gap-1">
              {Array.from({ length: branchLimit }, (_, i) => (
                <span key={i} className={cn("flex-1 rounded-full", i < branches.length ? "bg-char-700" : "bg-mist-100")} />
              ))}
            </div>
            <p className="mt-2 text-xs text-ink-muted">
              {atLimit ? "Limit reached on the " : `${branchLimit - branches.length} slot left on the `}
              {subscription.plan} plan · <button type="button" className="font-medium text-ink-strong underline-offset-4 hover:underline cursor-pointer">Upgrade</button>
            </p>
          </div>
        </Metric>
        <Metric label="Properties managed" value={String(totals.properties)} caption="Across all branches" icon={<Buildings2 size={16} color="currentColor" />} />
        <Metric label="Live listings" value={String(totals.live)} caption={`${Math.round((totals.live / totals.properties) * 100)}% of properties`} icon={<Location size={16} color="currentColor" />} />
        <Metric label="Inquiries this month" value={String(totals.inquiries)} caption="Routed to the listing's branch" icon={<MessageText1 size={16} color="currentColor" />} />
      </div>

      {/* Branch cards */}
      <div className="animate-fade-up grid grid-cols-1 gap-[var(--spacing-gap)] lg:grid-cols-2" style={{ animationDelay: "100ms" }}>
        {branches.map((b) => (
          <article key={b.id} className="group overflow-hidden rounded-[24px] card-edge p-2">
            <div className="relative">
              <PropertyImage
                src={b.image}
                label={b.imageLabel}
                alt={`${b.name} office`}
                className="h-[220px] rounded-[18px]"
                imgClassName="transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.03]"
              />
              <div className="absolute left-3 top-3 flex gap-1.5">
                <span className="inline-flex h-7 items-center rounded-full bg-white px-3 text-xs font-medium text-ink-strong">{b.state}</span>
                {b.hq && <span className="inline-flex h-7 items-center rounded-full bg-mustard-500 px-3 text-xs font-semibold text-char-950">Head office</span>}
              </div>
            </div>
            <div className="px-4 pb-4 pt-4">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="text-[18px] font-medium tracking-[-0.015em] text-ink-strong">{b.name}</h3>
                  <p className="mt-1 flex items-center gap-1 truncate text-[13px] text-ink-muted">
                    <Location size={13} color="currentColor" />
                    {b.area}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setForm({ branch: b })}
                  aria-label={`Edit ${b.name}`}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line text-ink-strong transition-colors hover:bg-mist-50 cursor-pointer"
                >
                  <Edit2 size={15} color="currentColor" />
                </button>
              </div>

              <div className="mt-4 flex items-center gap-3 rounded-[16px] bg-panel p-2.5">
                <Avatar initials={b.manager.name.split(" ").map((w) => w[0]).join("")} src={b.manager.photo} alt={b.manager.name} size={40} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-medium text-ink-strong">{b.manager.name}</p>
                  <p className="text-xs text-ink-muted">{b.manager.role}</p>
                </div>
                <div className="grid grid-cols-2 gap-5 pr-2 text-right">
                  <div>
                    <p className="text-[17px] font-medium text-ink-strong tabular">{b.properties}</p>
                    <p className="text-[11px] text-ink-muted">Properties</p>
                  </div>
                  <div>
                    <p className="text-[17px] font-medium text-ink-strong tabular">{b.inquiriesThisMonth}</p>
                    <p className="text-[11px] text-ink-muted">Inquiries</p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOpenId(b.id)}
                className="mt-3 flex w-full items-center justify-between rounded-[12px] px-1 py-1.5 text-[13px] font-medium text-ink-strong transition-colors hover:text-char-500 cursor-pointer"
              >
                View branch details
                <ArrowRight2 size={15} color="currentColor" />
              </button>
            </div>
          </article>
        ))}

        {!atLimit && (
          <button
            type="button"
            onClick={() => setForm({})}
            className="flex min-h-[200px] flex-col items-center justify-center rounded-[24px] border border-dashed border-char-200 bg-surface/50 text-center transition-colors hover:bg-surface cursor-pointer"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-char-700 text-white">
              <Add size={20} color="currentColor" />
            </span>
            <p className="mt-3 text-[15px] font-medium text-ink-strong">Open a new branch</p>
            <p className="mt-1 text-[13px] text-ink-muted">
              {branchLimit - branches.length} of {branchLimit} slots left on your {subscription.plan} plan
            </p>
          </button>
        )}
      </div>

      <BranchDetail branch={open} onClose={() => setOpenId(null)} onEdit={(b) => { setOpenId(null); setForm({ branch: b }); }} onOpenProperties={onOpenProperties} />
      {form && <BranchForm branch={form.branch} onClose={() => setForm(null)} />}
    </div>
  );
}

function BranchDetail({ branch: b, onClose, onEdit, onOpenProperties }: { branch: Branch | null; onClose: () => void; onEdit: (b: Branch) => void; onOpenProperties: () => void }) {
  const { properties } = useAppData();
  if (!b) return null;
  const assigned = properties.filter((p) => p.branchId === b.id);

  return (
    <Drawer
      open
      onClose={onClose}
      width={640}
      title={`${b.name} branch`}
      subtitle={`Opened ${b.opened}`}
      footer={
        <>
          <Button variant="secondary" icon={<Edit2 size={16} color="currentColor" />} onClick={() => onEdit(b)}>
            Edit branch
          </Button>
          <Button className="ml-auto" iconRight={<ArrowRight2 size={16} color="currentColor" />} onClick={onOpenProperties}>
            Manage properties
          </Button>
        </>
      }
    >
      <PropertyImage src={b.image} label={b.imageLabel} alt={`${b.name} office`} className="h-[240px] rounded-[18px]" />

      <div className="mt-5 grid grid-cols-3 gap-2">
        {[
          { label: "Properties", v: b.properties },
          { label: "Live listings", v: b.activeListings },
          { label: "Inquiries this month", v: b.inquiriesThisMonth },
        ].map((s) => (
          <div key={s.label} className="rounded-[14px] bg-panel px-3.5 py-3">
            <p className="text-xs text-ink-muted">{s.label}</p>
            <p className="mt-1 text-[20px] font-medium tracking-[-0.02em] text-ink-strong tabular">{s.v}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-[18px] p-4 ring-1 ring-line">
          <p className="text-[13px] font-medium text-ink-strong">Contact</p>
          <ul className="mt-3 space-y-2.5 text-[13px] text-ink">
            <li className="flex gap-2"><Location size={15} color="currentColor" className="mt-0.5 shrink-0 text-ink-muted" />{b.address}</li>
            <li className="flex items-center gap-2 tabular"><Call size={15} color="currentColor" className="text-ink-muted" />{b.phone}</li>
            <li className="flex items-center gap-2"><Sms size={15} color="currentColor" className="text-ink-muted" />{b.email}</li>
            <li className="flex items-center gap-2"><Clock size={15} color="currentColor" className="text-ink-muted" />{b.hours}</li>
          </ul>
        </div>
        <div className="flex flex-col rounded-[18px] p-4 ring-1 ring-line">
          <p className="text-[13px] font-medium text-ink-strong">Branch manager</p>
          <div className="mt-3 flex items-center gap-3">
            <Avatar initials={b.manager.name.split(" ").map((w) => w[0]).join("")} src={b.manager.photo} alt={b.manager.name} size={48} />
            <div>
              <p className="text-[14px] font-medium text-ink-strong">{b.manager.name}</p>
              <p className="text-xs text-ink-muted tabular">{b.manager.phone}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-baseline justify-between">
        <p className="text-[14px] font-medium text-ink-strong">Recent listings</p>
        <p className="text-xs text-ink-muted tabular">{assigned.length} of {b.properties} shown</p>
      </div>
      <ul className="mt-2 divide-y divide-line-soft">
        {assigned.map((p) => (
          <li key={p.id} className="flex items-center gap-3 py-2.5">
            <PropertyImage src={p.image} label={p.imageLabel} alt={p.name} className="h-11 w-14 shrink-0 rounded-[10px]" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium text-ink-strong">{p.name}</p>
              <p className="text-xs text-ink-muted">{p.location} · {p.price}{p.priceSuffix}</p>
            </div>
            <StatusChip status={p.status} />
          </li>
        ))}
      </ul>
    </Drawer>
  );
}

const PHOTOS = ["office-1.jpg", "office-2.jpg", "office-3.jpg", "office-4.jpg"];

function BranchForm({ branch, onClose }: { branch?: Branch; onClose: () => void }) {
  const { branches, saveBranch, toast } = useAppData();
  const [b, setB] = useState<Branch>(
    () =>
      branch ?? {
        id: `b${Date.now()}`,
        name: "",
        area: "",
        state: "California",
        address: "",
        phone: "",
        email: "",
        hours: "Mon–Fri · 9 AM–6 PM",
        image: PHOTOS[1],
        imageLabel: "Office",
        manager: { name: "", role: "Branch manager", photo: "", phone: "" },
        properties: 0,
        activeListings: 0,
        inquiriesThisMonth: 0,
        opened: "December 2026",
      },
  );
  const set = <K extends keyof Branch>(k: K, v: Branch[K]) => setB((x) => ({ ...x, [k]: v }));
  const valid = b.name.trim().length > 1 && b.address.trim().length > 3 && b.manager.name.trim().length > 1;
  const isNew = !branch;

  return (
    <Drawer
      open
      onClose={onClose}
      width={600}
      title={isNew ? "Add branch" : `Edit ${branch!.name}`}
      subtitle={isNew ? `Uses ${branches.length + 1} of ${branchLimit} branch slots on your plan` : "Changes apply to all listings in this branch"}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            className="ml-auto"
            disabled={!valid}
            onClick={() => {
              saveBranch({ ...b, email: b.email || `${b.name.toLowerCase().replace(/[^a-z]/g, "")}@harborandelm.com` });
              toast(isNew ? `${b.name} branch added` : "Branch updated");
              onClose();
            }}
          >
            {isNew ? "Add branch" : "Save changes"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Branch name">
            <TextInput value={b.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Pasadena" autoFocus />
          </Field>
          <Field label="State">
            <Select value={b.state} options={branchStates} onChange={(v) => set("state", v)} />
          </Field>
        </div>
        <Field label="Building & floor">
          <TextInput value={b.area} onChange={(e) => set("area", e.target.value)} placeholder="Colorado Blvd, Suite 300" />
        </Field>
        <Field label="Full address">
          <TextInput value={b.address} onChange={(e) => set("address", e.target.value)} placeholder="Street, city, state, ZIP" />
        </Field>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Phone">
            <TextInput value={b.phone} onChange={(e) => set("phone", e.target.value)} placeholder="(555) 555-0100" />
          </Field>
          <Field label="Opening hours">
            <TextInput value={b.hours} onChange={(e) => set("hours", e.target.value)} />
          </Field>
        </div>
        <Field label="Branch manager">
          <TextInput value={b.manager.name} onChange={(e) => set("manager", { ...b.manager, name: e.target.value })} placeholder="Full name" />
        </Field>
        <Field label="Office photo">
          <div className="grid grid-cols-4 gap-2">
            {PHOTOS.map((ph) => (
              <button
                key={ph}
                type="button"
                onClick={() => set("image", ph)}
                className={cn("overflow-hidden rounded-[12px] ring-2 transition-all cursor-pointer", b.image === ph ? "ring-char-700" : "ring-transparent opacity-70 hover:opacity-100")}
              >
                <PropertyImage src={ph} label="" alt="" className="h-[70px]" />
              </button>
            ))}
          </div>
        </Field>
      </div>
    </Drawer>
  );
}

