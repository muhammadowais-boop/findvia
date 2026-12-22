import { useEffect, useMemo, useRef, useState } from "react";
import { FlatList, ScrollView, StyleSheet, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ArrowDown2, CloseCircle, Gps, Layer, MagicStar, Map1, Maximize4, Minus, Add, RowVertical, SearchNormal1, Setting4, Sort } from "iconsax-react-native";
import { BottomSheet } from "../../components/BottomSheet";
import { Chip } from "../../components/Chip";
import { IconButton } from "../../components/IconButton";
import { PropertyCard, PropertyCompactCard } from "../../components/PropertyCard";
import { SearchInput } from "../../components/SearchInput";
import { EmptyState } from "../../components/EmptyState";
import { Price } from "../../components/Price";
import { Pressable } from "../../components/Pressable";
import { Segmented } from "../../components/Segmented";
import { TAB_CLEARANCE } from "../../components/TabBar";
import { Text } from "../../components/Text";
import { lifestyles, listingById, listingPlaces, shortPrice } from "../../data";
import { activeCount, AMENITIES, defaultFilters, fmtMoney, PRICE_RANGE, search, type Deal, type SortKey } from "../../data/search";
import { MapCanvas } from "../../features/map/MapCanvas";
import type { Bounds, MapCanvasHandle } from "../../features/map/types";
import { FilterSheet } from "../../features/search/FilterSheet";
import { useApp } from "../../store/app";
import { color, icon, shadow, radius } from "../../theme/tokens";

const SORTS: { key: SortKey; label: string }[] = [
  { key: "recommended", label: "Recommended" },
  { key: "newest", label: "Newest listings" },
  { key: "priceAsc", label: "Price: low to high" },
  { key: "priceDesc", label: "Price: high to low" },
];

