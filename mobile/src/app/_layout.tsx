import { useEffect, useRef, useState } from "react";
import { Animated, Platform, StyleSheet, View } from "react-native";
import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useFonts, Geist_400Regular, Geist_500Medium, Geist_600SemiBold } from "@expo-google-fonts/geist";
import { Logo } from "../components/Logo";
import { DeviceFrame } from "../components/DeviceFrame";
import { deviceFramed } from "../theme/screen";
import { Text } from "../components/Text";
import { useApp } from "../store/app";
import { color, motion } from "../theme/tokens";

/** Brand splash: logo rises and fades in over charcoal, then hands over to onboarding or Home. */
function Splash({ onDone }: { onDone: () => void }) {
  const a = useRef(new Animated.Value(0)).current;
  const out = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.sequence([
      Animated.timing(a, { toValue: 1, duration: 700, easing: motion.ease, useNativeDriver: true }),
      Animated.delay(650),
      Animated.timing(out, { toValue: 0, duration: 380, easing: motion.ease, useNativeDriver: true }),
    ]).start(onDone);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.splash, { opacity: out }]} accessibilityLabel="Findvia">
      <Animated.View style={{ opacity: a, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }, { scale: a.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }) }] }}>
        <Logo light size={40} />
      </Animated.View>
      <Animated.View style={{ position: "absolute", bottom: 64, opacity: a }}>
        <Text variant="caption" style={{ color: "rgba(255,255,255,0.55)" }}>
          HOMES ACROSS THE US
        </Text>
      </Animated.View>
    </Animated.View>
  );
}

export default function RootLayout() {
  const [fonts] = useFonts({ Geist_400Regular, Geist_500Medium, Geist_600SemiBold });
  const [hydrated, setHydrated] = useState(useApp.persist.hasHydrated());
  const [splash, setSplash] = useState(true);
  const onboarded = useApp((s) => s.onboarded);
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => useApp.persist.onFinishHydration(() => setHydrated(true)), []);

  const finishSplash = () => {
    setSplash(false);
    if (!onboarded && segments[0] !== "onboarding") router.replace("/onboarding");
  };

  const ready = fonts && hydrated;
  const app = (
    <View style={{ flex: 1, backgroundColor: color.white }}>
      <StatusBar style="dark" />
      {ready ? (
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.white }, animation: "slide_from_right" }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="onboarding" options={{ animation: "fade" }} />
          <Stack.Screen name="gallery/[id]" options={{ presentation: "fullScreenModal", animation: "fade" }} />
          <Stack.Screen name="ai" options={{ animation: "slide_from_bottom" }} />
        </Stack>
      ) : null}
      {(splash || !ready) && <SplashGate ready={!!ready} onDone={finishSplash} />}
    </View>
  );

  return (
    <SafeAreaProvider>
      {deviceFramed ? (
        // Desktop web preview: the app inside an iPhone frame with device safe areas
        <DeviceFrame>{app}</DeviceFrame>
      ) : Platform.OS === "web" ? (
        // Narrow browsers: full-width phone column
        <View style={styles.webCanvas}>
          <View style={styles.webPhone}>{app}</View>
        </View>
      ) : (
        app
      )}
    </SafeAreaProvider>
  );
}

function SplashGate({ ready, onDone }: { ready: boolean; onDone: () => void }) {
  if (!ready) return <View style={[StyleSheet.absoluteFill, styles.splash]} />;
  return <Splash onDone={onDone} />;
}

const styles = StyleSheet.create({
  splash: { backgroundColor: color.ink, alignItems: "center", justifyContent: "center", zIndex: 100 },
  webCanvas: { flex: 1, backgroundColor: "#DCDCDF", alignItems: "center" },
  webPhone: { flex: 1, width: "100%", maxWidth: 430, overflow: "hidden", backgroundColor: color.white },
});
