import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, FlatList, StyleSheet, View } from "react-native";
import { screenSize } from "../theme/screen";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ArrowRight, Location } from "iconsax-react-native";
import { Button } from "../components/Button";
import { Logo } from "../components/Logo";
import { Pressable } from "../components/Pressable";
import { Text } from "../components/Text";
import { unsplash } from "../data";
import { useApp } from "../store/app";
import { color, motion, radius } from "../theme/tokens";

const SLIDES = [
  {
    key: "home",
    title: "Find a place that feels like home.",
    body: "Discover exceptional properties that match your lifestyle and budget.",
    photo: unsplash("1600585154340-be6161a56a0c", 1200),
    alt: "Contemporary American home with warm interior lights",
  },
  {
    key: "area",
    title: "Explore beyond the address.",
    body: "Discover neighborhoods, local amenities and places that fit the way you live.",
    photo: unsplash("1786254554660-4bb2deb40831", 1200),
    alt: "Brooklyn brownstones on a tree-lined street",
  },
  {
    key: "chapter",
    title: "Your next chapter starts here.",
    body: "Connect with local real estate professionals and take the next step with confidence.",
    photo: unsplash("1600607687939-ce8a6c25118c", 1200),
    alt: "Bright living room with large windows",
  },
];

/** Slide 2 adds a light map-style composition: neighbourhood tags floating over the photo. */
function AreaTags({ visible }: { visible: boolean }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(a, { toValue: visible ? 1 : 0, duration: motion.slow, easing: motion.ease, useNativeDriver: true }).start();
  }, [visible, a]);
  const tags = [
    { t: "Walkable · 9.6", top: "26%", left: "8%" },
    { t: "Riverside Park · 4 min", top: "36%", left: "44%" },
    { t: "$8,900/mo", top: "47%", left: "14%", gold: true },
  ];
  return (
    <>
      {tags.map((g, i) => (
        <Animated.View
          key={g.t}
          style={[
            styles.tag,
            { top: g.top as `${number}%`, left: g.left as `${number}%`, backgroundColor: g.gold ? color.mustard : color.white },
            { opacity: a, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [12 + i * 6, 0] }) }] },
          ]}
        >
          <Location size={13} color={color.ink} variant={g.gold ? "Bold" : "Linear"} />
          <Text variant="label">
            {g.t}
          </Text>
        </Animated.View>
      ))}
    </>
  );
}

export default function Onboarding() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const finish = useApp((s) => s.finishOnboarding);
  const W = screenSize().width;
  const H = screenSize().height;
  const [i, setI] = useState(0);
  const list = useRef<FlatList>(null);
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduce);
  }, []);

  const onView = useRef(({ viewableItems }: { viewableItems: { index?: number | null }[] }) => {
    if (viewableItems[0]?.index != null) setI(viewableItems[0].index);
  }).current;

  const done = (to: "/" | "/sign-in" = "/") => {
    finish();
    router.replace(to);
  };
  const next = () => (i < SLIDES.length - 1 ? list.current?.scrollToIndex({ index: i + 1, animated: !reduce }) : done("/sign-in"));

  return (
    <View style={{ flex: 1, backgroundColor: color.ink }}>
      <FlatList
        ref={list}
        data={SLIDES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(s) => s.key}
        onViewableItemsChanged={onView}
        viewabilityConfig={{ itemVisiblePercentThreshold: 60 }}
        getItemLayout={(_, index) => ({ length: W, offset: W * index, index })}
        renderItem={({ item, index }) => (
          <View style={{ width: W, height: H }}>
            <Image source={item.photo} style={StyleSheet.absoluteFill} contentFit="cover" transition={600} accessibilityLabel={item.alt} />
            <LinearGradient colors={["rgba(25,27,35,0.45)", "rgba(25,27,35,0)", "rgba(25,27,35,0.55)", "rgba(25,27,35,0.95)"]} locations={[0, 0.25, 0.55, 0.85]} style={StyleSheet.absoluteFill} />
            {item.key === "area" ? <AreaTags visible={index === i} /> : null}
          </View>
        )}
      />

      {/* Top bar */}
      <View style={[styles.top, { paddingTop: insets.top + 12 }]} pointerEvents="box-none">
        <Logo light size={28} />
        <Pressable onPress={() => done("/")} accessibilityRole="button" accessibilityLabel="Skip" hitSlop={10} style={styles.skip}>
          <Text variant="label" tone="white">
            Skip
          </Text>
        </Pressable>
      </View>

      {/* Copy + controls */}
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 20 }]} pointerEvents="box-none">
        <Text variant="display" tone="white" key={`t${i}`}>
          {SLIDES[i].title.split(" ").slice(0, -2).join(" ")}{" "}
          <Text variant="display" tone="champagne">
            {SLIDES[i].title.split(" ").slice(-2).join(" ")}
          </Text>
        </Text>
        <Text variant="bodyLarge" style={{ color: "rgba(255,255,255,0.78)", marginTop: 12 }}>
          {SLIDES[i].body}
        </Text>

        <View style={{ flexDirection: "row", alignItems: "center", marginTop: 28 }}>
          <View style={{ flexDirection: "row", gap: 6, flex: 1 }} accessibilityRole="progressbar" accessibilityLabel={`Step ${i + 1} of ${SLIDES.length}`}>
            {SLIDES.map((s, k) => (
              <View key={s.key} style={{ height: 6, width: k === i ? 26 : 6, borderRadius: 3, backgroundColor: k === i ? color.mustard : "rgba(255,255,255,0.35)" }} />
            ))}
          </View>
          {i < SLIDES.length - 1 ? (
            <Button label="Continue" variant="onPhoto" onPress={next} iconRight={<ArrowRight size={18} color={color.white} />} />
          ) : null}
        </View>

        {i === SLIDES.length - 1 ? (
          <View style={{ gap: 10, marginTop: 22 }}>
            <Button label="Get Started" variant="accent" onPress={() => done("/sign-in")} />
            <Button label="Explore as a guest" variant="textOnPhoto" onPress={() => done("/")} style={{ height: 44 }} />
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { position: "absolute", left: 0, right: 0, top: 0, paddingHorizontal: 20, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  skip: { height: 40, paddingHorizontal: 16, borderRadius: radius.full, backgroundColor: "rgba(255,255,255,0.16)", borderWidth: 1, borderColor: "rgba(255,255,255,0.3)", justifyContent: "center" },
  bottom: { position: "absolute", left: 0, right: 0, bottom: 0, paddingHorizontal: 24 },
  tag: { position: "absolute", flexDirection: "row", alignItems: "center", gap: 6, height: 34, paddingHorizontal: 12, borderRadius: radius.full, shadowColor: "#000", shadowOpacity: 0.2, shadowRadius: 12, shadowOffset: { width: 0, height: 6 } },
});
