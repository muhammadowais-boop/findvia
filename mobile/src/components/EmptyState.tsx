import type { ReactNode } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import { color, space } from "../theme/tokens";
import { Button } from "./Button";
import { Text } from "./Text";

/** One empty-state pattern: 64px ivory icon disc → section title → body → optional primary action. */
export function EmptyState({
  icon,
  title,
  body,
  action,
  style,
}: {
  icon: ReactNode;
  title: string;
  body: string;
  action?: { label: string; onPress: () => void };
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[{ alignItems: "center", paddingHorizontal: space["3xl"], paddingVertical: space["4xl"] }, style]}>
      <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: color.ivory, alignItems: "center", justifyContent: "center" }}>{icon}</View>
      <Text variant="section" align="center" style={{ marginTop: space.lg }}>
        {title}
      </Text>
      <Text variant="body" tone="secondary" align="center" style={{ marginTop: space.sm, maxWidth: 300 }}>
        {body}
      </Text>
      {action ? <Button label={action.label} onPress={action.onPress} style={{ marginTop: space["2xl"], alignSelf: "stretch" }} /> : null}
    </View>
  );
}
