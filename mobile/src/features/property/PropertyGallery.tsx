import { useRef, useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { screenSize } from "../../theme/screen";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { Pressable } from "../../components/Pressable";
import { Text } from "../../components/Text";
import { listingPhoto, type MarketListing } from "../../data";
import { color, radius, space } from "../../theme/tokens";
import { FRAMES, frameTransform } from "./gallery";

/**
 * Edge-to-edge swipeable gallery (details hero). Same controls as the website gallery: counter chip,
 * floating thumbnail strip, tap a frame to open the full-screen gallery. Every frame is the same property.
 */
export function PropertyGallery({ p, height }: { p: MarketListing; height: number }) {
  const router = useRouter();
  const W = screenSize().width;
  const [shot, setShot] = useState(0);
  const list = useRef<FlatList>(null);
  const photo = listingPhoto(p, 1400);

  return (
    <View style={{ height, backgroundColor: color.ink }}>
      <FlatList
        ref={list}
        data={FRAMES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(_, i) => String(i)}
        onMomentumScrollEnd={(e) => setShot(Math.round(e.nativeEvent.contentOffset.x / W))}
        onScroll={(e) => setShot(Math.round(e.nativeEvent.contentOffset.x / W))}
        scrollEventThrottle={64}
        getItemLayout={(_, index) => ({ length: W, offset: W * index, index })}
        renderItem={({ index }) => (
          <Pressable onPress={() => router.push({ pathname: "/gallery/[id]", params: { id: p.id, i: String(index) } })} scaleTo={1} accessibilityRole="imagebutton" accessibilityLabel={`Open photo ${index + 1} full screen`}>
            <View style={{ width: W, height, overflow: "hidden" }}>
              <Image source={photo} style={[StyleSheet.absoluteFill, { transform: frameTransform(index, W, height) }]} contentFit="cover" transition={300} />
            </View>
          </Pressable>
        )}
      />
      <LinearGradient pointerEvents="none" colors={["rgba(25,27,35,0.45)", "transparent", "transparent", "rgba(25,27,35,0.3)"]} locations={[0, 0.25, 0.7, 1]} style={StyleSheet.absoluteFill} />
      <View style={styles.counter}>
        <Text variant="caption" tone="white" tabular style={{ fontFamily: "Geist_500Medium" }}>
          {shot + 1} / {FRAMES.length}
        </Text>
      </View>
      <View style={styles.thumbs}>
        {FRAMES.map((_, i) => (
          <Pressable
            key={i}
            onPress={() => {
              list.current?.scrollToIndex({ index: i, animated: true });
              setShot(i);
            }}
            accessibilityRole="button"
            accessibilityLabel={`Show photo ${i + 1}`}
            accessibilityState={{ selected: i === shot }}
            style={[styles.thumb, { borderColor: i === shot ? color.ink : "transparent", opacity: i === shot ? 1 : 0.75 }]}
          >
            <Image source={listingPhoto(p, 240)} style={[StyleSheet.absoluteFill, { transform: frameTransform(i, 56, 40) }]} contentFit="cover" />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  counter: { position: "absolute", right: space.lg, bottom: 84, height: 26, paddingHorizontal: 10, borderRadius: radius.full, backgroundColor: "rgba(25,27,35,0.55)", justifyContent: "center" },
  thumbs: { position: "absolute", bottom: 36, alignSelf: "center", flexDirection: "row", gap: 6, padding: 6, borderRadius: radius.card, backgroundColor: "rgba(255,255,255,0.8)" },
  thumb: { width: 56, height: 40, borderRadius: radius.control, overflow: "hidden", borderWidth: 2 },
});