export default function Explore() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const f = useApp((s) => s.filters);
  const setFilters = useApp((s) => s.setFilters);
  const [view, setView] = useState<"list" | "map">("list");
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [moved, setMoved] = useState<Bounds | null>(null);
  const [tilt, setTilt] = useState(false);
  const map = useRef<MapCanvasHandle>(null);
  const params = useLocalSearchParams<{ view?: string; focus?: string }>();

  // "View on map" from a property: open the map with that home selected
  useEffect(() => {
    if (params.view !== "map") return;
    const target = params.focus ? listingById(params.focus) : undefined;
    if (target) {
      setFilters({ ...defaultFilters(target.deal === "sale" ? "Buy" : "Rent") });
      setSelected(target.id);
    }
    setView("map");
    router.setParams({ view: undefined, focus: undefined });
  }, [params.view, params.focus]); // eslint-disable-line react-hooks/exhaustive-deps

  const results = useMemo(() => search(f, true, listingPlaces), [f]);
  const points = results.filter((p) => listingPlaces[p.id]).map((p) => ({ id: p.id, ...listingPlaces[p.id], label: shortPrice(p) }));
  const sel = results.find((p) => p.id === selected);

  // The map always opens with a home in the floating preview card (first result, or the focused one).
  const resultKey = results.map((p) => p.id).join(",");
  useEffect(() => {
    if (view === "map" && results.length && !results.some((p) => p.id === selected)) setSelected(results[0].id);
  }, [view, resultKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const nFilters = activeCount(f);

  // Active filter chips (each removable)
  const r = PRICE_RANGE[f.deal];
  const chips: { key: string; label: string; clear: () => void }[] = [
    ...(f.q ? [{ key: "q", label: f.q, clear: () => setFilters({ q: "" }) }] : []),
    ...(f.lifestyle ? [{ key: "life", label: lifestyles.find((l) => l.id === f.lifestyle)?.title ?? "", clear: () => setFilters({ lifestyle: undefined }) }] : []),
    ...(f.bounds ? [{ key: "area", label: "Map area", clear: () => setFilters({ bounds: undefined }) }] : []),
    ...f.types.map((t) => ({ key: t, label: t, clear: () => setFilters({ types: f.types.filter((x) => x !== t) }) })),
    ...(f.minPrice > r.min || f.maxPrice < r.max
      ? [{ key: "price", label: `${f.minPrice > r.min ? fmtMoney(f.minPrice) : "$0"} – ${f.maxPrice < r.max ? fmtMoney(f.maxPrice) : "Any"}`, clear: () => setFilters({ minPrice: r.min, maxPrice: r.max }) }]
      : []),
    ...(f.beds ? [{ key: "beds", label: `${f.beds}+ beds`, clear: () => setFilters({ beds: 0 }) }] : []),
    ...(f.baths ? [{ key: "baths", label: `${f.baths}+ baths`, clear: () => setFilters({ baths: 0 }) }] : []),
    ...(f.minArea ? [{ key: "area2", label: `${f.minArea.toLocaleString("en-US")}+ sqft`, clear: () => setFilters({ minArea: 0 }) }] : []),
    ...f.amenities.map((a) => ({ key: a, label: AMENITIES.find((x) => x.key === a)?.label ?? a, clear: () => setFilters({ amenities: f.amenities.filter((x) => x !== a) }) })),
  ];

  const searchBar = (floating?: boolean) => (
    <View style={[styles.searchRow, floating && { paddingHorizontal: 0 }]}>
      <SearchInput
        style={[{ flex: 1 }, floating && shadow.float]}
        value={f.q}
        onChangeText={(q) => setFilters({ q, bounds: undefined })}
        placeholder="City, neighborhood or ZIP"
        trailing={
          <Pressable onPress={() => router.push({ pathname: "/ai" })} accessibilityRole="button" accessibilityLabel="Findvia AI search" style={styles.aiBtn}>
            <MagicStar size={icon.meta} color={color.mustardDeep} />
          </Pressable>
        }
      />
      <IconButton label={`Filters${nFilters ? `, ${nFilters} active` : ""}`} tone="dark" size={52} onPress={() => setFilterOpen(true)} style={floating ? shadow.float : undefined}>
        <Setting4 size={icon.action} color={color.white} />
        {nFilters ? (
          <View style={styles.badge}>
            <Text variant="label" style={{ color: color.ink }}>
              {nFilters}
            </Text>
          </View>
        ) : null}
      </IconButton>
    </View>
  );

  const viewSwitch = (
    <Segmented<"list" | "map">
      value={view}
      height={38}
      style={{ width: 150 }}
      options={[
        { key: "list", label: "List", icon: (a) => <RowVertical size={15} color={a ? color.ink : color.textSecondary} /> },
        { key: "map", label: "Map", icon: (a) => <Map1 size={15} color={a ? color.ink : color.textSecondary} /> },
      ]}
      onChange={(v) => {
        setSelected(null);
        setView(v);
      }}
    />
  );

  /* ------------------------------------------------------------------ Map view */
  if (view === "map") {
    return (
      <View style={{ flex: 1 }}>
        <MapCanvas
          ref={map}
          points={points}
          selectedId={selected}
          onSelect={setSelected}
          onMoveEnd={(b, byUser) => {
            if (byUser) setMoved(b);
          }}
        />
        <View style={[styles.mapTop, { paddingTop: insets.top + 10 }]} pointerEvents="box-none">
          {searchBar(true)}
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 10 }} pointerEvents="box-none">
            <View style={[styles.countPill, shadow.card]}>
              <Text variant="label" tabular>
                {results.length} {results.length === 1 ? "home" : "homes"}
              </Text>
            </View>
            <View style={[shadow.card, { borderRadius: radius.full }]}>{viewSwitch}</View>
          </View>
          {moved ? (
            <Pressable
              onPress={() => {
                setFilters({ bounds: moved });
                setMoved(null);
                setSelected(null);
              }}
              accessibilityRole="button"
              style={styles.searchArea}
            >
              <SearchNormal1 size={15} color={color.white} />
              <Text variant="label" tone="white">
                Search this area
              </Text>
            </Pressable>
          ) : null}
        </View>

        <View style={[styles.mapControls, { top: insets.top + 190 }]}>
          <IconButton label="Zoom in" tone="photo" onPress={() => map.current?.zoomIn()}>
            <Add size={20} color={color.ink} />
          </IconButton>
          <IconButton label="Zoom out" tone="photo" onPress={() => map.current?.zoomOut()}>
            <Minus size={20} color={color.ink} />
          </IconButton>
          <IconButton
            label={tilt ? "Switch to 2D" : "Switch to 3D"}
            tone="photo"
            selected={tilt}
            onPress={() => {
              map.current?.set3D(!tilt);
              setTilt(!tilt);
            }}
          >
            <Text variant="label">
              {tilt ? "2D" : "3D"}
            </Text>
          </IconButton>
          <IconButton label="Current location" tone="photo" onPress={() => map.current?.locate()}>
            <Gps size={20} color={color.ink} />
          </IconButton>
          <IconButton label="Fit all results" tone="photo" onPress={() => map.current?.fit()}>
            <Maximize4 size={18} color={color.ink} />
          </IconButton>
        </View>

        {sel ? (
          <View style={[styles.preview, { bottom: TAB_CLEARANCE - 14 }]}>
            <PropertyCompactCard p={sel} style={shadow.float} onDismiss={() => setSelected(null)} />
          </View>
        ) : null}
        <FilterSheet open={filterOpen} onClose={() => setFilterOpen(false)} />
      </View>
    );
  }

  /* ------------------------------------------------------------------ List view */
  return (
    <View style={{ flex: 1, backgroundColor: color.white }}>
      <FlatList
        data={results}
        keyExtractor={(p) => p.id}
        contentContainerStyle={{ paddingBottom: TAB_CLEARANCE, paddingTop: insets.top + 8 }}
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[0]}
        ListHeaderComponent={
          <View style={{ backgroundColor: color.white, paddingBottom: 12 }}>
            <View style={{ paddingHorizontal: 20, flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <Text variant="screen">Explore</Text>
              <Segmented<Deal>
                value={f.deal}
                height={38}
                style={{ width: 140 }}
                options={[
                  { key: "Buy", label: "Buy" },
                  { key: "Rent", label: "Rent" },
                ]}
                onChange={(deal) => setFilters({ ...defaultFilters(deal), q: f.q, lifestyle: f.lifestyle })}
              />
            </View>
            {searchBar()}
            {chips.length ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8, paddingTop: 12 }}>
                {chips.map((c) => (
                  <Chip key={c.key} label={c.label} selected onPress={c.clear} trailing={<CloseCircle size={14} color={color.white} />} />
                ))}
              </ScrollView>
            ) : null}
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, marginTop: 14 }}>
              <View>
                <Text variant="cardTitle" tabular>
                  {results.length} {results.length === 1 ? "home" : "homes"}
                </Text>
                <Pressable onPress={() => setSortOpen(true)} accessibilityRole="button" accessibilityLabel="Sort" style={{ flexDirection: "row", alignItems: "center", gap: 4, minHeight: 28 }}>
                  <Sort size={14} color={color.textSecondary} />
                  <Text variant="body" tone="secondary">
                    {SORTS.find((s) => s.key === f.sort)?.label}
                  </Text>
                  <ArrowDown2 size={12} color={color.textSecondary} />
                </Pressable>
              </View>
              {viewSwitch}
            </View>
          </View>
        }
        ItemSeparatorComponent={() => <View style={{ height: 26 }} />}
        renderItem={({ item }) => <PropertyCard p={item} variant="list" style={{ marginHorizontal: 20 }} />}
        ListEmptyComponent={
          <EmptyState
            icon={<Layer size={28} color={color.mustardDeep} />}
            title="No homes match yet"
            body="Try removing a filter or searching a nearby area."
            action={{ label: "Clear all filters", onPress: () => setFilters({ ...defaultFilters(f.deal) }) }}
          />
        }
      />

      <FilterSheet open={filterOpen} onClose={() => setFilterOpen(false)} />
      <BottomSheet open={sortOpen} onClose={() => setSortOpen(false)} title="Sort by">
        {SORTS.map((s) => (
          <Pressable
            key={s.key}
            onPress={() => {
              setFilters({ sort: s.key });
              setSortOpen(false);
            }}
            accessibilityRole="button"
            accessibilityState={{ selected: f.sort === s.key }}
            style={{ minHeight: 54, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderBottomWidth: 1, borderBottomColor: color.lineSoft }}
          >
            <Text variant="body">{s.label}</Text>
            <View style={{ width: 20, height: 20, borderRadius: radius.full, borderWidth: f.sort === s.key ? 6 : 1.5, borderColor: f.sort === s.key ? color.ink : color.line }} />
          </Pressable>
        ))}
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  searchRow: { flexDirection: "row", gap: 8, paddingHorizontal: 20 },
  aiBtn: { width: 40, height: 40, borderRadius: radius.full, backgroundColor: color.ivory, alignItems: "center", justifyContent: "center" },
  badge: { position: "absolute", top: 4, right: 4, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: color.mustard, alignItems: "center", justifyContent: "center", paddingHorizontal: 4 },
  mapTop: { position: "absolute", left: 16, right: 16, top: 0 },
  countPill: { height: 38, paddingHorizontal: 14, borderRadius: radius.full, backgroundColor: color.white, justifyContent: "center" },
  searchArea: { alignSelf: "center", marginTop: 12, flexDirection: "row", alignItems: "center", gap: 6, height: 40, paddingHorizontal: 16, borderRadius: radius.full, backgroundColor: color.ink, ...shadow.float },
  mapControls: { position: "absolute", right: 16, gap: 8 },
  preview: { position: "absolute", left: 16, right: 16 },
});
