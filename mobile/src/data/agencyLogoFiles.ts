/**
 * Bundled logo files for the mobile app, keyed by the registry's `file` name (web/src/data/agencyLogos.ts).
 * React Native needs static `require`s, so this is the only mobile-side list; never assign logos per screen.
 * Files are byte-identical copies of web/public/agencies.
 */
export const agencyLogoFiles: Record<string, number> = {
  "sothebys.png": require("../../assets/agencies/sothebys.png"),
  "coldwell-banker.png": require("../../assets/agencies/coldwell-banker.png"),
  "keller-williams.png": require("../../assets/agencies/keller-williams.png"),
  "remax.png": require("../../assets/agencies/remax.png"),
};
