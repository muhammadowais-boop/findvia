import { View } from "react-native";
import { Bus, Profile2User, Routing, Shop, VolumeSlash, type Icon } from "iconsax-react-native";
import type { MarketListing } from "../data";
import { neighbourhoodFor } from "../data";
import { color, font, radius, space } from "../theme/tokens";
import { Text } from "./Text";

type Key = "walk" | "transit" | "family" | "quiet" | "essentials";
const META: Record<Key, { icon: Icon; bands: [number, string, string][] }> = {
  walk: { icon: Routing, bands: [[8, "Very walkable", "Most errands on foot"], [5, "Somewhat walkable", "Some errands on foot"], [0, "Car required", "Almost all errands need a car"]] },
  transit: { icon: Bus, bands: [[8, "Excellent transit", "Rail or subway within walking distance"], [4, "Some transit", "Bus routes nearby"], [0, "Minimal transit", "Taxi or car for most trips"]] },
  family: { icon: Profile2User, bands: [[8, "Family favourite", "Schools and parks close by"], [5, "Family friendly", "Schools within a short drive"], [0, "Few family amenities", "Schools and parks further out"]] },
  quiet: { icon: VolumeSlash, bands: [[8, "Very quiet", "Little traffic or nearby noise"], [5, "Moderate noise", "Some traffic at peak hours"], [0, "Lively", "Busy streets and evening activity"]] },
  essentials: { icon: Shop, bands: [[8, "Everything nearby", "Groceries and cafés within minutes"], [5, "Essentials close", "Daily needs a short drive away"], [0, "Plan ahead", "Most shops need a drive"]] },
};
const ORDER: Key[] = ["walk", "transit", "family", "quiet", "essentials"];

export function insightsFor(p: MarketListing) {
  const n = neighbourhoodFor(p);
  return ORDER.map((k) => {
    const v = n.scores[k];
    const [, title, note] = META[k].bands.find(([m]) => v >= m)!;
    return { key: k, icon: META[k].icon, score: v, title, note };
  });
}

/**
 * Neighborhood score card — same as the website's: white card with a hairline border, ink line icon,
 * score with a dashed underline and muted "/10", then the band title and note. No tints or bars.
 */
export function InsightCard({ icon: I, score, title, note, width }: { icon: Icon; score: number; title: string; note: string; width: number }) {
  return (
    <View
      accessible
      accessibilityLabel={`${title}, ${score.toFixed(1)} out of 10. ${note}`}
      style={{ width, borderRadius: radius.card, borderWidth: 1, borderColor: color.line, backgroundColor: color.white, padding: 14 }}
    >
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: space.sm }}>
        <I size={20} color={color.ink} />
        <View style={{ borderBottomWidth: 1, borderStyle: "dashed", borderColor: color.line, paddingBottom: 2 }}>
          <Text variant="label" tabular style={{ fontFamily: font.semibold }}>
            {score.toFixed(1)}
            <Text variant="caption" tone="secondary">
              {" "}/10
            </Text>
          </Text>
        </View>
      </View>
      <Text variant="body" style={{ marginTop: space.md, fontFamily: font.medium }}>
        {title}
      </Text>
      <Text variant="caption" tone="secondary" style={{ marginTop: 2 }}>
        {note}
      </Text>
    </View>
  );
}

export { InsightCard as NeighborhoodInsightCard };
