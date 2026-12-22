import type { ReactNode } from "react";
import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { color, radius } from "../theme/tokens";
import { Pressable } from "./Pressable";
import { Text } from "./Text";

/**
 * AppButton. Fully rounded like the website buttons (web token wins over the generic 12px default).
 * - primary: charcoal fill, white label (main action per screen)
 * - secondary: white fill, `line` border, charcoal label
 * - text: no container, label (+ optional arrow)
 * - onPhoto / textOnPhoto: the same two treatments on photography (onboarding, auth)
 * - accent: mustard fill — reserved for the onboarding "Get Started" only
 * States: pressed (scale .98 + opacity), disabled (40%), loading (spinner, not pressable).
 */
export type ButtonVariant = "primary" | "secondary" | "text" | "onPhoto" | "textOnPhoto" | "accent";

const VARIANTS: Record<ButtonVariant, { bg: string; fg: string; border?: string }> = {
  primary: { bg: color.ink, fg: color.white },
  secondary: { bg: color.white, fg: color.ink, border: color.line },
  text: { bg: "transparent", fg: color.ink },
  onPhoto: { bg: "rgba(255,255,255,0.16)", fg: color.white, border: "rgba(255,255,255,0.4)" },
  textOnPhoto: { bg: "transparent", fg: color.white },
  accent: { bg: color.mustard, fg: color.ink },
};

export function Button({
  label,
  onPress,
  variant = "primary",
  icon,
  iconRight,
  disabled,
  loading,
  size = "md",
  style,
  accessibilityLabel,
}: {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  icon?: ReactNode;
  iconRight?: ReactNode;
  disabled?: boolean;
  loading?: boolean;
  /** md = 52px (default), sm = 40px for inline actions */
  size?: "md" | "sm";
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}) {
  const v = VARIANTS[variant];
  const height = size === "sm" ? 40 : 52;
  return (
    <Pressable
      onPress={loading ? undefined : onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!disabled, busy: !!loading }}
      style={[
        styles.base,
        { height, paddingHorizontal: size === "sm" ? 16 : variant === "text" ? 4 : 22, backgroundColor: v.bg, borderColor: v.border, borderWidth: v.border ? 1 : 0 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={v.fg} />
      ) : (
        <>
          {icon ? <View>{icon}</View> : null}
          <Text variant={size === "sm" ? "label" : "button"} style={{ color: v.fg }}>
            {label}
          </Text>
          {iconRight ? <View>{iconRight}</View> : null}
        </>
      )}
    </Pressable>
  );
}

export const AppButton = Button;

const styles = StyleSheet.create({
  base: { borderRadius: radius.full, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
});
