import { View } from "react-native";
import { Book, Building4, Buildings, Buildings2, Bus, Car, Clock, Drop, Element4, Eye, Flag, Grid1, Key, Lamp, Monitor, People, Profile2User, SmartHome, Sun1, TickCircle, Tree, Weight, type Icon } from "iconsax-react-native";
import { Text } from "../../components/Text";
import { color, radius } from "../../theme/tokens";

/** Same keyword → icon mapping as the website's AmenitiesSection. */
const ICONS: [RegExp, Icon][] = [
  [/pool|hot tub/i, Drop],
  [/parking|garage/i, Car],
  [/guest suite|staff/i, Profile2User],
  [/smart/i, SmartHome],
  [/balcony|terrace|deck|porch/i, Buildings],
  [/gym/i, Weight],
  [/concierge|doorman|valet/i, Key],
  [/garden|backyard|park/i, Tree],
  [/study|office/i, Book],
  [/elevator/i, Building4],
  [/built out/i, Element4],
  [/bart|metro|transit/i, Bus],
  [/24\/7/i, Clock],
  [/beach|dock/i, Sun1],
  [/kids/i, People],
  [/furnished|fireplace/i, Lamp],
  [/theater|cinema/i, Monitor],
  [/corner/i, Grid1],
  [/golf/i, Flag],
  [/duplex/i, Buildings2],
  [/view/i, Eye],
];
const iconFor = (a: string) => ICONS.find(([re]) => re.test(a))?.[1] ?? TickCircle;

/** One amenity: 40px ivory icon tile + label. */
export function AmenityItem({ label }: { label: string }) {
  const I = iconFor(label);
  return (
    <View style={{ width: "48%", flexDirection: "row", alignItems: "center", gap: 10, minHeight: 48 }}>
      <View style={{ width: 40, height: 40, borderRadius: radius.tile, backgroundColor: color.ivory, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: color.cream }}>
        <I size={20} color={color.ink} />
      </View>
      <Text variant="body" style={{ flex: 1 }} numberOfLines={2}>
        {label}
      </Text>
    </View>
  );
}

/** Compact icon-and-label grid; only the amenities the listing actually has. */
export function Amenities({ items }: { items: string[] }) {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
      {items.map((a) => (
        <AmenityItem key={a} label={a} />
      ))}
    </View>
  );
}
