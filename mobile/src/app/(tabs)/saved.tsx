import { useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Heart } from "iconsax-react-native";
import { PropertyCard } from "../../components/PropertyCard";
import { Segmented } from "../../components/Segmented";
import { TAB_CLEARANCE } from "../../components/TabBar";
import { Text } from "../../components/Text";
import { EmptyState } from "../../components/EmptyState";
import { listingById } from "../../data";
import { useApp } from "../../store/app";
import { color } from "../../theme/tokens";

export default function Saved() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const favs = useApp((s) => s.favorites);
  const user = useApp((s) => s.user);
  const [deal, setDeal] = useState<"all" | "sale" | "rent">("all");
  const homes = favs.map(listingById).filter((p): p is NonNullable<typeof p> => !!p);
  const shown = homes.filter((p) => deal === "all" || p.deal === deal);

  if (!homes.length) {
    return (
      <View style={{ flex: 1, backgroundColor: color.white, paddingTop: insets.top + 8 }}>
        <Text variant="screen" style={{ paddingHorizontal: 20 }}>
          Saved
        </Text>
        <View style={{ flex: 1, justifyContent: "center", paddingBottom: TAB_CLEARANCE }}>
          <EmptyState
            icon={<Heart size={28} color={color.mustardDeep} />}
            title="Keep your favorite homes close."
            body={user ? "Save properties you love and return to them whenever you're ready." : "Save properties you love and return to them whenever you're ready. You'll be asked to sign in when you save your first home."}
            action={{ label: "Explore properties", onPress: () => router.push("/explore") }}
          />
        </View>
      </View>
    );
  }

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: color.white }}
      data={shown}
      keyExtractor={(p) => p.id}
      contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: TAB_CLEARANCE, paddingHorizontal: 20 }}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={
        <View style={{ marginBottom: 16 }}>
          <Text variant="screen">Saved</Text>
          <Text variant="body" tone="secondary" style={{ marginTop: 4 }} tabular>
            {homes.length} {homes.length === 1 ? "home" : "homes"} saved
          </Text>
          <Segmented<"all" | "sale" | "rent">
            value={deal}
            height={40}
            style={{ marginTop: 16 }}
            options={[
              { key: "all", label: "All" },
              { key: "sale", label: "Buy" },
              { key: "rent", label: "Rent" },
            ]}
            onChange={setDeal}
          />
        </View>
      }
      ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
      ListEmptyComponent={
        <Text variant="body" tone="secondary" align="center" style={{ paddingVertical: 40 }}>
          No saved {deal === "sale" ? "homes for sale" : "rentals"} yet.
        </Text>
      }
      renderItem={({ item: p }) => <PropertyCard p={p} variant="list" />}
    />
  );
}

const styles = StyleSheet.create({
});
