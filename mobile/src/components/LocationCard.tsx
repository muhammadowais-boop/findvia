import { StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { color, radius } from "../theme/tokens";
import { Pressable } from "./Pressable";
import { Text } from "./Text";

/** City card (Explore locations): portrait photo, bottom charcoal fade, city + home count. */
export function LocationCard({ name, homes, photo, onPress }: { name: string; homes: number; photo: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${name}, ${homes} homes`} style={styles.card}>
      <Image source={photo} style={StyleSheet.absoluteFill} contentFit="cover" transition={300} />
      <LinearGradient colors={["transparent", "rgba(25,27,35,0.75)"]} locations={[0.4, 1]} style={StyleSheet.absoluteFill} />
      <View style={{ position: "absolute", left: 12, right: 12, bottom: 12 }}>
        <Text variant="button" tone="white">
          {name}
        </Text>
        <Text variant="caption" style={{ color: "rgba(255,255,255,0.82)" }}>
          {homes} homes
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { width: 140, height: 180, borderRadius: radius.card, overflow: "hidden", backgroundColor: color.cream },
});
