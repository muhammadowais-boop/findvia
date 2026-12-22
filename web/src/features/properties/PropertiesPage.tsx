"use client";

import { useMemo, useState } from "react";
import { Add, Buildings2, Calendar, Element3, Eye, RowVertical, Timer1 } from "iconsax-react";
import { Button } from "@/components/ui/Button";
import { Dropdown } from "@/components/ui/Dropdown";
import { SearchInput } from "@/components/ui/Field";
import { EmptyState, Metric, ModuleHeader, ViewSwitch } from "@/components/ui/ModuleKit";
import { propertyTotals, type PropertyRecord } from "@/data/catalog";
import { dealSplit, type ListingStatus } from "@/data/dashboard";
import { useAppData } from "@/store/AppData";
import { PropertyGrid, PropertyTable } from "./PropertyViews";
import { PropertyDetailPage } from "./PropertyDetailPage";
import { PropertyForm } from "./PropertyForm";
import { priceValue, propertyTypes, statusToast } from "./shared";

const TYPES = ["All types", ...propertyTypes] as const;
const STATUSES = ["Any status", "Published", "Draft", "Unpublished", "Sold", "Rented"] as const;
const SORTS = ["Newest", "Most inquiries", "Most viewed", "Price: high to low", "Price: low to high"] as const;

export function PropertiesPage({ initialOpenId = null, onOpenChange }: { initialOpenId?: string | null; onOpenChange?: (id: string | null) => void } = {}) {
  const { properties, branches, setPropertyStatus, toast } = useAppData();
  const [q, setQ] = useState("");
  const [type, setType] = useState<(typeof TYPES)[number]>("All types");
  const [branch, setBranch] = useState("All branches");
  const [status, setStatus] = useState<(typeof STATUSES)[number]>("Any status");
  const [sort, setSort] = useState<(typeof SORTS)[number]>("Newest");
  const [view, setView] = useState<"grid" | "table">("grid");
  const [openId, setOpenIdState] = useState<string | null>(initialOpenId);
  const setOpenId = (id: string | null) => {
    setOpenIdState(id);
    onOpenChange?.(id);
  };
  const [form, setForm] = useState<{ property?: PropertyRecord } | null>(null);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const out = properties.filter((p) => {
      if (type !== "All types" && p.type !== type) return false;
      if (branch !== "All branches" && branches.find((b) => b.id === p.branchId)?.name !== branch) return false;
      if (status !== "Any status" && p.status !== status) return false;
      if (needle && !`${p.name} ${p.location} ${p.ref}`.toLowerCase().includes(needle)) return false;
      return true;
    });
    const by: Record<(typeof SORTS)[number], (a: PropertyRecord, b: PropertyRecord) => number> = {
      Newest: () => 0,
      "Most inquiries": (a, b) => b.inquiries - a.inquiries,
      "Most viewed": (a, b) => b.views - a.views,
      "Price: high to low": (a, b) => priceValue(b) - priceValue(a),
      "Price: low to high": (a, b) => priceValue(a) - priceValue(b),
    };
    return [...out].sort(by[sort]);
  }, [properties, branches, q, type, branch, status, sort]);

  const filtered = q || type !== "All types" || branch !== "All branches" || status !== "Any status";

  const onStatus = (p: PropertyRecord, s: ListingStatus) => {
    setPropertyStatus(p.id, s);
    toast(statusToast[s]);
  };
  const open = properties.find((p) => p.id === openId) ?? null;

  // Full-page property overview replaces the list while a listing is open.
  if (open) {
    return (
      <>
        <PropertyDetailPage property={open} onBack={() => setOpenId(null)} onEdit={(p) => setForm({ property: p })} onStatus={onStatus} />
        {form && <PropertyForm property={form.property} onClose={() => setForm(null)} />}
      </>
    );
  }

  return (
    <div className="flex flex-col gap-[var(--spacing-gap)]">
      <div className="animate-fade-up">
        <ModuleHeader
          eyebrow="Inventory"
          title="Properties"
          actions={
            <Button icon={<Add size={18} color="currentColor" />} onClick={() => setForm({})}>
              Add property
            </Button>
          }
        />
      </div>

      {/* Overview */}
      <div className="animate-fade-up grid grid-cols-2 gap-3 sm:gap-[var(--spacing-gap)] xl:grid-cols-4" style={{ animationDelay: "50ms" }}>
        <Metric label="Total properties" value={String(propertyTotals.all)} caption={`${propertyTotals.sale} for sale · ${propertyTotals.rent} for rent`} icon={<Buildings2 size={16} color="currentColor" />} />
        <Metric label="Live in the app" value={String(propertyTotals.published)} caption={`${Math.round((propertyTotals.published / propertyTotals.all) * 100)}% of the portfolio`} icon={<Eye size={16} color="currentColor" />} />
        <Metric label="Drafts" value={String(propertyTotals.draft)} caption="Waiting for photos or approval" icon={<Calendar size={16} color="currentColor" />} />
        <Metric label="Avg. days on market" value={dealSplit.stats[0].value} unit="days" caption="Across properties closed this year" icon={<Timer1 size={16} color="currentColor" />} />
      </div>

      {/* Toolbar — search and filters on the left; view switch then sort on the right */}
      <div className="animate-fade-up flex flex-wrap items-center gap-2" style={{ animationDelay: "100ms" }}>
        <SearchInput value={q} onChange={setQ} placeholder="Search name, area or ref" className="w-full sm:w-[280px]" />
        <Dropdown value={type} options={TYPES} onChange={setType} label="Property type" align="left" />
        <Dropdown value={branch} options={["All branches", ...branches.map((b) => b.name)]} onChange={setBranch} label="Branch" align="left" />
        <Dropdown value={status} options={STATUSES} onChange={setStatus} label="Status" align="left" />
        <div className="flex items-center gap-2 sm:ml-auto">
          <ViewSwitch
            value={view}
            onChange={setView}
            options={[
              { key: "grid", label: "Grid view", icon: <Element3 size={16} color="currentColor" variant={view === "grid" ? "Bold" : "Linear"} /> },
              { key: "table", label: "Table view", icon: <RowVertical size={16} color="currentColor" variant={view === "table" ? "Bold" : "Linear"} /> },
            ]}
          />
          <span className="ml-1 text-[13px] text-ink-muted">Sort by</span>
          <Dropdown value={sort} options={SORTS} onChange={setSort} label="Sort by" />
        </div>
      </div>

      <div className="animate-fade-up" style={{ animationDelay: "150ms" }}>
        {list.length === 0 ? (
          <EmptyState title="No properties match" text="Try a different search or clear a filter." />
        ) : view === "grid" ? (
          <PropertyGrid items={list} onOpen={(p) => { setOpenId(p.id); window.scrollTo({ top: 0 }); }} onEdit={(p) => setForm({ property: p })} onStatus={onStatus} />
        ) : (
          <PropertyTable items={list} onOpen={(p) => { setOpenId(p.id); window.scrollTo({ top: 0 }); }} onEdit={(p) => setForm({ property: p })} onStatus={onStatus} />
        )}
        <p className="mt-4 text-center text-[13px] text-ink-muted tabular">
          {filtered ? `${list.length} matching ${list.length === 1 ? "property" : "properties"} in recent listings` : `Showing ${list.length} most recent of ${propertyTotals.all}`}
        </p>
      </div>

      {form && <PropertyForm property={form.property} onClose={() => setForm(null)} />}
    </div>
  );
}
