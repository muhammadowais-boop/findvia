import { useRef, useState } from "react";
import { Animated, Platform, Share as RNShare, ScrollView, StyleSheet, View } from "react-native";
import { screenSize } from "../../theme/screen";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, usePathname, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ArrowDown2, ArrowLeft2, ArrowRight, ArrowUp2, Location, MessageText1, Share, Home2 } from "iconsax-react-native";
import { AgencyLogo } from "../../components/AgencyLogo";
import { Button } from "../../components/Button";
import { IconButton } from "../../components/IconButton";
import { InsightCard, insightsFor } from "../../components/InsightCard";
import { Price } from "../../components/Price";
import { PropertyCard } from "../../components/PropertyCard";
import { Pressable } from "../../components/Pressable";
import { SaveButton } from "../../components/SaveButton";
import { SectionHeader } from "../../components/SectionHeader";
import { Text } from "../../components/Text";
import { ScreenHeader } from "../../components/ScreenHeader";
import { EmptyState } from "../../components/EmptyState";
import { agencyByName, brokerFor, canContactAgency, hasNeighbourhoodCopy, isCommercial, listingById, listingPhoto, listingPlaces, neighbourhoodFor } from "../../data";
import { similarTo } from "../../data/search";
import { InquirySheet } from "../../features/inquiry/InquirySheet";
import { MapCanvas } from "../../features/map/MapCanvas";
import { Amenities } from "../../features/property/Amenities";
import { PropertyGallery } from "../../features/property/PropertyGallery";
import { PropertySpecifications } from "../../components/PropertySpecifications";
import { FeaturedBadge, PremiumBadge, StatusBadge } from "../../components/StatusBadge";
import { StickyActionBar } from "../../components/StickyActionBar";
import { useApp } from "../../store/app";
import { color, radius, shadow, space } from "../../theme/tokens";

const HERO_H = 470;

