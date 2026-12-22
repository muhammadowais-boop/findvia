import { useRef } from "react";
import { Animated, Pressable as RNPressable, type PressableProps, type StyleProp, type ViewStyle } from "react-native";
import { motion } from "../theme/tokens";

const AnimatedPressable = Animated.createAnimatedComponent(RNPressable);

/** Press feedback used everywhere: opacity 0.88 + scale 0.98. The style (incl. absolute positioning) applies to the pressable itself. */
export function Pressable({
  style,
  children,
  scaleTo = 0.98,
  onPressIn,
  onPressOut,
  ...rest
}: Omit<PressableProps, "style" | "children"> & { style?: StyleProp<ViewStyle>; scaleTo?: number; children?: React.ReactNode }) {
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(1)).current;
  const to = (s: number, o: number) =>
    Animated.parallel([
      Animated.timing(scale, { toValue: s, duration: motion.press, easing: motion.ease, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: o, duration: motion.press, easing: motion.ease, useNativeDriver: true }),
    ]).start();
  return (
    <AnimatedPressable
      {...rest}
      onPressIn={(e) => {
        to(scaleTo, 0.88);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        to(1, 1);
        onPressOut?.(e);
      }}
      style={[style, { transform: [{ scale }], opacity: rest.disabled ? 0.4 : opacity }]}
    >
      {children}
    </AnimatedPressable>
  );
}
