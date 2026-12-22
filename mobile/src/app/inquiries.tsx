import { FlatList, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MessageText1 } from "iconsax-react-native";
import { AgencyLogo } from "../components/AgencyLogo";
import { Pressable } from "../components/Pressable";
import { Text } from "../components/Text";
import { ScreenHeader } from "../components/ScreenHeader";
import { EmptyState } from "../components/EmptyState";
import { StatusBadge } from "../components/StatusBadge";
import { PropertyCompactCard } from "../components/PropertyCard";
import { agencyByName, listingById } from "../data";
import { useApp, type MyInquiry } from "../store/app";
import { color, radius, space } from "../theme/tokens";

/** Customer-visible statuses only — never the agency's internal pipeline stage or CRM notes. */
const STATUS: Record<MyInquiry["status"], "neutral" | "gold" | "sage"> = { Sent: "neutral", "Viewed by agency": "gold", "Agency replied": "sage" };

const fmt = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export default function MyInquiries() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const inquiries = useApp((s) => s.inquiries);

  return (
    <View style={{ flex: 1, backgroundColor: color.background }}>
      <ScreenHeader title="My inquiries" fallback="/profile" />
      <FlatList
        data={inquiries}
        keyExtractor={(i) => i.id}
        contentContainerStyle={{ padding: space.screen, paddingBottom: insets.bottom + space["3xl"], flexGrow: 1 }}
        ItemSeparatorComponent={() => <View style={{ height: space.md }} />}
        ListEmptyComponent={
          <EmptyState
            icon={<MessageText1 size={28} color={color.mustardDeep} />}
            title="No inquiries yet"
            body="When you contact an agency about a home, it'll show up here."
            action={{ label: "Explore properties", onPress: () => router.push("/explore") }}
          />
        }
        renderItem={({ item: i }) => {
          const p = i.propertyId ? listingById(i.propertyId) : undefined;
          const a = agencyByName(i.agency);
          const footer = (
            <>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space.sm }}>
                <Text variant="caption" tone="secondary" style={{ flex: 1 }}>
                  {i.agency} · Sent {fmt(i.sentAt)}
                </Text>
                <StatusBadge label={i.status} tone={STATUS[i.status]} />
              </View>
              <Text variant="body" tone="secondary" numberOfLines={2} style={{ marginTop: space.sm }}>
                “{i.message}”
              </Text>
            </>
          );
          if (p) return <PropertyCompactCard p={p} footer={footer} />;
          return (
            <Pressable onPress={() => a && router.push(`/agency/${a.id}`)} accessibilityRole="link" style={styles.card}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: space.md }}>
                {a ? <AgencyLogo id={a.id} size={48} /> : null}
                <View style={{ flex: 1 }}>
                  <Text variant="cardTitle">General inquiry</Text>
                  <Text variant="body" tone="secondary">
                    {i.agency}
                  </Text>
                </View>
              </View>
              <View style={{ marginTop: space.md, paddingTop: space.md, borderTopWidth: 1, borderTopColor: color.lineSoft }}>{footer}</View>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.card, borderWidth: 1, borderColor: color.lineSoft, padding: space.md, backgroundColor: color.white },
});
