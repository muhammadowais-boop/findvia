import Svg, { Path } from "react-native-svg";
import { LOGO_VIEWBOX, MARK_OUTER, MARK_PIN, WORDMARK } from "../../../web/src/data/brandLogo";
import { color } from "../theme/tokens";

/**
 * Findvia logo — the same artwork as the website (`web/src/data/brandLogo.ts`).
 * `size` is the logo height in pt. `wordmark={false}` draws the mark only (AI avatar); `light` for photos.
 */
export function Logo({ light, size = 26, wordmark = true }: { light?: boolean; size?: number; wordmark?: boolean }) {
  const ink = light ? color.white : color.ink;
  const vw = wordmark ? LOGO_VIEWBOX.full : LOGO_VIEWBOX.mark;
  return (
    <Svg
      accessibilityRole="image"
      accessibilityLabel="Findvia"
      width={(size * vw) / LOGO_VIEWBOX.height}
      height={size}
      viewBox={`0 0 ${vw} ${LOGO_VIEWBOX.height}`}
      fill="none"
    >
      <Path d={MARK_OUTER} fill={ink} />
      <Path d={MARK_PIN} fill={color.mustard} />
      {wordmark ? <Path d={WORDMARK} fill={ink} /> : null}
    </Svg>
  );
}
