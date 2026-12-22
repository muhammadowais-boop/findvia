import type { ReactNode } from "react";
import { TextInput, View, type StyleProp, type ViewStyle } from "react-native";
import { CloseCircle, SearchNormal1 } from "iconsax-react-native";
import { color, font, icon, radius, space } from "../theme/tokens";
import { Pressable } from "./Pressable";

/**
 * The one search field (Home, Explore, Agencies, Findvia AI). 52px pill like the website search widget.
 * `outline` = white with `line` border; `filled` = canvas fill (inside the white search card).
 * Leading icon defaults to search; `trailing` holds a button (filters, AI, send). Clear button appears when filled.
 */
export function SearchInput({
  value,
  onChangeText,
  placeholder,
  onSubmit,
  leading,
  trailing,
  tone = "outline",
  clearable = true,
  returnKeyType = "search",
  style,
}: {
  value: string;
  onChangeText: (v: string) => void;
  placeholder: string;
  onSubmit?: () => void;
  leading?: ReactNode;
  trailing?: ReactNode;
  tone?: "outline" | "filled";
  clearable?: boolean;
  returnKeyType?: "search" | "send";
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View
      style={[
        {
          height: 52,
          minWidth: 0,
          borderRadius: radius.full,
          flexDirection: "row",
          alignItems: "center",
          gap: space.sm,
          paddingLeft: space.lg,
          paddingRight: trailing ? 6 : space.lg,
          backgroundColor: tone === "filled" ? color.canvas : color.white,
          borderWidth: tone === "outline" ? 1 : 0,
          borderColor: color.line,
        },
        style,
      ]}
    >
      {leading ?? <SearchNormal1 size={icon.action} color={color.textSecondary} />}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        placeholder={placeholder}
        placeholderTextColor={color.textMuted}
        returnKeyType={returnKeyType}
        accessibilityLabel={placeholder}
        maxFontSizeMultiplier={1.3}
        style={[{ flex: 1, minWidth: 0, width: 0, height: 50, fontFamily: font.regular, fontSize: 15, color: color.ink }, { outlineStyle: "none" } as object]}
      />
      {clearable && value ? (
        <Pressable onPress={() => onChangeText("")} accessibilityRole="button" accessibilityLabel="Clear" hitSlop={10}>
          <CloseCircle size={18} color={color.textMuted} variant="Bold" />
        </Pressable>
      ) : null}
      {trailing}
    </View>
  );
}
