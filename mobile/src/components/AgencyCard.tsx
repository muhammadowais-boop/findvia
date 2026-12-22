import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { useRouter } from "expo-router";
import { Location } from "iconsax-react-native";
import type { Agency } from "../data";
import { color, radius } from "../theme/tokens";
import { AgencyLogo } from "./AgencyLogo";
import { PremiumBadge } from "./StatusBadge";
import { Pressable } from "./Pressable";
import { Text } from "./Text";

export { PremiumBadge } from "./StatusBadge";

/** Directory-style agency card (matches the website): large logo tile, name, sale/rent counts and city. */
export function AgencyCard({ a, width, style }: { a: Agency; width?: number; style?: StyleProp<ViewStyle> }) {
  const router = useRouter();
  return (
    <Pressable
      onPress={() => router.push(`/agency/${a.id}`)}
      accessibilityRole="link"
      accessibilityLabel={`${a.name}, ${a.forSale} for sale, ${a.forRent} for rent, ${a.base}`}
      style={[styles.card, { width }, style]}
    >
      <AgencyLogo id={a.id} size={84} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text variant="cardTitle" numberOfLines={1} style={{ paddingRight: a.premium ? 26 : 0 }}>
          {a.name}
        </Text>
        <Text variant="body" tone="secondary" style={{ marginTop: 5 }} tabular>
          <Text variant="body" style={{ color: color.ink }}>
            {a.forSale}
          </Text>{" "}
          for Sale <Text style={{ color: color.line }}>|</Text>{" "}
          <Text variant="body" style={{ color: color.ink }}>
            {a.forRent}
          </Text>{" "}
          for Rent
        </Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 5, marginTop: 7 }}>
          <Location size={15} color={color.mustard} variant="Bold" />
          <Text variant="body" tone="secondary" numberOfLines={1}>
            {a.base}
          </Text>
        </View>
      </View>
      {a.premium ? (
        <View style={{ position: "absolute", right: 12, top: 12 }}>
          <PremiumBadge compact />
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: "row", alignItems: "center", gap: 14, padding: 12, borderRadius: radius.card, borderWidth: 1, borderColor: color.line, backgroundColor: color.white },
});
