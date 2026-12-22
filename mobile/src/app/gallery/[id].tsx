import { useRef, useState } from "react";
import { FlatList, Platform, ScrollView, StyleSheet, View } from "react-native";
import { screenSize } from "../../theme/screen";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CloseCircle } from "iconsax-react-native";
import { IconButton } from "../../components/IconButton";
import { Pressable } from "../../components/Pressable";
import { Text } from "../../components/Text";
import { listingById, listingPhoto } from "../../data";
import { FRAMES, frameTransform } from "../../features/property/gallery";
import { color, radius } from "../../theme/tokens";

/** Full-screen gallery: swipe, counter, thumbnails, close. Pinch-zoom on iOS; double-tap zoom everywhere. */
export default function Gallery() {
  const { id, i } = useLocalSearchParams<{ id: string; i?: string }>();
  const p = listingById(id);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const W = screenSize().width;
  const H = screenSize().height;
  const start = Number(i ?? 0);
  const [shot, setShot] = useState(start);
  const [zoomed, setZoomed] = useState(false);
  const list = useRef<FlatList>(null);
  const lastTap = useRef(0);
  if (!p) return null;
  const src = listingPhoto(p, 2000);
  const imgH = W * 1.25;

  const close = () => (router.canGoBack() ? router.back() : router.replace(`/property/${p.id}`));

  return (
    <View style={{ flex: 1, backgroundColor: "#0E0F13" }}>
      <StatusBar style="light" />
      <FlatList
        ref={list}
        data={FRAMES}
        horizontal
        pagingEnabled
        scrollEnabled={!zoomed}
        initialScrollIndex={start}
        getItemLayout={(_, index) => ({ length: W, offset: W * index, index })}
        showsHorizontalScrollIndicator={false}
        keyExtractor={(_, k) => String(k)}
        onMomentumScrollEnd={(e) => setShot(Math.round(e.nativeEvent.contentOffset.x / W))}
        onScroll={(e) => setShot(Math.round(e.nativeEvent.contentOffset.x / W))}
        scrollEventThrottle={64}
        renderItem={({ index }) => (
          <ScrollView
            style={{ width: W, height: H }}
            contentContainerStyle={{ minHeight: H, alignItems: "center", justifyContent: "center", paddingBottom: 60 }}
            maximumZoomScale={3}
            minimumZoomScale={1}
            centerContent
            showsHorizontalScrollIndicator={false}
            showsVerticalScrollIndicator={false}
          >
            <Pressable
              scaleTo={1}
              accessibilityRole="image"
              accessibilityLabel={`${p.name}, photo ${index + 1} of ${FRAMES.length}. Double-tap to zoom.`}
              onPress={() => {
                const now = Date.now();
                if (now - lastTap.current < 280) setZoomed((z) => !z);
                lastTap.current = now;
              }}
            >
              <View style={{ width: W, height: imgH, overflow: "hidden" }}>
                <Image
                  source={src}
                  style={[StyleSheet.absoluteFill, { transform: [...frameTransform(index, W, imgH), { scale: zoomed && index === shot ? 2 : 1 }] }]}
                  contentFit="cover"
                  transition={300}
                />
              </View>
            </Pressable>
          </ScrollView>
        )}
      />

      <View style={[styles.top, { paddingTop: insets.top + 10 }]}>
        <IconButton label="Close gallery" tone="plain" onPress={close} style={{ backgroundColor: "rgba(255,255,255,0.14)" }}>
          <CloseCircle size={24} color={color.white} />
        </IconButton>
        <Text variant="label" tone="white" tabular>
          {shot + 1} / {FRAMES.length}
        </Text>
        <View style={{ width: 44 }} />
      </View>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + 18 }]}>
        <Text variant="cardTitle" tone="white" align="center">
          {p.name}
        </Text>
        <Text variant="body" align="center" style={{ color: "rgba(255,255,255,0.6)", marginTop: 2 }}>
          {FRAMES[shot].label} · {Platform.OS === "ios" ? "Pinch or double-tap to zoom" : "Double-tap to zoom"}
        </Text>
        <View style={{ flexDirection: "row", gap: 8, justifyContent: "center", marginTop: 14 }}>
          {FRAMES.map((_, k) => (
            <Pressable
              key={k}
              onPress={() => {
                setZoomed(false);
                list.current?.scrollToIndex({ index: k, animated: true });
                setShot(k);
              }}
              accessibilityRole="button"
              accessibilityLabel={`Show photo ${k + 1}`}
              accessibilityState={{ selected: k === shot }}
              style={{ width: 62, height: 46, borderRadius: radius.tile, overflow: "hidden", borderWidth: 2, borderColor: k === shot ? color.mustard : "transparent", opacity: k === shot ? 1 : 0.55 }}
            >
              <Image source={listingPhoto(p, 240)} style={[StyleSheet.absoluteFill, { transform: frameTransform(k, 62, 46) }]} contentFit="cover" />
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { position: "absolute", left: 0, right: 0, top: 0, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  bottom: { position: "absolute", left: 0, right: 0, bottom: 0, paddingHorizontal: 20 },
});
