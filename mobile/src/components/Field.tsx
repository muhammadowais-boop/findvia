import { useState, type ReactNode } from "react";
import { TextInput, View, type TextInputProps } from "react-native";
import { color, font, radius } from "../theme/tokens";
import { Text } from "./Text";

export function Field({ label, error, right, multiline, ...rest }: TextInputProps & { label: string; error?: string; right?: ReactNode }) {
  const [focus, setFocus] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <Text variant="label" tone="secondary">
        {label}
      </Text>
      <View
        style={{
          minHeight: multiline ? 120 : 52,
          borderRadius: radius.input,
          borderWidth: 1,
          borderColor: error ? color.terracotta : focus ? color.ink : color.line,
          backgroundColor: color.white,
          flexDirection: "row",
          alignItems: multiline ? "flex-start" : "center",
          paddingHorizontal: 16,
        }}
      >
        <TextInput
          {...rest}
          multiline={multiline}
          accessibilityLabel={label}
          placeholderTextColor={color.textMuted}
          onFocus={(e) => {
            setFocus(true);
            rest.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocus(false);
            rest.onBlur?.(e);
          }}
          style={[
            { flex: 1, fontFamily: font.regular, fontSize: 15, color: color.ink, paddingVertical: multiline ? 14 : 0, minHeight: multiline ? 120 : 50, textAlignVertical: multiline ? "top" : "center" },
            // @ts-expect-error web-only: remove the browser focus ring (the border shows focus)
            { outlineStyle: "none" },
          ]}
        />
        {right}
      </View>
      {error ? (
        <Text variant="body" style={{ color: color.terracotta }}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

export { Field as TextField };
