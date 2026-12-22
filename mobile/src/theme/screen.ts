import { Dimensions, Platform } from "react-native";

/**
 * The phone the app is laid out for. On native this is the real window; in the desktop web preview the app runs
 * inside an iPhone frame (iPhone 15 Pro Max points: 430 × 932, 59pt top / 34pt bottom safe areas).
 */
export const DEVICE = { width: 430, height: 932, top: 59, bottom: 34, radius: 55 } as const;

/** True when the web preview shows the iPhone frame (desktop-width browsers; add `?frame=0` to turn it off). */
export const deviceFramed =
  Platform.OS === "web" && typeof window !== "undefined" && window.innerWidth >= 700 && !/[?&]frame=0\b/.test(window.location.search);

/** Screen size every layout should use instead of `Dimensions.get("window")`. */
export function screenSize() {
  if (deviceFramed) return { width: DEVICE.width, height: DEVICE.height };
  const d = Dimensions.get("window");
  return { width: Math.min(d.width, DEVICE.width), height: d.height };
}
