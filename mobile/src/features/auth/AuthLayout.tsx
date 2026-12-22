import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ArrowLeft2 } from "iconsax-react-native";
import { IconButton } from "../../components/IconButton";
import { Logo } from "../../components/Logo";
import { Text } from "../../components/Text";
import { unsplash } from "../../data";
import { color, radius } from "../../theme/tokens";

/** Shared auth frame: a short architectural photo band, then a clean white form. */
export function AuthLayout({ title, sub, children, photo = "1600596542815-ffad4c1539a9", banner }: { title: string; sub: string; children: ReactNode; photo?: string; banner?: string }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: color.white }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 28 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={{ height: 210 + insets.top }}>
          <Image source={unsplash(photo, 1000)} style={StyleSheet.absoluteFill} contentFit="cover" transition={400} />
          <LinearGradient colors={["rgba(25,27,35,0.5)", "rgba(25,27,35,0.1)", "rgba(255,255,255,0)", color.white]} locations={[0, 0.45, 0.75, 1]} style={StyleSheet.absoluteFill} />
          <View style={{ position: "absolute", top: insets.top + 10, left: 20, right: 20, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <IconButton label="Back" tone="photo" onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}>
              <ArrowLeft2 size={20} color={color.ink} />
            </IconButton>
            <Logo light size={26} />
            <View style={{ width: 44 }} />
          </View>
        </View>
        <View style={{ paddingHorizontal: 20, marginTop: -8 }}>
          {banner ? (
            <View style={{ backgroundColor: color.ivory, borderRadius: radius.tile, padding: 12, borderWidth: 1, borderColor: color.cream, marginBottom: 16 }}>
              <Text variant="body" style={{ color: color.ink }}>
                {banner}
              </Text>
            </View>
          ) : null}
          <Text variant="screen">{title}</Text>
          <Text variant="body" tone="secondary" style={{ marginTop: 6 }}>
            {sub}
          </Text>
          <View style={{ marginTop: 24, gap: 16 }}>{children}</View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
