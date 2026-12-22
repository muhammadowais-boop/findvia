import { useEffect, useRef, useState } from "react";
import { Animated, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { color, motion, radius } from "../theme/tokens";
import { Text } from "./Text";

/** White thumb sliding on a cool track (Buy/Rent, Classic/AI, tabs). */
export function Segmented<T extends string>({
  value,
  options,
  onChange,
  style,
  dark,
  height = 44,
}: {
  value: T;
  options: { key: T; label: string; icon?: (active: boolean) => React.ReactNode }[];
  onChange: (v: T) => void;
  style?: StyleProp<ViewStyle>;
  dark?: boolean;
  height?: number;
}) {
  const [w, setW] = useState(0);
  const idx = Math.max(0, options.findIndex((o) => o.key === value));
  const x = useRef(new Animated.Value(idx)).current;
  useEffect(() => {
    Animated.timing(x, { toValue: idx, duration: motion.sheet, easing: motion.ease, useNativeDriver: true }).start();
  }, [idx, x]);
  const seg = w ? (w - 8) / options.length : 0;

  return (
    <View
      accessibilityRole="tablist"
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
      style={[styles.track, { height, backgroundColor: dark ? "rgba(255,255,255,0.14)" : color.cool }, style]}
    >
      {seg > 0 && (
        <Animated.View
          style={[
            styles.thumb,
            { width: seg, height: height - 8, backgroundColor: color.white, transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [0, seg] }) }] },
          ]}
        />
      )}
      {options.map((o) => {
        const active = o.key === value;
        return (
          <Pressable
            key={o.key}
            onPress={() => onChange(o.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={styles.item}
            hitSlop={{ top: 4, bottom: 4 }}
          >
            {o.icon?.(active)}
            <Text variant="label" style={{ color: active ? color.ink : dark ? "rgba(255,255,255,0.8)" : color.textSecondary }}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: "row", borderRadius: radius.full, padding: 4, position: "relative" },
  thumb: { position: "absolute", left: 4, top: 4, borderRadius: radius.full, shadowColor: "#191B23", shadowOpacity: 0.08, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } },
  item: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 },
});

export { Segmented as SegmentedControl };
