import { Text as RNText, type StyleProp, type TextStyle } from "react-native";
import type { MarketListing } from "../data";
import { color, font, type as typeScale } from "../theme/tokens";

/**
 * Price in USD with a muted $ prefix and a muted /mo suffix for rentals.
 * `primary` (26/600) on detail pages and sticky bars; `card` (20/500) on every property card.
 */
export function Price({ p, variant = "card", light, style }: { p: MarketListing; variant?: "primary" | "card"; light?: boolean; style?: StyleProp<TextStyle> }) {
  const t = variant === "primary" ? typeScale.price : typeScale.cardPrice;
  const main = light ? color.white : color.ink;
  const muted = light ? "rgba(255,255,255,0.65)" : color.textMuted;
  return (
    <RNText maxFontSizeMultiplier={1.3} style={[t, { color: main, fontVariant: ["tabular-nums"] }, style]}>
      <RNText style={{ color: muted }}>$</RNText>
      {p.price.replace("$", "")}
      {p.priceSuffix ? <RNText style={{ fontFamily: font.regular, fontSize: variant === "primary" ? 15 : 13, color: muted }}>{p.priceSuffix}</RNText> : null}
    </RNText>
  );
}
