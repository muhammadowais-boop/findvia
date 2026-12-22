import { useRef } from "react";
import { Animated } from "react-native";
import { usePathname, useRouter } from "expo-router";
import { Heart } from "iconsax-react-native";
import { useApp } from "../store/app";
import { color } from "../theme/tokens";
import { IconButton } from "./IconButton";

/** Favourite toggle. Guests are sent to sign in first (saving needs an account). */
export function SaveButton({ id, size = 40, tone = "photo" }: { id: string; size?: number; tone?: "photo" | "light" }) {
  const saved = useApp((s) => s.favorites.includes(id));
  const user = useApp((s) => s.user);
  const toggle = useApp((s) => s.toggleFavorite);
  const router = useRouter();
  const path = usePathname();
  const pop = useRef(new Animated.Value(1)).current;

  const press = () => {
    if (!user) {
      router.push({ pathname: "/sign-in", params: { next: path, reason: "save" } });
      return;
    }
    toggle(id);
    if (!saved) {
      Animated.sequence([
        Animated.timing(pop, { toValue: 1.25, duration: 140, useNativeDriver: true }),
        Animated.spring(pop, { toValue: 1, friction: 4, useNativeDriver: true }),
      ]).start();
    }
  };

  return (
    <IconButton label={saved ? "Remove from saved" : "Save property"} selected={saved} onPress={press} tone={tone} size={size}>
      <Animated.View style={{ transform: [{ scale: pop }] }}>
        <Heart size={Math.round(size * 0.45)} color={saved ? color.mustard : color.ink} variant={saved ? "Bold" : "Linear"} />
      </Animated.View>
    </IconButton>
  );
}
