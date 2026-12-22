import type { ReactNode } from "react";
import { View } from "react-native";
import { useRouter, type Href } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ArrowLeft2 } from "iconsax-react-native";
import { color, icon, space } from "../theme/tokens";
import { IconButton } from "./IconButton";
import { Text } from "./Text";

/**
 * Standard header for stack screens: 44px back button · centred card-title · optional right slot.
 * `fallback` is where Back goes when there is no history (deep links).
 */
export function ScreenHeader({ title, right, fallback = "/", divider = true, transparent }: { title?: string; right?: ReactNode; fallback?: Href; divider?: boolean; transparent?: boolean }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        paddingTop: insets.top + space.sm,
        paddingHorizontal: space.lg,
        paddingBottom: space.sm,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: transparent ? "transparent" : color.white,
        borderBottomWidth: divider && !transparent ? 1 : 0,
        borderBottomColor: color.lineSoft,
      }}
    >
      <IconButton label="Back" tone="light" onPress={() => (router.canGoBack() ? router.back() : router.replace(fallback))}>
        <ArrowLeft2 size={icon.action} color={color.ink} />
      </IconButton>
      {title ? (
        <Text variant="cardTitle" numberOfLines={1} style={{ flex: 1, textAlign: "center", marginHorizontal: space.sm }}>
          {title}
        </Text>
      ) : (
        <View style={{ flex: 1 }} />
      )}
      <View style={{ minWidth: 44, alignItems: "flex-end" }}>{right}</View>
    </View>
  );
}
