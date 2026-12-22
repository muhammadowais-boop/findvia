import { Text, View } from "react-native";
import { color, font, radius } from "../theme/tokens";

/**
 * Native price marker. Same contract as the web marker CSS (`.fv-tag` in MapCanvas.web.tsx and the website's
 * `.findvia-price`): white pill + charcoal 12px semibold price; selected = mustard fill.
 */
export function MapMarker({ label, active }: { label: string; active?: boolean }) {
  return (
    <View style={{ backgroundColor: active ? color.mustard : color.white, borderRadius: radius.full, paddingHorizontal: 10, paddingVertical: 7, borderWidth: 1, borderColor: active ? color.mustard : color.line }}>
      <Text style={{ fontFamily: font.semibold, fontSize: 12, color: color.ink }}>{label}</Text>
    </View>
  );
}
