/**
 * Central agency logo registry — the only place agency branding is assigned. The website, the agency
 * dashboard and the mobile app all render logos through their `AgencyLogo` component, which reads this file.
 *
 * Assets live in `web/public/agencies/<file>` (copied 1:1 to `mobile/assets/agencies/<file>`). They are the
 * client-supplied originals: colours, typography and proportions untouched. White grounds were converted to
 * transparency and trimmed; box logos keep their own box.
 *
 * kind
 *  - "box":      the logo is a filled rectangle (Sotheby's, Coldwell Banker). The tile is filled with
 *                `background` (the box's edge colour) so the box reads as the tile, never a box inside a box.
 *  - "wordmark": transparent artwork on a white tile (Keller Williams, RE/MAX).
 *  - "mark":     vector mark drawn in code (Harbor & Elm Realty, the prototype's own agency).
 */
export type AgencyLogoKind = "box" | "wordmark" | "mark";

export type AgencyLogoAsset = {
  kind: AgencyLogoKind;
  /** File name in public/agencies (web) and assets/agencies (mobile). Absent for code-drawn marks. */
  file?: string;
  /** Intrinsic pixel size of the asset (aspect ratio source). */
  width: number;
  height: number;
  /** Tile background. */
  background: string;
};

export const agencyLogos: Record<string, AgencyLogoAsset> = {
  "harbor-elm": { kind: "mark", width: 40, height: 40, background: "#FFFFFF" },
  sothebys: { kind: "box", file: "sothebys.png", width: 225, height: 84, background: "#002A5B" },
  "coldwell-banker": { kind: "box", file: "coldwell-banker.png", width: 218, height: 66, background: "#2D5087" },
  "keller-williams": { kind: "wordmark", file: "keller-williams.png", width: 126, height: 110, background: "#FFFFFF" },
  remax: { kind: "wordmark", file: "remax.png", width: 225, height: 64, background: "#FFFFFF" },
};

/** Tile sizes (px / pt). sm: inline beside names and in inquiry rows · md: agency rows, property details · lg: directory cards, agency profile. */
export const AGENCY_LOGO_SIZES = { sm: 40, md: 64, lg: 104 } as const;
export type AgencyLogoSize = keyof typeof AGENCY_LOGO_SIZES | number;

export const logoTilePx = (size: AgencyLogoSize) => (typeof size === "number" ? size : AGENCY_LOGO_SIZES[size]);

/** Tile corner radius for a tile size (16 at lg, 12 at md, 8 at sm). */
export const logoTileRadius = (tile: number) => (tile >= 96 ? 16 : tile >= 56 ? 12 : 8);

/** Harbor & Elm shows its wordmark under the mark only where the text stays ≥ 9px. */
export const showMarkWordmark = (tile: number) => tile >= 96;

/**
 * Optical sizing: the rendered artwork box inside a tile, so square and wide logos carry the same visual weight.
 * Box logos span the tile width (their box becomes the tile); wordmarks and marks get an equal-area box,
 * clamped so wide wordmarks stay inside the tile and tall ones keep breathing room.
 */
export function logoFit(asset: AgencyLogoAsset, tile: number): { width: number; height: number } {
  const aspect = asset.width / asset.height;
  if (asset.kind === "box") {
    let w = tile;
    let h = w / aspect;
    if (h > tile) {
      h = tile;
      w = h * aspect;
    }
    return { width: Math.round(w), height: Math.round(h) };
  }
  const area = (asset.kind === "mark" ? 0.26 : 0.3) * tile * tile;
  let w = Math.sqrt(area * aspect);
  let h = w / aspect;
  const maxW = tile * 0.8;
  const maxH = tile * 0.64;
  if (w > maxW) {
    w = maxW;
    h = w / aspect;
  }
  if (h > maxH) {
    h = maxH;
    w = h * aspect;
  }
  return { width: Math.round(w), height: Math.round(h) };
}
