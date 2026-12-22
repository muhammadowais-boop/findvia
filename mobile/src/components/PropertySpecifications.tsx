import { View } from "react-native";
import { isCommercial, type MarketListing } from "../data";
import { color, radius, space } from "../theme/tokens";
import { Text } from "./Text";

/** Compact spec strip (same as the website details page): Type · Beds · Baths · Sqft (short labels so 4 columns fit at 360px). No beds/baths for offices. */
export function PropertySpecifications({ p }: { p: MarketListing }) {
  const office = isCommercial(p);
  const specs = [
    { label: "Type", value: p.type },
    ...(!office && p.beds ? [{ label: "Beds", value: String(p.beds) }] : []),
    ...(!office && p.baths ? [{ label: "Baths", value: String(p.baths) }] : []),
    { label: "Sqft", value: p.area.replace(" sqft", "") },
  ];
  return (
    <View style={{ flexDirection: "row", borderRadius: radius.card, borderWidth: 1, borderColor: color.lineSoft, paddingVertical: space.md }}>
      {specs.map((s, i) => (
        <View key={s.label} style={{ flex: 1, minWidth: 0, paddingHorizontal: space.sm + 2, borderLeftWidth: i ? 1 : 0, borderLeftColor: color.lineSoft }}>
          <Text variant="caption" tone="secondary" numberOfLines={1}>
            {s.label}
          </Text>
          <Text variant="button" numberOfLines={1} tabular style={{ marginTop: 2 }}>
            {s.value}
          </Text>
        </View>
      ))}
    </View>
  );
}
