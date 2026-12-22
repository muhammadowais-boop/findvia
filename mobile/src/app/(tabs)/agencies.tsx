import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { screenSize } from "../../theme/screen";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Buildings, Crown1 } from "iconsax-react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { AgencyCard } from "../../components/AgencyCard";
import { Chip } from "../../components/Chip";
import { TAB_CLEARANCE } from "../../components/TabBar";
import { Text } from "../../components/Text";
import { SearchInput } from "../../components/SearchInput";
import { EmptyState } from "../../components/EmptyState";
import { agencies, STATE_NAMES, unsplash } from "../../data";
import { color, space } from "../../theme/tokens";

const STATES = Object.entries(STATE_NAMES).filter(([id]) => agencies.some((a) => a.byState[id as keyof typeof STATE_NAMES]));

export default function Agencies() {
  const insets = useSafeAreaInsets();
  const W = screenSize().width;
  const [q, setQ] = useState("");
  const [state, setState] = useState<string | null>(null);

  const results = useMemo(
    () =>
      agencies
        .filter((a) => !q.trim() || `${a.name} ${a.base}`.toLowerCase().includes(q.trim().toLowerCase()))
        .filter((a) => !state || !!a.byState[state as keyof typeof STATE_NAMES])
        .sort((a, b) => Number(!!b.premium) - Number(!!a.premium) || b.listings - a.listings),
    [q, state],
  );
  const featured = agencies.filter((a) => a.premium);
  const filtering = !!q.trim() || !!state;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: color.white }} contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: TAB_CLEARANCE }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
      <View style={{ paddingHorizontal: 20 }}>
        <Text variant="screen">Agencies</Text>
        <SearchInput style={{ marginTop: space.lg }} value={q} onChangeText={setQ} placeholder="Search agency or city" />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8, paddingTop: 12 }}>
        <Chip label="All states" selected={!state} onPress={() => setState(null)} />
        {STATES.map(([id, name]) => (
          <Chip key={id} label={name} selected={state === id} onPress={() => setState(state === id ? null : id)} />
        ))}
      </ScrollView>

      {!filtering ? (
        <View style={styles.featured}>
          {/* Same backdrop as the website's agency directory: office photo under a light ivory overlay */}
          <Image source={unsplash("1497366811353-6870744d04b2", 900)} style={StyleSheet.absoluteFill} contentFit="cover" accessible={false} />
          <LinearGradient colors={["rgba(248,245,237,0.94)", "rgba(248,245,237,0.82)", "rgba(248,245,237,0.94)"]} locations={[0, 0.5, 1]} style={StyleSheet.absoluteFill} />
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 20 }}>
            <Crown1 size={18} color={color.mustard} variant="Bold" />
            <Text variant="section">Premium agencies</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={W * 0.84 + 12} decelerationRate="fast" contentContainerStyle={{ paddingHorizontal: 20, gap: 12, paddingTop: 16 }}>
            {featured.map((a) => (
              <AgencyCard key={a.id} a={a} width={W * 0.84} style={{ borderColor: color.lineSoft }} />
            ))}
          </ScrollView>
        </View>
      ) : null}

      <View style={{ paddingHorizontal: 20, marginTop: filtering ? 20 : 28 }}>
        <Text variant="cardTitle" tabular>
          {filtering ? `${results.length} ${results.length === 1 ? "agency" : "agencies"}` : "All agencies"}
        </Text>
        <View style={{ gap: 12, marginTop: 12 }}>
          {results.map((a) => (
            <AgencyCard key={a.id} a={a} />
          ))}
          {!results.length ? <EmptyState icon={<Buildings size={28} color={color.mustardDeep} />} title="No agencies match" body="Try another city or state." /> : null}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  featured: { marginTop: 22, backgroundColor: color.ivory, paddingVertical: 28, overflow: "hidden" },
});
