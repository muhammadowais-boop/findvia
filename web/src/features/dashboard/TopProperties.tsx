"use client";

import { useMemo, useState } from "react";
import { ArrowRight2 } from "iconsax-react";
import { CardHeader } from "@/components/ui/Card";
import { Segmented } from "@/components/ui/Segmented";
import { PropertyCard } from "@/components/property/PropertyCard";
import { properties } from "@/data/dashboard";

const filters = ["All", "For sale", "For rent"] as const;

export function TopProperties() {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const list = useMemo(
    () =>
      properties
        .filter((p) => filter === "All" || (filter === "For sale" ? p.deal === "sale" : p.deal === "rent"))
        .sort((a, b) => b.inquiries - a.inquiries)
        .slice(0, 3),
    [filter],
  );

  return (
    <section>
      <CardHeader
        title="Top-performing properties"
        subtitle="Ranked by customer inquiries this month"
        action={
          <>
            <Segmented value={filter} options={filters} onChange={setFilter} />
            <button type="button" className="ml-2 inline-flex items-center gap-1 text-[13px] font-medium text-char-700 transition-colors hover:text-char-900 cursor-pointer">
              All properties
              <ArrowRight2 size={14} color="currentColor" />
            </button>
          </>
        }
      />
      <div key={filter} className="animate-fade-up mt-3 grid grid-cols-1 gap-[var(--spacing-gap)] md:grid-cols-2 xl:grid-cols-3">
        {list.map((p, i) => (
          <PropertyCard key={p.id} p={p} badge={i === 0 ? "Top" : undefined} />
        ))}
      </div>
    </section>
  );
}
