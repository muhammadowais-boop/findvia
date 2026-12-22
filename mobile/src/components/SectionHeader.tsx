import { View, type StyleProp, type ViewStyle } from "react-native";
import { ArrowRight } from "iconsax-react-native";
import { color } from "../theme/tokens";
import { Pressable } from "./Pressable";
import { Text } from "./Text";

export function SectionHeader({ title, sub, action, onAction, style }: { title: string; sub?: string; action?: string; onAction?: () => void; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", gap: 12, paddingHorizontal: 20 }, style]}>
      <View style={{ flex: 1 }}>
        <Text variant="section">{title}</Text>
        {sub ? (
          <Text variant="body" tone="secondary" style={{ marginTop: 4 }}>
            {sub}
          </Text>
        ) : null}
      </View>
      {action ? (
        <Pressable onPress={onAction} accessibilityRole="button" hitSlop={10} style={{ flexDirection: "row", alignItems: "center", gap: 4, minHeight: 44 }}>
          <Text variant="label">
            {action}
          </Text>
          <ArrowRight size={16} color={color.ink} />
        </Pressable>
      ) : null}
    </View>
  );
}
