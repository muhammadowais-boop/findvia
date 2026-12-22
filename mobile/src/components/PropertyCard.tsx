import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { Add, ArrowRight, Buildings2, Location, Star1 } from "iconsax-react-native";
import { isCommercial, listingPhoto, type MarketListing } from "../data";
import { color, radius, shadow, space } from "../theme/tokens";
import { Pressable } from "./Pressable";
import { Price } from "./Price";
import { SaveButton } from "./SaveButton";
import { Text } from "./Text";

/** Spec chips: beds and baths only where they apply (never for offices), then area. */
export const specChips = (p: MarketListing) =>
  [!isCommercial(p) && p.beds ? `${p.beds} beds` : "", !isCommercial(p) && p.baths ? `${p.baths} baths` : "", p.area].filter(Boolean);
export const specText = (p: MarketListing) => specChips(p).join(" · ");

function FeaturedChip() {
  return (
    <View style={styles.featured}>
      <Star1 size={12} color={color.mustard} variant="Bold" />
      <Text variant="label">
        Featured
      </Text>
    </View>
  );
}

/** Information panel shared by every full card: name + price, location, spec chips, agency + arrow. */
function Details({ p }: { p: MarketListing }) {
  return (
    <>
      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 10 }}>
        <Text variant="cardTitle" numberOfLines={1} style={{ flex: 1 }}>
          {p.name}
        </Text>
        <Price p={p} />
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginTop: 3 }}>
        <Location size={14} color={color.textSecondary} />
        <Text variant="body" tone="secondary" numberOfLines={1} style={{ flex: 1 }}>
          {p.location}
        </Text>
      </View>
      <Chips p={p} />
      <AgencyRow p={p} />
    </>
  );
}

function Chips({ p }: { p: MarketListing }) {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 10 }}>
      {specChips(p).map((c) => (
        <View key={c} style={styles.chip}>
          <Text variant="label" style={{ color: color.ink }}>
            {c}
          </Text>
        </View>
      ))}
    </View>
  );
}

function AgencyRow({ p }: { p: MarketListing }) {
  return (
    <View style={styles.footer}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6, flex: 1 }}>
        <Buildings2 size={15} color={color.textSecondary} />
        <Text variant="body" tone="secondary" numberOfLines={1} style={{ flex: 1 }}>
          {p.agency}
        </Text>
      </View>
      <View style={styles.arrow}>
        <ArrowRight size={16} color={color.white} />
      </View>
    </View>
  );
}

/**
 * The one property card used across the app (matches the website): the photo fills the card and a white panel
 * inset at its base carries the details. `feature` = fixed-width carousel card, `list` = full-width card,
 * `compact` = small row for previews (AI replies, map selection).
 */
export function PropertyCard({
  p,
  variant = "feature",
  width,
  style,
  onPress,
  onDismiss,
  footer,
}: {
  p: MarketListing;
  variant?: "feature" | "list" | "compact";
  width?: number;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  /** Compact only: shows a close button inside the card (map preview). */
  onDismiss?: () => void;
  /** Compact only: extra rows under the card body (e.g. inquiry status and message). */
  footer?: React.ReactNode;
}) {
  const router = useRouter();
  const open = onPress ?? (() => router.push(`/property/${p.id}`));

  if (variant === "compact") {
    return (
      <Pressable onPress={open} accessibilityRole="link" accessibilityLabel={`${p.name}, ${p.price}`} style={[styles.compactWrap, style]} scaleTo={0.98}>
        <View style={styles.compactRow}>
          <Image source={listingPhoto(p, 300)} style={styles.compactImg} contentFit="cover" transition={300} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <View style={{ flexDirection: "row", alignItems: "flex-start", gap: space.sm }}>
              <Text variant="cardTitle" numberOfLines={1} style={{ flex: 1 }}>
                {p.name}
              </Text>
              {onDismiss ? (
                <Pressable onPress={onDismiss} accessibilityRole="button" accessibilityLabel="Close preview" hitSlop={10} style={styles.dismiss}>
                  <Add size={18} color={color.textSecondary} style={{ transform: [{ rotate: "45deg" }] }} />
                </Pressable>
              ) : null}
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginTop: 3 }}>
              <Location size={14} color={color.textSecondary} />
              <Text variant="body" tone="secondary" numberOfLines={1} style={{ flex: 1 }}>
                {p.location}
              </Text>
            </View>
            <Price p={p} style={{ marginTop: space.sm }} />
          </View>
        </View>
        <Chips p={p} />
        {footer ? <View style={styles.footerCustom}>{footer}</View> : <AgencyRow p={p} />}
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={open}
      accessibilityRole="link"
      accessibilityLabel={`${p.name}, ${p.price}`}
      style={[styles.card, variant === "list" ? { height: 430 } : { width, height: 410 }, style]}
      scaleTo={0.98}
    >
      <Image source={listingPhoto(p, 900)} style={StyleSheet.absoluteFill} contentFit="cover" transition={300} />
      {p.featured ? (
        <View style={{ position: "absolute", left: 12, top: 12 }}>
          <FeaturedChip />
        </View>
      ) : null}
      <View style={{ position: "absolute", right: 12, top: 12 }}>
        <SaveButton id={p.id} />
      </View>
      <View style={styles.panel}>
        <Details p={p} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.photo, overflow: "hidden", backgroundColor: color.cool },
  panel: { position: "absolute", left: 8, right: 8, bottom: 8, backgroundColor: color.white, borderRadius: radius.card, padding: 14 },
  chip: { height: 26, paddingHorizontal: 10, borderRadius: radius.full, backgroundColor: color.canvas, borderWidth: 1, borderColor: color.line, justifyContent: "center" },
  footer: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: color.lineSoft },
  arrow: { width: 34, height: 34, borderRadius: 17, backgroundColor: color.ink, alignItems: "center", justifyContent: "center" },
  featured: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: color.white, borderRadius: radius.full, paddingHorizontal: 9, height: 26, ...shadow.card },
  compactWrap: { backgroundColor: color.white, borderRadius: radius.photo, padding: space.md, borderWidth: 1, borderColor: color.lineSoft },
  compactRow: { flexDirection: "row", gap: space.md, alignItems: "center" },
  compactImg: { width: 84, height: 84, borderRadius: radius.card, backgroundColor: color.cool },
  dismiss: { width: 28, height: 28, borderRadius: radius.full, backgroundColor: color.canvas, alignItems: "center", justifyContent: "center", marginTop: -2 },
  footerCustom: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: color.lineSoft },
});

/** Compact card — same anatomy as the full card (name, location, price, spec chips, agency + arrow) with an 84px thumbnail. Map preview and inquiry history. */
export function PropertyCompactCard(props: Omit<Parameters<typeof PropertyCard>[0], "variant">) {
  return <PropertyCard {...props} variant="compact" />;
}
