"use client";

import { DealSplit } from "@/features/dashboard/DealSplit";
import { SalesByRegion } from "@/features/dashboard/SalesByRegion";
import { BranchPerformance, CustomerEngagement, DaysOnMarket, TopPropertiesTable } from "./AnalyticsCards";

const row = "grid grid-cols-12 gap-[var(--spacing-gap)]";

/**
 * Analytics — asymmetric 12-column layout:
 *   deal value (7) + region map (5) · engagement funnel (8) + days on market (4) · branches (5) + top properties (7)
 */
export function AnalyticsPage({ onViewProperty }: { onViewProperty: (id: string) => void }) {
  return (
    <div className="flex flex-col gap-[var(--spacing-gap)]">
      <div className="animate-fade-up flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <p className="text-[13px] text-ink-muted">Reports · Jul – Dec 2026</p>
          <h1 className="mt-1 text-[26px] font-semibold leading-8 tracking-[-0.03em] text-ink-strong sm:text-[30px] sm:leading-9">Analytics</h1>
        </div>
        <p className="text-[13px] text-ink-muted">December figures unless a chart says otherwise</p>
      </div>

      <div className={`${row} animate-fade-up`} style={{ animationDelay: "50ms" }}>
        {/* Hero: region map (~60%) */}
        <div className="col-span-12 flex flex-col min-[1360px]:col-span-7">
          <SalesByRegion />
        </div>
        {/* Supporting cards (~40%), equal rows so both carry the same weight */}
        <div className="col-span-12 grid gap-[var(--spacing-gap)] md:max-[1359px]:grid-cols-2 min-[1360px]:col-span-5 min-[1360px]:auto-rows-fr [&>*]:!col-span-1">
          <DealSplit />
          <DaysOnMarket />
        </div>
      </div>

      <div className={`${row} animate-fade-up`} style={{ animationDelay: "100ms" }}>
        <CustomerEngagement />
        <BranchPerformance />
      </div>

      <div className={`${row} animate-fade-up`} style={{ animationDelay: "150ms" }}>
        <TopPropertiesTable onView={onViewProperty} />
      </div>
    </div>
  );
}
