/**
 * The one place photo URLs are built (dashboard, website and mobile).
 * Normal runs use Unsplash. Shareable static builds set NEXT_PUBLIC_LOCAL_PHOTOS / EXPO_PUBLIC_LOCAL_PHOTOS = "1"
 * and ship the same photos as files (photos/<id>.jpg), because those hosts block remote images.
 */
const LOCAL = process.env.NEXT_PUBLIC_LOCAL_PHOTOS === "1" || process.env.EXPO_PUBLIC_LOCAL_PHOTOS === "1";
const BASE = process.env.NEXT_PUBLIC_PHOTO_BASE ?? process.env.EXPO_PUBLIC_PHOTO_BASE ?? "/";

export function unsplashUrl(id: string, { w = 1200, h, q = 75 }: { w?: number; h?: number; q?: number } = {}) {
  if (LOCAL) return `${BASE}photos/${id}.jpg`;
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}${h ? `&h=${h}` : ""}&q=${q}`;
}
