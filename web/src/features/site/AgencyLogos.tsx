import { agencies } from "@/data/marketplace";
import { agencyLogos, logoFit, logoTilePx, logoTileRadius, showMarkWordmark, type AgencyLogoSize } from "@/data/agencyLogos";

/**
 * The one agency logo component on the web (landing directory, property details, anywhere an agency is shown).
 * Branding comes only from the central registry `@/data/agencyLogos`. Sizes: sm 40 · md 64 · lg 104 (or a number).
 * Box logos fill the tile with their own box colour; wordmarks sit on white with equal-area optical sizing;
 * Harbor & Elm uses its vector mark (+ wordmark at lg). Artwork is always `object-fit: contain`, never cropped.
 */
const INK = "#191B23";
const GOLD = "#DAA21F";

function HarborElmMark({ label, size }: { label: string; size: number }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} className="shrink-0" role={label ? "img" : undefined} aria-label={label || undefined} aria-hidden={label ? undefined : true}>
      <path d="M20 5 L29 19 H24 L31 28 H9 L16 19 H11 Z" fill={INK} />
      <path d="M6 32 q4.5 -3 9 0 t9 0 t9 0" stroke={GOLD} strokeWidth="2.4" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function AgencyLogo({ id, name, size = "md", className = "" }: { id: string; name?: string; size?: AgencyLogoSize; className?: string }) {
  const tile = logoTilePx(size);
  const asset = agencyLogos[id];
  const label = `${name ?? agencies.find((a) => a.id === id)?.name ?? id} logo`;
  const fit = asset ? logoFit(asset, tile) : { width: Math.round(tile * 0.5), height: Math.round(tile * 0.5) };
  const lockup = asset?.kind === "mark" && showMarkWordmark(tile);
  return (
    <span
      className={`flex shrink-0 items-center justify-center overflow-hidden ring-1 ring-inset ring-[#E0E0E3] ${className}`}
      style={{ width: tile, height: tile, borderRadius: logoTileRadius(tile), background: asset?.background ?? "#FFFFFF" }}
    >
      {asset?.file ? (
        <img src={`/agencies/${asset.file}`} alt={label} width={fit.width} height={fit.height} className="object-contain" style={{ width: fit.width, height: fit.height }} />
      ) : lockup ? (
        <span className="flex flex-col items-center gap-1.5" role="img" aria-label={label}>
          <HarborElmMark label="" size={Math.round(tile * 0.46)} />
          <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-ink-strong">Harbor &amp; Elm</span>
        </span>
      ) : (
        <HarborElmMark label={label} size={fit.width} />
      )}
    </span>
  );
}
