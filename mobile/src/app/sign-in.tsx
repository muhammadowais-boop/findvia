import { useState } from "react";
import { View } from "react-native";
import { useLocalSearchParams, useRouter, type Href } from "expo-router";
import { Eye, EyeSlash } from "iconsax-react-native";
import { Button } from "../components/Button";
import { Field } from "../components/Field";
import { Pressable } from "../components/Pressable";
import { Text } from "../components/Text";
import { AuthLayout } from "../features/auth/AuthLayout";
import { useApp } from "../store/app";
import { color } from "../theme/tokens";

const REASONS: Record<string, string> = {
  save: "Sign in to save homes and find them again on any device.",
  inquiry: "Sign in so the agency can reply to you about this home.",
};

export default function SignIn() {
  const { next, reason } = useLocalSearchParams<{ next?: string; reason?: string }>();
  const router = useRouter();
  const signIn = useApp((s) => s.signIn);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [tried, setTried] = useState(false);
  const emailErr = /\S+@\S+\.\S+/.test(email) ? "" : "Enter a valid email";
  const passErr = password.length >= 6 ? "" : "At least 6 characters";

  const submit = () => {
    setTried(true);
    if (emailErr || passErr) return;
    const local = email.split("@")[0].replace(/[._-]+/g, " ");
    const name = local.replace(/\b\w/g, (c) => c.toUpperCase());
    signIn({ name: name || "Findvia member", email, phone: "" });
    router.replace((next as Href) || "/");
  };

  return (
    <AuthLayout title="Welcome back" sub="Sign in to save homes and contact agencies." banner={reason ? REASONS[reason] : undefined}>
      <Field label="Email" value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" error={tried ? emailErr : ""} />
      <Field
        label="Password"
        value={password}
        onChangeText={setPassword}
        placeholder="Your password"
        secureTextEntry={!show}
        autoComplete="password"
        error={tried ? passErr : ""}
        right={
          <Pressable onPress={() => setShow((s) => !s)} accessibilityRole="button" accessibilityLabel={show ? "Hide password" : "Show password"} hitSlop={10}>
            {show ? <EyeSlash size={20} color={color.textSecondary} /> : <Eye size={20} color={color.textSecondary} />}
          </Pressable>
        }
      />
      <Pressable onPress={() => router.push("/forgot-password")} accessibilityRole="link" style={{ alignSelf: "flex-end", minHeight: 32, justifyContent: "center" }}>
        <Text variant="label">
          Forgot password?
        </Text>
      </Pressable>
      <Button label="Sign in" onPress={submit} />
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <View style={{ flex: 1, height: 1, backgroundColor: color.lineSoft }} />
        <Text variant="body" tone="secondary">
          or
        </Text>
        <View style={{ flex: 1, height: 1, backgroundColor: color.lineSoft }} />
      </View>
      <Button label="Continue as guest" variant="secondary" onPress={() => router.replace("/")} />
      <View style={{ flexDirection: "row", justifyContent: "center", gap: 4, marginTop: 4 }}>
        <Text variant="body" tone="secondary">
          New to Findvia?
        </Text>
        <Pressable onPress={() => router.replace({ pathname: "/sign-up", params: next ? { next } : {} })} accessibilityRole="link">
          <Text variant="label">
            Create account
          </Text>
        </Pressable>
      </View>
    </AuthLayout>
  );
}
