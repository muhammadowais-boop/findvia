"use client";

import { useState } from "react";
import { dateRanges } from "@/data/dashboard";
import type { NavKey } from "@/components/layout/nav";
import { PageHeader } from "./PageHeader";
import { ListingEngagement } from "./ListingEngagement";
import { FeaturedShowcase } from "./FeaturedShowcase";
import { KpiCards } from "./KpiCards";
import { PerformanceChart } from "./PerformanceChart";
import { InquiryTypes } from "./InquiryTypes";
import { TopProperties } from "./TopProperties";
import { RecentInquiries } from "./RecentInquiries";
import { PlanUsage } from "./PlanUsage";

/**
 * Layout: 12-column grid with ONE gap value (--spacing-gap, 20px) used for every
 * row and column, so the space between all blocks is identical.
 */
const row = "grid grid-cols-12 gap-[var(--spacing-gap)]";

export function DashboardPage({ onNavigate: _onNavigate }: { onNavigate: (k: NavKey) => void }) {
  const [range, setRange] = useState<(typeof dateRanges)[number]>("This month");
  const sections = [
    <PageHeader key="h" range={range} onRange={setRange} />,
    <div key="a" className={row}>
      <ListingEngagement />
      <FeaturedShowcase />
    </div>,
    <KpiCards key="k" />,
    <div key="c" className={row}>
      <PerformanceChart />
      <InquiryTypes />
    </div>,
    <TopProperties key="p" />,
    <div key="i" className={row}>
      <RecentInquiries />
      <PlanUsage />
    </div>,
  ];

  return (
    <div className="flex flex-col gap-[var(--spacing-gap)]">
      {sections.map((s, i) => (
        <div key={i} className="animate-fade-up" style={{ animationDelay: `${i * 50}ms` }}>
          {s}
        </div>
      ))}
    </div>
  );
}
