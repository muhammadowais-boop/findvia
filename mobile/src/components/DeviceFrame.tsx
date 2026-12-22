import { useEffect, useState, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Path, Rect } from "react-native-svg";
import { useSegments } from "expo-router";
import { SafeAreaFrameContext, SafeAreaInsetsContext } from "react-native-safe-area-context";
import { DEVICE } from "../theme/screen";
import { Text } from "./Text";

/**
 * Web-preview only: an iPhone 15 Pro Max–style frame around the app (430 × 932pt screen) with the titanium rim,
 * black bezel, side buttons, Dynamic Island, a status bar (9:41, signal, Wi-Fi, battery) and the home indicator.
 * The app inside gets real device safe areas (59 top / 34 bottom), so screens lay out exactly as on the phone.
 * The whole device scales down to fit shorter browser windows.
 */
/** DOM node inside the framed screen where overlays (bottom sheets) portal to, so they stay inside the phone. */
let overlayHost: HTMLElement | null = null;
const hostListeners = new Set<(el: HTMLElement | null) => void>();
export function useDeviceOverlayHost() {
  const [el, setEl] = useState<HTMLElement | null>(overlayHost);
  useEffect(() => {
    hostListeners.add(setEl);
    setEl(overlayHost);
    return () => {
      hostListeners.delete(setEl);
    };
  }, []);
  return el;
}

const BEZEL = 12;
const RIM = 3;
const OUTER_W = DEVICE.width + (BEZEL + RIM) * 2;
const OUTER_H = DEVICE.height + (BEZEL + RIM) * 2;
const MARGIN = 32;

/** Screens whose top sits on photography or charcoal: white status bar there. */
const LIGHT_TOP = /^(\(tabs\)(\/index|\/profile)?|onboarding|auth|property\/\[id\]|agency\/\[id\]|gallery\/\[id\])$/;
/** Screens with a dark bottom edge: white home indicator there. */
const LIGHT_BOTTOM = /^(onboarding|auth|gallery\/\[id\])$/;

