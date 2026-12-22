import type { ReactNode } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { color, shadow, space } from "../theme/tokens";

/** Persistent bottom action area (property details, agency profile): white, hairline top, safe-area aware. */
export function StickyActionBar({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        flexDirection: "row",
        alignItems: "center",
        gap: space.md,
        paddingHorizontal: space.xl,
        paddingTop: space.md,
        paddingBottom: insets.bottom + space.md,
        backgroundColor: color.white,
        borderTopWidth: 1,
        borderTopColor: color.lineSoft,
        ...shadow.card,
      }}
    >
      {children}
    </View>
  );
}

/** Content padding to reserve under scroll views that sit above a StickyActionBar. */
export const STICKY_BAR_CLEARANCE = 112;
