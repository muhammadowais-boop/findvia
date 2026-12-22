import { useEffect, useRef } from "react";
import { Animated, Pressable, StyleSheet, View } from "react-native";
import { BlurView } from "expo-blur";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Buildings, Heart, Home2, SearchNormal1, User, type Icon } from "iconsax-react-native";
import { color, motion } from "../theme/tokens";
import { Text } from "./Text";

const ITEMS: Record<string, { label: string; icon: Icon }> = {
  index: { label: "Home", icon: Home2 },
  explore: { label: "Explore", icon: SearchNormal1 },
  agencies: { label: "Agencies", icon: Buildings },
  saved: { label: "Saved", icon: Heart },
  profile: { label: "Profile", icon: User },
};

/** Expo Router (SDK 58) tab bar props: state + navigateToTab(routeKey). */
type Props = {
  state: { index: number; routes: { key: string; name: string }[] };
  navigateToTab: (routeKey: string) => void;
};

const BAR_H = 66;
const PILL_H = 50;

/** The selected tab: a soft grey pill with a Bold charcoal icon and the tab name; it pops in when selected. */
function ActivePill({ icon: I, label }: { icon: Icon; label: string }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(a, { toValue: 1, duration: motion.sheet, easing: motion.ease, useNativeDriver: true }).start();
  }, [a]);
  return (
    <Animated.View style={[styles.pill, { opacity: a, transform: [{ scale: a.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }] }]}>
      <I size={21} color={color.ink} variant="Bold" />
      <Text variant="label" style={{ color: color.ink }} numberOfLines={1}>
        {label}
      </Text>
    </Animated.View>
  );
}

/**
 * Light frosted-glass tab bar: blurred translucent white with a bright 2px rim and soft shadow. The selected tab
 * is a grey pill with a Bold icon and its name; the others are grey outline icons.
 */
export function TabBar({ state, navigateToTab }: Props) {
  const insets = useSafeAreaInsets();
  const routes = state.routes.filter((r) => ITEMS[r.name]);
  const activeKey = state.routes[state.index]?.key;

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 12) }]}>
      <View style={styles.shadow}>
        <View style={styles.bar} accessibilityRole="tablist">
          <BlurView intensity={30} tint="light" style={StyleSheet.absoluteFill} />
          <View style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(248,248,249,0.78)" }]} />

          {routes.map((r) => {
            const item = ITEMS[r.name];
            const active = r.key === activeKey;
            const I = item.icon;
            return (
              <Pressable
                key={r.key}
                accessibilityRole="tab"
                accessibilityLabel={item.label}
                accessibilityState={{ selected: active }}
                onPress={() => {
                  if (!active) navigateToTab(r.key);
                }}
                style={active ? styles.itemActive : styles.item}
                hitSlop={4}
              >
                {active ? <ActivePill icon={I} label={item.label} /> : <I size={22} color="#6E6E75" variant="Linear" />}
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: "absolute", left: 0, right: 0, bottom: 0, paddingHorizontal: 20, alignItems: "center" },
  shadow: { alignSelf: "stretch", borderRadius: BAR_H / 2, shadowColor: "#191B23", shadowOpacity: 0.14, shadowRadius: 22, shadowOffset: { width: 0, height: 10 }, elevation: 8 },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    height: BAR_H,
    borderRadius: BAR_H / 2,
    paddingHorizontal: 8,
    overflow: "hidden",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.95)",
  },
  item: { flex: 1, height: PILL_H, alignItems: "center", justifyContent: "center" },
  itemActive: { flexGrow: 2.8, flexShrink: 0, flexBasis: 0, height: PILL_H, justifyContent: "center" },
  pill: {
    height: PILL_H,
    borderRadius: PILL_H / 2,
    backgroundColor: "#E8E8EA",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 14,
  },
});

/** Space to leave at the bottom of tab screens so content clears the floating bar. */
export const TAB_CLEARANCE = 110;

export { TabBar as BottomNavigation };
