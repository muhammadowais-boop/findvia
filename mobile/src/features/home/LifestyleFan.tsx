import { useEffect, useMemo, useRef, useState } from "react";
import { Animated, PanResponder, Pressable as RNPressable, StyleSheet, View } from "react-native";
import { screenSize } from "../../theme/screen";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { ArrowLeft, ArrowRight } from "iconsax-react-native";
import { Pressable } from "../../components/Pressable";
import { Text } from "../../components/Text";
import { LifestyleCard } from "../../components/LifestyleCard";
import { lifestyles, listings } from "../../data";
import { defaultFilters } from "../../data/search";
import { useApp } from "../../store/app";
import { color, motion, radius, shadow, gradient } from "../../theme/tokens";

/** Same order as the website fan: the middle card starts in front. */
const ORDER = ["historic", "hill-country", "suburban", "city", "coastal"];
const ITEMS = ORDER.map((id) => lifestyles.find((l) => l.id === id)!).filter(Boolean);
const N = ITEMS.length;
const count = (places: string[]) => listings.filter((p) => places.some((pl) => p.location.includes(pl))).length;
/** Signed distance from the active card, wrapped into -2..2 so the fan loops. */
const wrap = (d: number) => ((((d + 2) % N) + N) % N) - 2;

export function LifestyleFan() {
  const router = useRouter();
  const setFilters = useApp((s) => s.setFilters);
  const deal = useApp((s) => s.filters.deal);
  const W = screenSize().width;
  const CW = Math.round(W * 0.6);
  const CH = Math.round(CW * 1.34);
  const [active, setActive] = useState(2);
  const pos = useRef(ITEMS.map((_, i) => new Animated.Value(wrap(i - 2)))).current;
  const at = useRef(ITEMS.map((_, i) => wrap(i - 2)));

  useEffect(() => {
    ITEMS.forEach((_, i) => {
      const to = wrap(i - active);
      const from = at.current[i];
      at.current[i] = to;
      // A card wrapping from one end of the fan to the other jumps instead of flying across
      if (Math.abs(to - from) > 2) pos[i].setValue(to);
      else Animated.timing(pos[i], { toValue: to, duration: 520, easing: motion.ease, useNativeDriver: true }).start();
    });
  }, [active, pos]);

  const go = (d: number) => setActive((a) => (a + d + N) % N);
  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 12 && Math.abs(g.dx) > Math.abs(g.dy),
        onPanResponderRelease: (_, g) => {
          if (g.dx < -40) go(1);
          else if (g.dx > 40) go(-1);
        },
      }),
    [], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const open = (id: string) => {
    setFilters({ ...defaultFilters(deal), lifestyle: id });
    router.push("/explore");
  };
  const cur = ITEMS[active];

  return (
    <View style={{ paddingTop: 34, paddingBottom: 30 }}>
      <LinearGradient colors={gradient.band} locations={[0, 0.5, 1]} style={StyleSheet.absoluteFill} />
      <View style={{ paddingHorizontal: 24, alignItems: "center" }}>
        <Text variant="display" align="center">
          A home for{" "}
          <Text variant="display" style={{ color: color.mustard }}>
            every chapter
          </Text>
          .
        </Text>
        <Text variant="body" tone="secondary" align="center" style={{ marginTop: 8, maxWidth: 300 }}>
          Discover neighborhoods, spaces and homes that reflect your lifestyle.
        </Text>
      </View>

      {/* Fan */}
      <View {...pan.panHandlers} style={{ height: CH + 56, marginTop: 22 }}>
        {ITEMS.map((l, i) => {
          const d = wrap(i - active);
          const front = d === 0;
          const n = count(l.places);
          const p = pos[i];
          return (
            <Animated.View
              key={l.id}
              style={{
                position: "absolute",
                top: 10,
                left: (W - CW) / 2,
                width: CW,
                height: CH,
                zIndex: 10 - Math.abs(d),
                transform: [
                  { translateX: p.interpolate({ inputRange: [-2, -1, 0, 1, 2], outputRange: [-W * 0.6, -W * 0.36, 0, W * 0.36, W * 0.6] }) },
                  { translateY: p.interpolate({ inputRange: [-2, -1, 0, 1, 2], outputRange: [40, 16, 0, 16, 40] }) },
                  { rotate: p.interpolate({ inputRange: [-2, -1, 0, 1, 2], outputRange: ["-16deg", "-9deg", "0deg", "9deg", "16deg"] }) },
                  { scale: p.interpolate({ inputRange: [-2, -1, 0, 1, 2], outputRange: [0.74, 0.86, 1, 0.86, 0.74] }) },
                ],
              }}
            >
              <RNPressable
                onPress={() => (front ? open(l.id) : setActive(i))}
                accessibilityRole="button"
                accessibilityLabel={front ? `${l.title}: browse ${n} homes` : `Show ${l.title}`}
                style={{ flex: 1, borderRadius: radius.photo, ...shadow.card }}
              >
                <LifestyleCard l={l} count={n} front={front} />
              </RNPressable>
            </Animated.View>
          );
        })}
      </View>

      {/* Controls */}
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 16 }}>
        <Pressable onPress={() => go(-1)} accessibilityRole="button" accessibilityLabel="Previous lifestyle" style={[styles.ctrl, { backgroundColor: color.white, borderWidth: 1, borderColor: color.line }]}>
          <ArrowLeft size={18} color={color.ink} />
        </Pressable>
        {/* Position indicator (navigation is the arrows and swipe) */}
        <View style={{ flexDirection: "row", gap: 5 }} accessibilityLabel={`${active + 1} of ${ITEMS.length}`}>
          {ITEMS.map((l, i) => (
            <View key={l.id} style={{ height: 6, width: i === active ? 22 : 6, borderRadius: 3, backgroundColor: i === active ? color.ink : color.line }} />
          ))}
        </View>
        <Pressable onPress={() => go(1)} accessibilityRole="button" accessibilityLabel="Next lifestyle" style={[styles.ctrl, { backgroundColor: color.ink }]}>
          <ArrowRight size={18} color={color.white} />
        </Pressable>
      </View>
      <Text variant="body" tone="secondary" align="center" style={{ marginTop: 10 }}>
        <Text variant="body" style={{ color: color.ink }}>
          {cur.title}
        </Text>{" "}
        · {count(cur.places)} featured homes
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  ctrl: { width: 46, height: 46, borderRadius: 23, alignItems: "center", justifyContent: "center" },
});
