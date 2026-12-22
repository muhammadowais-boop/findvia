import { cn } from "@/lib/cn";

import { MARK_OUTER, MARK_PIN, WORDMARK } from "@/data/brandLogo";

/** Findvia brand logo. `markOnly` renders just the house/pin symbol (collapsed sidebar); `tone="light"` for photos. */
export function Logo({ markOnly, height = 30, className, tone = "dark" }: { markOnly?: boolean; height?: number; className?: string; tone?: "dark" | "light" }) {
  const ink = tone === "light" ? "#FFFFFF" : "#191B23";
  const vw = markOnly ? 174 : 751;
  return (
    <svg
      role="img"
      aria-label="Findvia"
      viewBox={`0 0 ${vw} 219`}
      height={height}
      width={(height * vw) / 219}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
    >
      <path d={MARK_OUTER} fill={ink} />
      <path d={MARK_PIN} fill="#DAA21F" />
      {!markOnly && <path d={WORDMARK} fill={ink} />}
    </svg>
  );
}
