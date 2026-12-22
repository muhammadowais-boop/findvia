import { useMemo, useState } from "react";
import { FlatList, ScrollView, StyleSheet, View } from "react-native";
import { screenSize } from "../../theme/screen";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ArrowDown2, ArrowRight, Location, MagicStar, Notification, Setting4 } from "iconsax-react-native";
import { AgencyCard } from "../../components/AgencyCard";
import { BottomSheet } from "../../components/BottomSheet";
import { Button } from "../../components/Button";
import { IconButton } from "../../components/IconButton";
import { Logo } from "../../components/Logo";
import { PropertyCard } from "../../components/PropertyCard";
import { Pressable } from "../../components/Pressable";
import { SectionHeader } from "../../components/SectionHeader";
import { SearchInput } from "../../components/SearchInput";
import { LocationCard } from "../../components/LocationCard";
import { Segmented } from "../../components/Segmented";
import { TAB_CLEARANCE } from "../../components/TabBar";
import { Text } from "../../components/Text";
import { agencies, cities, listings, unsplash } from "../../data";
import { defaultFilters, matches, sortListings, type Deal } from "../../data/search";
import { FilterSheet } from "../../features/search/FilterSheet";
import { LifestyleFan } from "../../features/home/LifestyleFan";
import { useApp } from "../../store/app";
import { color, gradient, icon, radius, shadow, space } from "../../theme/tokens";

const HERO = unsplash("1512917774080-9991f1c4c750", 1200);
const PROMPTS = ["Find a home in Austin under $600,000.", "Show me apartments in New York.", "Find a coastal home with an ocean view."];