function useFitScale() {
  const calc = () => Math.min(1, (window.innerHeight - MARGIN * 2) / OUTER_H, (window.innerWidth - MARGIN * 2) / OUTER_W);
  const [scale, setScale] = useState(calc);
  useEffect(() => {
    const on = () => setScale(calc());
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return scale;
}

function StatusIcons({ tint }: { tint: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
      {/* Cellular */}
      <Svg width={19} height={12} viewBox="0 0 19 12">
        <Rect x={0} y={8} width={3.2} height={4} rx={1} fill={tint} />
        <Rect x={5} y={5.5} width={3.2} height={6.5} rx={1} fill={tint} />
        <Rect x={10} y={3} width={3.2} height={9} rx={1} fill={tint} />
        <Rect x={15} y={0} width={3.2} height={12} rx={1} fill={tint} />
      </Svg>
      {/* Wi-Fi */}
      <Svg width={17} height={12} viewBox="0 0 17 12">
        <Path d="M8.5 2.3c2.4 0 4.6.9 6.3 2.5l1.2-1.2A10.6 10.6 0 0 0 8.5.6 10.6 10.6 0 0 0 1 3.6l1.2 1.2a9 9 0 0 1 6.3-2.5Z" fill={tint} />
        <Path d="M8.5 5.6c1.5 0 2.9.6 4 1.6l1.2-1.2a7.4 7.4 0 0 0-10.4 0l1.2 1.2a5.7 5.7 0 0 1 4-1.6Z" fill={tint} />
        <Path d="M8.5 8.9c.6 0 1.2.2 1.6.7L8.5 11.2 6.9 9.6c.4-.5 1-.7 1.6-.7Z" fill={tint} />
      </Svg>
      {/* Battery */}
      <Svg width={27} height={13} viewBox="0 0 27 13">
        <Rect x={0.5} y={0.5} width={23} height={12} rx={3.8} stroke={tint} strokeOpacity={0.4} fill="none" />
        <Rect x={2} y={2} width={20} height={9} rx={2.5} fill={tint} />
        <Path d="M25 4.5v4c.8-.3 1.4-1.1 1.4-2s-.6-1.7-1.4-2Z" fill={tint} fillOpacity={0.45} />
      </Svg>
    </View>
  );
}

export function DeviceFrame({ children }: { children: ReactNode }) {
  const scale = useFitScale();
  const route = useSegments().join("/");
  const top = LIGHT_TOP.test(route) ? "#FFFFFF" : "#000000";
  const bottom = LIGHT_BOTTOM.test(route) ? "#FFFFFF" : "#000000";

  return (
    <View style={styles.canvas}>
      <View style={{ width: OUTER_W * scale, height: OUTER_H * scale }}>
        <View style={[styles.device, { transform: [{ scale }] }]}>
          {/* Side buttons: action + volume (left), power (right) */}
          <View style={[styles.button, { left: -3, top: 182, height: 34 }]} />
          <View style={[styles.button, { left: -3, top: 244, height: 62 }]} />
          <View style={[styles.button, { left: -3, top: 320, height: 62 }]} />
          <View style={[styles.button, { right: -3, top: 268, height: 98 }]} />

          <View style={styles.bezel}>
            <View style={styles.screen}>
              <SafeAreaFrameContext.Provider value={{ x: 0, y: 0, width: DEVICE.width, height: DEVICE.height }}>
                <SafeAreaInsetsContext.Provider value={{ top: DEVICE.top, bottom: DEVICE.bottom, left: 0, right: 0 }}>
                  {children}
                </SafeAreaInsetsContext.Provider>
              </SafeAreaFrameContext.Provider>

              <View
                pointerEvents="box-none"
                style={[StyleSheet.absoluteFill, { zIndex: 900 }]}
                ref={(node) => {
                  overlayHost = (node as unknown as HTMLElement) ?? null;
                  hostListeners.forEach((fn) => fn(overlayHost));
                }}
              />

              {/* System chrome drawn over the app, like iOS */}
              <View pointerEvents="none" style={styles.statusBar}>
                <View style={{ width: 128, alignItems: "center" }}>
                  <Text variant="button" style={{ color: top, fontFamily: "Geist_600SemiBold", fontSize: 17, lineHeight: 22 }}>
                    9:41
                  </Text>
                </View>
                <View style={{ width: 128, alignItems: "center" }}>
                  <StatusIcons tint={top} />
                </View>
              </View>
              <View pointerEvents="none" style={styles.island} />
              <View pointerEvents="none" style={[styles.homeIndicator, { backgroundColor: bottom }]} />
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  canvas: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#E7E7EA" },
  device: {
    position: "absolute",
    left: 0,
    top: 0,
    width: OUTER_W,
    height: OUTER_H,
    transformOrigin: "top left",
    borderRadius: DEVICE.radius + BEZEL + RIM,
    padding: RIM,
    backgroundColor: "#8E8C89",
    boxShadow: "0 0 0 1px #6F6D6A, inset 0 0 0 1px rgba(255,255,255,0.55), 0 40px 80px -30px rgba(25,27,35,0.45), 0 18px 36px -18px rgba(25,27,35,0.3)",
  },
  bezel: { flex: 1, borderRadius: DEVICE.radius + BEZEL, padding: BEZEL, backgroundColor: "#060607" },
  screen: { width: DEVICE.width, height: DEVICE.height, borderRadius: DEVICE.radius, overflow: "hidden", backgroundColor: "#FFFFFF" },
  button: { position: "absolute", width: 4, borderRadius: 2, backgroundColor: "#7D7B78" },
  statusBar: { position: "absolute", top: 0, left: 0, right: 0, height: 54, paddingTop: 17, flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 14, zIndex: 1000 },
  island: { position: "absolute", top: 11, alignSelf: "center", width: 126, height: 37, borderRadius: 19, backgroundColor: "#000000", zIndex: 1001 },
  homeIndicator: { position: "absolute", bottom: 8, alignSelf: "center", width: 144, height: 5, borderRadius: 3, zIndex: 1000 },
});
