"use client";

import { useEffect, useState } from "react";

/** SSR-safe media query hook. Returns `fallback` until mounted, then tracks the query. */
export function useMediaQuery(query: string, fallback = false) {
  const [match, setMatch] = useState(fallback);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatch(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return match;
}
