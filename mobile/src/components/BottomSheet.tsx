import { useEffect, useRef, useState, type ReactNode } from "react";
import { Animated, Modal, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { screenSize } from "../theme/screen";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CloseCircle } from "iconsax-react-native";
import { color, motion, radius } from "../theme/tokens";
import { Text } from "./Text";
import { useDeviceOverlayHost } from "./DeviceFrame";
import { portal } from "./portal";

/** Native-feeling sheet: charcoal scrim, 28px top radius, grabber, scrollable body, sticky footer. */
export function BottomSheet({
  open,
  onClose,
  title,
  children,
  footer,
  maxHeight = 0.88,
  scroll = true,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  footer?: ReactNode;
  maxHeight?: number;
  scroll?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const [mounted, setMounted] = useState(open);
  const y = useRef(new Animated.Value(1)).current;
  const H = screenSize().height;
  const host = useDeviceOverlayHost();

  useEffect(() => {
    if (open) {
      setMounted(true);
      Animated.timing(y, { toValue: 0, duration: motion.sheet, easing: motion.ease, useNativeDriver: true }).start();
    } else if (mounted) {
      Animated.timing(y, { toValue: 1, duration: 220, easing: motion.ease, useNativeDriver: true }).start(() => setMounted(false));
    }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!mounted) return null;
  const Body = scroll ? ScrollView : View;

  const content = (
      <View style={styles.root}>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: color.scrim, opacity: y.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close" />
        </Animated.View>
        <Animated.View
          style={[
            styles.sheet,
            { maxHeight: H * maxHeight, transform: [{ translateY: y.interpolate({ inputRange: [0, 1], outputRange: [0, H] }) }] },
          ]}
        >
          <View style={styles.grabber} />
          {title ? (
            <View style={styles.head}>
              <Text variant="section">
                {title}
              </Text>
              <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close" hitSlop={10}>
                <CloseCircle size={26} color={color.textMuted} />
              </Pressable>
            </View>
          ) : null}
          <Body style={{ flexShrink: 1 }} contentContainerStyle={scroll ? { paddingHorizontal: 20, paddingBottom: footer ? 16 : insets.bottom + 20 } : undefined} keyboardShouldPersistTaps="handled">
            {scroll ? children : <View style={{ paddingHorizontal: 20, paddingBottom: footer ? 16 : insets.bottom + 20 }}>{children}</View>}
          </Body>
          {footer ? <View style={[styles.footer, { paddingBottom: insets.bottom + 14 }]}>{footer}</View> : null}
        </Animated.View>
      </View>
  );

  // Desktop web preview: render inside the iPhone frame's screen instead of over the whole page
  if (host) return portal(<View style={StyleSheet.absoluteFill}>{content}</View>, host);
  return (
    <Modal transparent visible onRequestClose={onClose} statusBarTranslucent animationType="none">
      {content}
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: "flex-end", alignItems: "center" },
  sheet: { width: "100%", maxWidth: 430, backgroundColor: color.white, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet, overflow: "hidden" },
  grabber: { alignSelf: "center", width: 36, height: 4, borderRadius: 2, backgroundColor: color.line, marginTop: 10, marginBottom: 6 },
  head: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingTop: 6, paddingBottom: 12 },
  footer: { flexDirection: "row", gap: 10, paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1, borderTopColor: color.lineSoft, backgroundColor: color.white },
});
