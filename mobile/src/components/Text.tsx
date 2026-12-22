import { Text as RNText, type TextProps, type TextStyle } from "react-native";
import { color, type TypeVariant, type as typeScale } from "../theme/tokens";

export type TextTone = "ink" | "body" | "secondary" | "muted" | "white" | "champagne" | "mustard";

type Props = TextProps & {
  variant?: TypeVariant;
  tone?: TextTone;
  tabular?: boolean;
  align?: TextStyle["textAlign"];
};

const tones: Record<TextTone, string> = {
  ink: color.ink,
  body: color.textBody,
  secondary: color.textSecondary,
  muted: color.textMuted,
  white: color.white,
  champagne: color.champagne,
  mustard: color.mustardDeep,
};

/**
 * AppText — the only text primitive. Size, weight and line height come from the `variant`
 * (tokens.type); colour from `tone`. Screens may add layout styles (margins, flex), not type styles.
 */
export function Text({ variant = "body", tone = "ink", tabular, align, style, ...rest }: Props) {
  return (
    <RNText
      maxFontSizeMultiplier={1.3}
      {...rest}
      style={[typeScale[variant], { color: tones[tone], textAlign: align }, tabular && { fontVariant: ["tabular-nums"] }, style]}
    />
  );
}

export const AppText = Text;
