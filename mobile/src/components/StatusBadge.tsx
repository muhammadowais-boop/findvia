import type { ReactNode } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import { Crown1, Star1 } from "iconsax-react-native";
import { color, radius } from "../theme/tokens";
import { Text } from "./Text";

type Tone = "neutral" | "dark" | "photo" | "gold" | "sage" | "warm";

const TONES: Record<Tone, { bg: string; fg: string; border?: string }> = {
  neutral: { bg: color.canvas, fg: color.textSecondary },
  dark: { bg: color.ink, fg: color.white },
  photo: { bg: "rgba(255,255,255,0.95)", fg: color.ink },
  gold: { bg: color.goldSoft, fg: color.gold },
  sage: { bg: color.sageSoft, fg: color.sage },
  warm: { bg: color.white, fg: color.mustardDeep, border: color.mustardLine },
};

/** Small status / meta badge (26px pill): deal type, inquiry status, Featured, Premium. */
export function StatusBadge({ label, tone = "neutral", icon, style }: { label: string; tone?: Tone; icon?: ReactNode; style?: StyleProp<ViewStyle> }) {
  const t = TONES[tone];
  return (
    <View
      style={[
        { flexDirection: "row", alignItems: "center", gap: 4, height: 26, paddingHorizontal: 10, borderRadius: radius.full, backgroundColor: t.bg, borderWidth: t.border ? 1 : 0, borderColor: t.border, alignSelf: "flex-start" },
        style,
      ]}
    >
      {icon}
      <Text variant="caption" style={{ color: t.fg, fontFamily: "Geist_500Medium" }}>
        {label}
      </Text>
    </View>
  );
}

export const FeaturedBadge = () => <StatusBadge label="Featured" tone="photo" icon={<Star1 size={12} color={color.mustard} variant="Bold" />} />;

/** Premium agency indicator. `compact` = crown-only disc (cards); full = crown + label (profile, sheets). */
export function PremiumBadge({ compact }: { compact?: boolean }) {
  if (compact)
    return (
      <View accessibilityLabel="Premium agency" style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: color.mustardSoft, borderWidth: 1, borderColor: color.mustardLine, alignItems: "center", justifyContent: "center" }}>
        <Crown1 size={12} color={color.mustard} variant="Bold" />
      </View>
    );
  return <StatusBadge label="Premium" tone="warm" icon={<Crown1 size={12} color={color.mustard} variant="Bold" />} />;
}
