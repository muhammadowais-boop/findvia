import { useState } from "react";
import { View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Button } from "../components/Button";
import { Field } from "../components/Field";
import { Pressable } from "../components/Pressable";
import { Text } from "../components/Text";
import { AuthLayout } from "../features/auth/AuthLayout";
import { useApp } from "../store/app";

export default function SignUp() {
  const { next } = useLocalSearchParams<{ next?: string }>();
  const router = useRouter();
  const setPending = useApp((s) => s.setPendingVerify);
  const [f, setF] = useState({ name: "", email: "", phone: "", password: "" });
  const [tried, setTried] = useState(false);
  const err = {
    name: f.name.trim().length > 1 ? "" : "Enter your full name",
    email: /\S+@\S+\.\S+/.test(f.email) ? "" : "Enter a valid email",
    password: f.password.length >= 8 ? "" : "Use at least 8 characters",
  };
  const set = (k: keyof typeof f) => (v: string) => setF((x) => ({ ...x, [k]: v }));

  return (
    <AuthLayout title="Create your account" sub="Save homes, follow up on inquiries and get alerts for new listings." photo="1570129477492-45c003edd2be">
      <Field label="Full name" value={f.name} onChangeText={set("name")} placeholder="Jordan Lee" autoComplete="name" error={tried ? err.name : ""} />
      <Field label="Email" value={f.email} onChangeText={set("email")} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" error={tried ? err.email : ""} />
      <Field label="Phone (optional)" value={f.phone} onChangeText={set("phone")} placeholder="(555) 555-0100" keyboardType="phone-pad" autoComplete="tel" />
      <Field label="Password" value={f.password} onChangeText={set("password")} placeholder="At least 8 characters" secureTextEntry autoComplete="new-password" error={tried ? err.password : ""} />
      <Button
        label="Create account"
        onPress={() => {
          setTried(true);
          if (err.name || err.email || err.password) return;
          setPending({ name: f.name.trim(), email: f.email.trim(), phone: f.phone.trim() });
          router.push({ pathname: "/verify", params: next ? { next } : {} });
        }}
      />
      <Text variant="body" tone="secondary" align="center">
        By continuing you agree to Findvia's Terms and Privacy Policy.
      </Text>
      <View style={{ flexDirection: "row", justifyContent: "center", gap: 4 }}>
        <Text variant="body" tone="secondary">
          Already have an account?
        </Text>
        <Pressable onPress={() => router.replace({ pathname: "/sign-in", params: next ? { next } : {} })} accessibilityRole="link">
          <Text variant="label">
            Sign in
          </Text>
        </Pressable>
      </View>
    </AuthLayout>
  );
}
