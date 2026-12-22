import type { ReactNode } from "react";
import { color, radius } from "../theme/tokens";
import { Pressable } from "./Pressable";
import { Text } from "./Text";

export function Chip({ label, selected, onPress, icon, trailing }: { label: string; selected?: boolean; onPress?: () => void; icon?: ReactNode; trailing?: ReactNode }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      style={{
        height: 38,
        paddingHorizontal: 15,
        borderRadius: radius.full,
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        backgroundColor: selected ? color.ink : color.white,
        borderWidth: 1,
        borderColor: selected ? color.ink : color.line,
      }}
    >
      {icon}
      <Text variant="label" style={{ color: selected ? color.white : color.ink }}>
        {label}
      </Text>
      {trailing}
    </Pressable>
  );
}

export { Chip as FilterChip };