export default function Home() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const W = screenSize().width;
  const user = useApp((s) => s.user);
  const filters = useApp((s) => s.filters);
  const setFilters = useApp((s) => s.setFilters);
  const [mode, setMode] = useState<"classic" | "ai">("classic");
  const [text, setText] = useState("");
  const [cityOpen, setCityOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);

  const place = filters.q;
  const featured = useMemo(() => {
    const base = { ...defaultFilters(filters.deal), q: place };
    const inPlace = sortListings(listings.filter((p) => matches(p, base)), "recommended");
    return inPlace.length >= 2 ? inPlace : sortListings(listings.filter((p) => p.deal === (filters.deal === "Buy" ? "sale" : "rent")), "recommended");
  }, [filters.deal, place]);

  const go = () => {
    if (mode === "ai") {
      router.push({ pathname: "/ai", params: text.trim() ? { q: text.trim() } : {} });
      return;
    }
    if (text.trim()) setFilters({ q: text.trim() });
    router.push("/explore");
  };

  const cardW = Math.min(W * 0.78, 320);

  return (
    <View style={{ flex: 1, backgroundColor: color.white }}>
      <ScrollView contentContainerStyle={{ paddingBottom: TAB_CLEARANCE }} showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <View style={{ height: 520 + insets.top }}>
          <Image source={HERO} style={StyleSheet.absoluteFill} contentFit="cover" transition={500} accessibilityLabel="Contemporary home with a pool at dusk" />
          <LinearGradient colors={["rgba(25,27,35,0.55)", "rgba(25,27,35,0.05)", "rgba(25,27,35,0.25)", "rgba(25,27,35,0.82)"]} locations={[0, 0.3, 0.6, 1]} style={StyleSheet.absoluteFill} />
          <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
            <Logo light size={28} />
            <View style={{ flexDirection: "row", gap: 8 }}>
              <IconButton label="Notifications" tone="plain" style={styles.glass} onPress={() => router.push("/profile")}>
                <Notification size={20} color={color.white} />
              </IconButton>
              {user ? (
                <Pressable onPress={() => router.push("/profile")} accessibilityRole="button" accessibilityLabel="Profile" style={styles.avatar}>
                  <Image source={user.photo ?? unsplash("1500648767791-00dcc994a43e", 120, 120)} style={{ width: 40, height: 40, borderRadius: radius.full }} />
                </Pressable>
              ) : null}
            </View>
          </View>
          <View style={styles.heroCopy}>
            <Pressable onPress={() => setCityOpen(true)} accessibilityRole="button" accessibilityLabel="Change location" style={styles.locPill}>
              <Location size={15} color={color.champagne} variant="Bold" />
              <Text variant="label" tone="white">
                {place || "Anywhere in the US"}
              </Text>
              <ArrowDown2 size={14} color={color.white} />
            </Pressable>
            <Text variant="display" tone="white" style={{ marginTop: 14 }}>
              Find your{"\n"}
              <Text variant="display" tone="champagne">
                next home.
              </Text>
            </Text>
            <Text variant="body" style={{ color: "rgba(255,255,255,0.82)", marginTop: 8 }}>
              Discover your next chapter.
            </Text>
          </View>
        </View>

        {/* Search widget */}
        <View style={styles.search}>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Segmented<Deal>
              style={{ flex: 1 }}
              value={filters.deal}
              options={[
                { key: "Buy", label: "Buy" },
                { key: "Rent", label: "Rent" },
              ]}
              onChange={(deal) => setFilters({ ...defaultFilters(deal), q: filters.q })}
            />
            <Segmented<"classic" | "ai">
              style={{ flex: 1.15 }}
              value={mode}
              options={[
                { key: "classic", label: "Classic" },
                { key: "ai", label: "AI Search", icon: (a) => <MagicStar size={14} color={a ? color.mustard : color.textSecondary} variant={a ? "Bold" : "Linear"} /> },
              ]}
              onChange={setMode}
            />
          </View>
          <View style={{ flexDirection: "row", gap: space.sm, marginTop: space.md }}>
            <SearchInput
              tone="filled"
              style={{ flex: 1 }}
              value={text}
              onChangeText={setText}
              onSubmit={go}
              placeholder={mode === "ai" ? "Describe your ideal home…" : "City, neighborhood or ZIP"}
            />
            <IconButton label="Filters" tone="light" size={52} onPress={() => setFilterOpen(true)}>
              <Setting4 size={icon.action} color={color.ink} />
            </IconButton>
          </View>
          <Button label={mode === "ai" ? "Ask Findvia AI" : "Search homes"} style={{ marginTop: space.md }} onPress={go} />
        </View>

        {/* Featured */}
        <SectionHeader title="Homes worth discovering" sub={place ? `Hand-picked in and around ${place}` : "Hand-picked homes across the US"} action="Browse all" onAction={() => router.push("/explore")} style={{ marginTop: space.section }} />
        <FlatList
          horizontal
          data={featured}
          keyExtractor={(p) => p.id}
          showsHorizontalScrollIndicator={false}
          snapToInterval={cardW + 12}
          decelerationRate="fast"
          contentContainerStyle={{ paddingHorizontal: space.screen, gap: space.md, paddingTop: space.lg }}
          renderItem={({ item }) => <PropertyCard p={item} width={cardW} />}
        />

        {/* Lifestyle — fanned carousel (same as the website's "A home for every chapter") */}
        <View style={{ marginTop: space.section }}>
          <LifestyleFan />
        </View>

        {/* Findvia AI */}
        <View style={{ paddingHorizontal: space.screen, marginTop: space.section }}>
          <View style={styles.ai}>
            <LinearGradient colors={gradient.champagne} locations={[0, 0.55, 1]} start={{ x: 0, y: 0 }} end={{ x: 0.4, y: 1 }} style={StyleSheet.absoluteFill} />
            <View style={styles.aiBadge}>
              <MagicStar size={14} color={color.mustardDeep} variant="Bold" />
              <Text variant="label" tone="mustard">
                Findvia AI
              </Text>
            </View>
            <Text variant="section" style={{ marginTop: space.md }}>
              Describe it.{"\n"}We'll find it.
            </Text>
            <Text variant="body" tone="secondary" style={{ marginTop: space.xs }}>
              Tell Findvia AI the city, budget and lifestyle you want.
            </Text>
            <View style={{ gap: space.sm, marginTop: space.lg }}>
              {PROMPTS.map((q) => (
                <Pressable key={q} onPress={() => router.push({ pathname: "/ai", params: { q } })} accessibilityRole="button" style={styles.prompt}>
                  <Text variant="body" style={{ flex: 1 }}>
                    {q}
                  </Text>
                  <ArrowRight size={16} color={color.ink} />
                </Pressable>
              ))}
            </View>
            <Button label="Open AI Search" style={{ marginTop: space.lg }} onPress={() => router.push("/ai")} />
          </View>
        </View>

        {/* Locations */}
        <SectionHeader title="Explore locations" sub="Homes listed by Findvia agencies" style={{ marginTop: space.section }} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space.screen, gap: space.md, paddingTop: space.lg }}>
          {cities.map((c) => (
            <LocationCard
              key={c.id}
              name={c.name}
              homes={c.homes}
              photo={c.photo}
              onPress={() => {
                setFilters({ ...defaultFilters(filters.deal), q: c.name });
                router.push("/explore");
              }}
            />
          ))}
        </ScrollView>

        {/* Agencies */}
        <SectionHeader title="Featured agencies" sub="Licensed local agencies on Findvia" action="See all" onAction={() => router.push("/agencies")} style={{ marginTop: space.section }} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={W * 0.84 + space.md} decelerationRate="fast" contentContainerStyle={{ paddingHorizontal: space.screen, gap: space.md, paddingTop: space.lg, paddingBottom: space.sm }}>
          {agencies.map((a) => (
            <AgencyCard key={a.id} a={a} width={W * 0.84} />
          ))}
        </ScrollView>
      </ScrollView>

      <BottomSheet open={cityOpen} onClose={() => setCityOpen(false)} title="Choose a location">
        {[{ id: "all", name: "", homes: cities.reduce((a, c) => a + c.homes, 0) }, ...cities].map((c) => (
          <Pressable
            key={c.id}
            accessibilityRole="button"
            accessibilityState={{ selected: place === c.name }}
            onPress={() => {
              setFilters({ q: c.name });
              setCityOpen(false);
            }}
            style={styles.cityRow}
          >
            <Location size={20} color={place === c.name ? color.mustard : color.textSecondary} variant={place === c.name ? "Bold" : "Linear"} />
            <Text variant="body" style={{ flex: 1 }}>
              {c.name || "Anywhere in the US"}
            </Text>
            <Text variant="body" tone="secondary" tabular>
              {c.homes} homes
            </Text>
          </Pressable>
        ))}
      </BottomSheet>
      <FilterSheet
        open={filterOpen}
        onClose={() => {
          setFilterOpen(false);
        }}
      />
    </View>
  );
}


