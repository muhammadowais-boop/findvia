import { useRef, useState, type ComponentRef } from "react";
import { TextInput, View } from "react-native";
import { useLocalSearchParams, useRouter, type Href } from "expo-router";
import { Button } from "../components/Button";
import { Pressable } from "../components/Pressable";
import { Text } from "../components/Text";
import { AuthLayout } from "../features/auth/AuthLayout";
import { useApp } from "../store/app";
import { color, font, radius } from "../theme/tokens";

export default function Verify() {
  const { next } = useLocalSearchParams<{ next?: string }>();
  const router = useRouter();
  const pending = useApp((s) => s.pendingVerify);
  const signIn = useApp((s) => s.signIn);
  const setPending = useApp((s) => s.setPendingVerify);
  const [code, setCode] = useState("");
  const [resent, setResent] = useState(false);
  const input = useRef<ComponentRef<typeof TextInput>>(null);

  const verify = () => {
    if (code.length !== 6 || !pending) return;
    signIn(pending);
    setPending(null);
    router.replace((next as Href) || "/");
  };

  return (
    <AuthLayout title="Check your email" sub={`We sent a 6-digit code to ${pending?.email ?? "your email"}. Enter it to verify your account.`} photo="1502005229762-cf1b2da7c5d6">
      <Pressable onPress={() => input.current?.focus()} accessibilityLabel="Verification code" style={{ flexDirection: "row", gap: 8, justifyContent: "space-between" }}>
        {Array.from({ length: 6 }, (_, i) => {
          const active = i === code.length;
          return (
            <View key={i} style={{ flex: 1, height: 58, borderRadius: radius.tile, borderWidth: active ? 1.5 : 1, borderColor: active ? color.ink : color.line, alignItems: "center", justifyContent: "center", backgroundColor: code[i] ? color.ivory : color.white }}>
              <Text variant="cardPrice">
                {code[i] ?? ""}
              </Text>
            </View>
          );
        })}
      </Pressable>
      <TextInput
        ref={input}
        value={code}
        onChangeText={(t) => setCode(t.replace(/\D/g, "").slice(0, 6))}
        keyboardType="number-pad"
        autoFocus
        maxLength={6}
        autoComplete="one-time-code"
        accessibilityLabel="Verification code"
        style={{ position: "absolute", opacity: 0, height: 1, width: 1, fontFamily: font.regular }}
      />
      <Text variant="body" tone="secondary">
        Prototype: any 6 digits will verify the account.
      </Text>
      <Button label="Verify email" disabled={code.length !== 6} onPress={verify} />
      <Pressable onPress={() => setResent(true)} accessibilityRole="button" style={{ alignSelf: "center", minHeight: 40, justifyContent: "center" }}>
        <Text variant="label" style={{ color: resent ? color.textSecondary : color.ink }}>
          {resent ? "New code sent" : "Resend code"}
        </Text>
      </Pressable>
    </AuthLayout>
  );
}
