"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

const tones = ["bg-char-100 text-char-700", "bg-mustard-100 text-mustard-700", "bg-mist-100 text-char-600", "bg-line-soft text-ink"];

/** Round avatar: shows `src` when given, falling back to initials if it is missing or fails to load. */
export function Avatar({
  initials,
  src,
  alt,
  size = 36,
  tone,
  className,
}: {
  initials: string;
  src?: string;
  alt?: string;
  size?: number;
  tone?: number;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const t = tones[(tone ?? initials.charCodeAt(0)) % tones.length];

  if (src && !failed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt ?? initials}
        onError={() => setFailed(true)}
        className={cn("inline-block shrink-0 rounded-full object-cover ring-2 ring-white", className)}
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <span
      className={cn("inline-flex shrink-0 items-center justify-center rounded-full font-semibold ring-2 ring-white", t, className)}
      style={{ width: size, height: size, fontSize: size <= 28 ? 11 : 13 }}
      aria-hidden
    >
      {initials}
    </span>
  );
}