const styles = StyleSheet.create({
  header: { position: "absolute", left: 0, right: 0, top: 0, paddingHorizontal: 20, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  glass: { backgroundColor: "rgba(255,255,255,0.16)", borderWidth: 1, borderColor: "rgba(255,255,255,0.3)" },
  avatar: { width: 44, height: 44, borderRadius: radius.full, borderWidth: 2, borderColor: "rgba(255,255,255,0.7)", alignItems: "center", justifyContent: "center" },
  heroCopy: { position: "absolute", left: 20, right: 20, bottom: 96 },
  locPill: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", height: 44, paddingHorizontal: 14, borderRadius: radius.full, backgroundColor: "rgba(25,27,35,0.35)", borderWidth: 1, borderColor: "rgba(255,255,255,0.28)" },
  search: { marginTop: -72, marginHorizontal: 16, backgroundColor: color.white, borderRadius: radius.sheet, padding: 12, ...shadow.float },
  ai: { borderRadius: radius.sheet, padding: 20, overflow: "hidden", borderWidth: 1, borderColor: color.mustardLine },
  aiBadge: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", height: 28, paddingHorizontal: 10, borderRadius: radius.full, backgroundColor: "rgba(255,255,255,0.75)", borderWidth: 1, borderColor: color.mustardLine },
  prompt: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: 48, paddingHorizontal: 14, borderRadius: radius.card, backgroundColor: "rgba(255,255,255,0.8)", borderWidth: 1, borderColor: color.lineSoft },
  cityRow: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 54, borderBottomWidth: 1, borderBottomColor: color.lineSoft },
});
