"use client";

import { useEffect, useRef, useState } from "react";
import { Gallery } from "iconsax-react";
import { cn } from "@/lib/cn";
import { stockPhotos } from "@/data/dashboard";

/**
 * Photo slot. Tries /images/<src> first (your own photo), then a dummy stock photo,
 * and finally a labelled placeholder (e.g. "P1").
 */
export function PropertyImage({
  src,
  label,
  alt,
  className,
  imgClassName,
  tone = "light",
}: {
  src: string;
  label: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  tone?: "light" | "dark";
}) {
  // 0 = local file, 1 = stock photo, 2 = placeholder
  const sources = [`/images/${src}`, stockPhotos[src]].filter(Boolean) as string[];
  const [stage, setStage] = useState(0);
  const failed = stage >= sources.length;
  const next = () => setStage((s) => s + 1);
  const imgRef = useRef<HTMLImageElement>(null);

  // The image may fail before hydration attaches onError — check once mounted.
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) next();
  }, [src, stage]);

  return (
    <div className={cn("relative overflow-hidden", className)}>
      {!failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={imgRef}
          key={sources[stage]}
          src={sources[stage]}
          alt={alt}
          onError={next}
          className={cn("h-full w-full object-cover", imgClassName)}
        />
      ) : (
        <div
          className={cn(
            "flex h-full w-full flex-col items-center justify-center gap-2",
            tone === "dark" ? "bg-char-800 text-char-300" : "bg-mist-100 text-char-500",
          )}
          role="img"
          aria-label={`${alt} (photo placeholder ${label})`}
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.5]"
            style={{
              backgroundImage:
                tone === "dark"
                  ? "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)"
                  : "linear-gradient(rgba(25,27,35,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(25,27,35,0.06) 1px, transparent 1px)",
              backgroundSize: "24px 24px",
            }}
          />
          <Gallery size={22} variant="Linear" color="currentColor" />
          <span className="relative text-xs font-semibold tracking-wide">{label}</span>
        </div>
      )}
    </div>
  );
}
