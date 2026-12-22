import { StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { ArrowUp, Home2, Location } from "iconsax-react-native";
import { unsplash, type lifestyles } from "../data";
import { color, radius, space } from "../theme/tokens";
import { Text } from "./Text";

type Lifestyle = (typeof lifestyles)[number];

/**
 * Lifestyle card (same anatomy as the website "A home for every chapter" card): title top-left, arrow disc
 * top-right (mustard when it's the front card), charcoal bottom fade with blurb, hairline, place + count.
 */
export function LifestyleCard({ l, count, front }: { l: Lifestyle; count: number; front?: boolean }) {
  return (
    <View style={styles.card}>
      <Image source={unsplash(l.photo, 700)} style={StyleSheet.absoluteFill} contentFit="cover" transition={300} />
      <LinearGradient colors={["rgba(16,17,22,0.45)", "rgba(16,17,22,0)"]} locations={[0, 0.3]} style={StyleSheet.absoluteFill} />
      <LinearGradient colors={["rgba(16,17,22,0)", "rgba(16,17,22,0.35)", "rgba(16,17,22,0.82)"]} locations={[0.42, 0.66, 1]} style={StyleSheet.absoluteFill} />
      <Text variant="cardTitle" tone="white" style={{ position: "absolute", left: 14, top: 14, right: 56 }}>
        {l.title}
      </Text>
      <View style={[styles.arrow, { backgroundColor: front ? color.mustard : color.white }]}>
        <ArrowUp size={16} color={color.ink} style={{ transform: [{ rotate: "45deg" }] }} />
      </View>
      <View style={{ position: "absolute", left: 14, right: 14, bottom: 14 }}>
        <Text variant="body" tone="white" numberOfLines={2}>
          {l.blurb}
        </Text>
        <View style={styles.meta}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: space.xs, flex: 1, minWidth: 0 }}>
            <Location size={14} color="rgba(255,255,255,0.9)" />
            <Text variant="caption" numberOfLines={1} style={{ color: "rgba(255,255,255,0.9)", flex: 1 }}>
              {l.caption}
            </Text>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: space.xs }}>
            <Home2 size={14} color={color.white} />
            <Text variant="label" tone="white" tabular>
              {front ? `${count} featured` : count}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, borderRadius: radius.photo, overflow: "hidden", backgroundColor: color.cream },
  arrow: { position: "absolute", right: 12, top: 12, width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  meta: { flexDirection: "row", alignItems: "center", gap: space.sm, marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.22)" },
});
