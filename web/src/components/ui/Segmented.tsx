"use client";

import { TabPill } from "./TabPill";

/** Simple text tabs. Rendered with the animated Tab Pill. */
export function Segmented<T extends string>({
  value,
  options,
  onChange,
  className,
}: {
  value: T;
  options: readonly T[];
  onChange: (v: T) => void;
  className?: string;
}) {
  return <TabPill value={value} items={options.map((o) => ({ key: o, label: o }))} onChange={onChange} className={className} />;
}