function Section({ title, children, right }: { title: string; children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <View style={{ paddingTop: 26, marginTop: 26, borderTopWidth: 1, borderTopColor: color.lineSoft }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
        <Text variant="section">
          {title}
        </Text>
        {right}
      </View>
      {children}
    </View>
  );
}

export default function PropertyDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = listingById(id);
  const router = useRouter();
  const path = usePathname();
  const insets = useSafeAreaInsets();
  const W = screenSize().width;
  const user = useApp((s) => s.user);
  const [more, setMore] = useState(false);
  const [contact, setContact] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const scrollY = useRef(new Animated.Value(0)).current;

  if (!p) {
    return (
      <View style={{ flex: 1, backgroundColor: color.white }}>
        <ScreenHeader title="" fallback="/explore" />
        <View style={{ flex: 1, justifyContent: "center", paddingBottom: 80 }}>
          <EmptyState icon={<Home2 size={28} color={color.mustardDeep} />} title="This home is no longer listed" body="It may have been sold or rented. Browse similar homes on Explore." action={{ label: "Back to Explore", onPress: () => router.replace("/explore") }} />
        </View>
      </View>
    );
  }

  const agency = agencyByName(p.agency);
  const broker = brokerFor(p);
  const eligible = canContactAgency(p.agency);
  const place = listingPlaces[p.id];
  const similar = similarTo(p, 4);
  const insights = insightsFor(p);
  const n = neighbourhoodFor(p);
  const office = isCommercial(p);
  const photo = listingPhoto(p, 1400);
  const long = p.description.length > 150;


  const flash = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(null), 2000);
  };
  const share = async () => {
    const url = Platform.OS === "web" ? window.location.href : `findvia://property/${p.id}`;
    try {
      if (Platform.OS === "web") {
        await navigator.clipboard.writeText(url);
        flash("Link copied");
      } else await RNShare.share({ message: `${p.name} — ${p.price}${p.priceSuffix ?? ""} on Findvia\n${url}` });
    } catch {
      flash("Couldn't share right now");
    }
  };
  const openContact = () => {
    if (!user) {
      router.push({ pathname: "/sign-in", params: { next: path, reason: "inquiry" } });
      return;
    }
    setContact(true);
  };

  const headerBg = scrollY.interpolate({ inputRange: [HERO_H - 160, HERO_H - 90], outputRange: [0, 1], extrapolate: "clamp" });

  return (
    <View style={{ flex: 1, backgroundColor: color.white }}>
      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 + insets.bottom }}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: false })}
        scrollEventThrottle={16}
      >
        {/* Immersive gallery */}
        <PropertyGallery p={p} height={HERO_H + insets.top} />

        {/* Content sheet */}
        <View style={styles.sheet}>
          <View style={{ flexDirection: "row", gap: space.sm }}>
            <StatusBadge label={p.deal === "sale" ? "For sale" : "For rent"} tone={p.deal === "sale" ? "dark" : "warm"} />
            {p.featured ? <FeaturedBadge /> : null}
          </View>
          <Text variant="screen" style={{ marginTop: 12 }}>
            {p.name}
          </Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 5, marginTop: 6 }}>
            <Location size={15} color={color.textSecondary} />
            <Text variant="body" tone="secondary" style={{ flex: 1 }}>
              {place?.address ?? p.location}
            </Text>
          </View>
          <View style={{ marginTop: 16 }}>
            <Text variant="label" tone="secondary">
              {p.deal === "sale" ? "Asking price" : "Monthly rent"}
            </Text>
            <Price p={p} variant="primary" style={{ marginTop: 2 }} />
          </View>

          {/* Specs */}
          <View style={{ marginTop: space.xl }}>
            <PropertySpecifications p={p} />
          </View>

          <Section title="About this property">
            <Text variant="bodyLarge" tone="body" numberOfLines={more || !long ? undefined : 3}>
              {p.description}
            </Text>
            {long ? (
              <Pressable onPress={() => setMore((m) => !m)} accessibilityRole="button" style={{ flexDirection: "row", alignItems: "center", gap: 4, marginTop: 6, minHeight: 36 }}>
                <Text variant="label">
                  {more ? "Show less" : "Show more"}
                </Text>
                {more ? <ArrowUp2 size={14} color={color.ink} /> : <ArrowDown2 size={14} color={color.ink} />}
              </Pressable>
            ) : null}
          </Section>

          <Section title="Features & amenities">
            <Amenities items={p.amenities} />
          </Section>

          <Section title="Neighborhood">
            {hasNeighbourhoodCopy(p) ? (
              <Text variant="body" tone="secondary" style={{ marginBottom: 14 }}>
                {n.about}
              </Text>
            ) : null}
          </Section>
        </View>

        {/* Two-column grid like the website (3 columns there); the fifth card sits on its own row */}
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, paddingHorizontal: 20, marginTop: -6 }}>
          {insights.map((x) => (
            <InsightCard key={x.key} icon={x.icon} score={x.score} title={x.title} note={x.note} width={(W - 50) / 2} />
          ))}
        </View>

        <View style={{ paddingHorizontal: 20 }}>
          <Section
            title="Location"
            right={
              <Pressable onPress={() => router.push({ pathname: "/explore", params: { view: "map", focus: p.id } })} accessibilityRole="link" style={{ flexDirection: "row", alignItems: "center", gap: 4, minHeight: 40 }}>
                <Text variant="label">
                  View on map
                </Text>
                <ArrowRight size={15} color={color.ink} />
              </Pressable>
            }
          >
            <View style={{ height: 190, borderRadius: radius.card, overflow: "hidden", borderWidth: 1, borderColor: color.lineSoft }}>
              {place ? <MapCanvas compact zoom={14} points={[{ id: p.id, lat: place.lat, lng: place.lng, label: p.name }]} selectedId={p.id} /> : null}
            </View>
          </Section>

          {agency ? (
            <Section title="Listed by">
              <View style={styles.agency}>
                <LinearGradient colors={agency.premium ? [color.ivory, color.white] : [color.background, color.white]} style={StyleSheet.absoluteFill} />
                <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                  <AgencyLogo id={agency.id} size={52} />
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
                      <Text variant="cardTitle">{agency.name}</Text>
                      {agency.premium ? <PremiumBadge /> : null}
                    </View>
                    <Text variant="body" tone="secondary">
                      {agency.base}
                    </Text>
                  </View>
                </View>
                {broker ? (
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: color.lineSoft }}>
                    <Image source={broker.photo} style={{ width: 44, height: 44, borderRadius: radius.full }} accessibilityLabel={broker.name} />
                    <View style={{ flex: 1 }}>
                      <Text variant="cardTitle">
                        {broker.name}
                      </Text>
                      <Text variant="body" tone="secondary">
                        Listing agent
                      </Text>
                    </View>
                  </View>
                ) : null}
                <Button label="View agency profile" variant="secondary" size="sm" style={{ marginTop: 16 }} onPress={() => router.push(`/agency/${agency.id}`)} />
              </View>
            </Section>
          ) : null}
        </View>

        {similar.length ? (
          <>
            <SectionHeader title="Similar homes" style={{ marginTop: 34 }} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 12, paddingTop: 14 }}>
              {similar.map((s) => (
                <PropertyCard key={s.id} p={s} width={W * 0.78} onPress={() => router.push(`/property/${s.id}`)} />
              ))}
            </ScrollView>
          </>
        ) : null}
      </Animated.ScrollView>

      {/* Floating top bar (fills white once the gallery scrolls away) */}
      <Animated.View pointerEvents="none" style={[styles.topFill, { height: insets.top + 64, opacity: headerBg }]} />
      <View style={[styles.top, { paddingTop: insets.top + 10 }]} pointerEvents="box-none">
        <IconButton label="Back" tone="photo" onPress={() => (router.canGoBack() ? router.back() : router.replace("/explore"))}>
          <ArrowLeft2 size={20} color={color.ink} />
        </IconButton>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <IconButton label="Share property" tone="photo" onPress={share}>
            <Share size={19} color={color.ink} />
          </IconButton>
          <SaveButton id={p.id} size={44} />
        </View>
      </View>

      {/* Sticky action */}
      <StickyActionBar>
        <View style={{ flex: 1 }}>
          <Price p={p} />
          <Text variant="caption" tone="secondary" numberOfLines={1}>
            {eligible ? "Usually replies within a day" : "Contact through the agency profile"}
          </Text>
        </View>
        {eligible ? (
          <Button label="Contact agency" icon={<MessageText1 size={18} color={color.white} />} onPress={openContact} />
        ) : (
          <Button label="View agency" variant="secondary" onPress={() => agency && router.push(`/agency/${agency.id}`)} />
        )}
      </StickyActionBar>

      <InquirySheet p={p} open={contact} onClose={() => setContact(false)} />
      {toast ? (
        <View style={[styles.toast, { bottom: insets.bottom + 100 }]}>
          <Text variant="label" tone="white">
            {toast}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  top: { position: "absolute", left: 0, right: 0, top: 0, paddingHorizontal: 16, flexDirection: "row", justifyContent: "space-between" },
  topFill: { position: "absolute", left: 0, right: 0, top: 0, backgroundColor: color.white, borderBottomWidth: 1, borderBottomColor: color.lineSoft },
  thumbs: { position: "absolute", bottom: 40, alignSelf: "center", flexDirection: "row", gap: 6, padding: 6, borderRadius: radius.card, backgroundColor: "rgba(255,255,255,0.78)" },
  thumb: { width: 58, height: 42, borderRadius: radius.tile, overflow: "hidden", borderWidth: 2 },
  counter: { position: "absolute", right: 16, height: 28, paddingHorizontal: 10, borderRadius: radius.full, backgroundColor: "rgba(25,27,35,0.55)", justifyContent: "center" },
  sheet: { marginTop: -24, backgroundColor: color.white, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet, paddingHorizontal: 20, paddingTop: 22 },
  chip: { height: 28, paddingHorizontal: 12, borderRadius: radius.full, justifyContent: "center" },
  specs: { flexDirection: "row", marginTop: 20, borderRadius: radius.card, borderWidth: 1, borderColor: color.lineSoft, paddingVertical: 14, backgroundColor: color.white },
  spec: { flex: 1, paddingHorizontal: 12, minWidth: 0 },
  agency: { borderRadius: radius.card, borderWidth: 1, borderColor: color.line, padding: 16, overflow: "hidden" },
  bar: { position: "absolute", left: 0, right: 0, bottom: 0, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 20, paddingTop: 12, backgroundColor: color.white, borderTopWidth: 1, borderTopColor: color.lineSoft, ...shadow.card },
  toast: { position: "absolute", alignSelf: "center", backgroundColor: color.ink, borderRadius: radius.full, paddingHorizontal: 16, paddingVertical: 10 },
});
