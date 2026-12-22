"use client";

import { ArrowLeft2 } from "iconsax-react";
import { Button } from "@/components/ui/Button";
import type { NavItem } from "@/components/layout/nav";

export function ModulePlaceholder({ item, onBack }: { item: NavItem; onBack: () => void }) {
  const Icon = item.icon;
  return (
    <div className="animate-fade-up flex min-h-[560px] flex-col items-center justify-center rounded-[24px] border border-dashed border-char-200 bg-surface text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-[16px] bg-mist-50 text-char-700">
        <Icon size={26} variant="Bold" color="currentColor" />
      </span>
      <h1 className="mt-5 text-xl font-semibold tracking-[-0.02em] text-ink-strong">{item.label}</h1>
      <p className="mt-2 max-w-sm text-sm leading-6 text-ink-muted">
        This module will be designed once the dashboard&apos;s visual direction is approved.
      </p>
      <Button variant="secondary" className="mt-6" onClick={onBack} icon={<ArrowLeft2 size={16} color="currentColor" />}>
        Back to dashboard
      </Button>
    </div>
  );
}
