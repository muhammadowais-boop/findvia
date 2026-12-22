import type { ReactNode } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import { color, shadow } from "../theme/tokens";
import { Pressable } from "./Pressable";

/** 44px round icon button. `tone="photo"` = white/90 over imagery, `dark` = charcoal fill. */
export function IconButton({
  children,
  onPress,
  label,
  tone = "light",
  size = 44,
  style,
  selected,
}: {
  children: ReactNode;
  onPress?: () => void;
  label: string;
  tone?: "light" | "photo" | "dark" | "plain";
  size?: number;
  style?: StyleProp<ViewStyle>;
  selected?: boolean;
}) {
  const t = {
    light: { backgroundColor: color.white, borderWidth: 1, borderColor: color.line },
    photo: { backgroundColor: "rgba(255,255,255,0.92)", ...shadow.card },
    dark: { backgroundColor: color.ink },
    plain: { backgroundColor: "transparent" },
  }[tone];
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={selected === undefined ? undefined : { selected }}
      hitSlop={6}
      scaleTo={0.92}
      style={[{ width: size, height: size, borderRadius: size / 2, alignItems: "center", justifyContent: "center" }, t, style]}
    >
      {children}
    </Pressable>
  );
}
