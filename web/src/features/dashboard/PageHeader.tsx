"use client";

import { Add, Calendar1 } from "iconsax-react";
import { Button } from "@/components/ui/Button";
import { Dropdown } from "@/components/ui/Dropdown";
import { currentUser, dateRanges } from "@/data/dashboard";

export function PageHeader({
  range,
  onRange,
}: {
  range: (typeof dateRanges)[number];
  onRange: (r: (typeof dateRanges)[number]) => void;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div>
        <p className="text-[13px] font-medium text-ink-muted">Thursday, December 10</p>
        <h1 className="mt-1.5 text-[26px] font-semibold leading-8 tracking-[-0.035em] text-ink-strong sm:text-[30px] sm:leading-9">
          Good morning, {currentUser.firstName}
        </h1>
      </div>
      <div className="flex w-full items-center gap-2.5 sm:w-auto [&>*:last-child]:ml-auto sm:[&>*:last-child]:ml-0">
        <Dropdown
          value={range}
          options={dateRanges}
          onChange={onRange}
          label="Date range"
          icon={<Calendar1 size={16} color="currentColor" className="text-ink-muted" />}
        />
        <Button icon={<Add size={18} color="currentColor" />}>Add property</Button>
      </div>
    </div>
  );
}
