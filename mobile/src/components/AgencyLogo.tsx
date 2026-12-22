import { Image, View, type StyleProp, type ViewStyle } from "react-native";
import Svg, { Path } from "react-native-svg";
import { agencies, agencyLogos, logoFit, logoTilePx, logoTileRadius, showMarkWordmark, type AgencyLogoSize } from "../data";
import { agencyLogoFiles } from "../data/agencyLogoFiles";
import { color } from "../theme/tokens";
import { Text } from "./Text";

/** Harbor & Elm Realty mark (same vector as the website, 40×40 viewBox). */
function HarborElmMark({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Path d="M20 5 L29 19 H24 L31 28 H9 L16 19 H11 Z" fill={color.ink} />
      <Path d="M6 32 q4.5 -3 9 0 t9 0 t9 0" stroke={color.mustard} strokeWidth={2.4} fill="none" strokeLinecap="round" />
    </Svg>
  );
}

/**
 * The one agency logo component in the app — identical rules to the website's `AgencyLogo`.
 * Branding comes only from the shared registry (web/src/data/agencyLogos.ts). Sizes: sm 40 · md 64 · lg 104, or a number.
 * Box logos fill the tile with their box colour; wordmarks sit on white with equal-area optical sizing; resizeMode contain.
 */
export function AgencyLogo({ id, size = "md", style }: { id: string; size?: AgencyLogoSize; style?: StyleProp<ViewStyle> }) {
  const tile = logoTilePx(size);
  const asset = agencyLogos[id];
  const name = agencies.find((a) => a.id === id)?.name ?? id;
  const fit = asset ? logoFit(asset, tile) : { width: Math.round(tile * 0.5), height: Math.round(tile * 0.5) };
  const src = asset?.file ? agencyLogoFiles[asset.file] : undefined;
  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={`${name} logo`}
      style={[
        { width: tile, height: tile, borderRadius: logoTileRadius(tile), overflow: "hidden", borderWidth: 1, borderColor: color.line, backgroundColor: asset?.background ?? color.white, alignItems: "center", justifyContent: "center" },
        style,
      ]}
    >
      {src ? (
        <Image source={src} style={{ width: fit.width, height: fit.height }} resizeMode="contain" />
      ) : asset?.kind === "mark" && showMarkWordmark(tile) ? (
        <View style={{ alignItems: "center", gap: 6 }}>
          <HarborElmMark size={Math.round(tile * 0.46)} />
          <Text variant="caption" style={{ fontSize: 9, lineHeight: 11, letterSpacing: 1.4, fontFamily: "Geist_600SemiBold" }}>
            HARBOR & ELM
          </Text>
        </View>
      ) : (
        <HarborElmMark size={fit.width} />
      )}
    </View>
  );
}

