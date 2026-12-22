import { useState } from "react";
import { ScrollView, View } from "react-native";
import { useRouter } from "expo-router";
import { Button } from "../components/Button";
import { Field } from "../components/Field";
import { ScreenHeader } from "../components/ScreenHeader";
import { Text } from "../components/Text";
import { useApp } from "../store/app";
import { color, space } from "../theme/tokens";

export default function Personal() {
  const router = useRouter();
  const user = useApp((s) => s.user);
  const signIn = useApp((s) => s.signIn);
  const [f, setF] = useState({ name: user?.name ?? "", email: user?.email ?? "", phone: user?.phone ?? "" });
  const [saved, setSaved] = useState(false);
  const set = (k: keyof typeof f) => (v: string) => {
    setSaved(false);
    setF((x) => ({ ...x, [k]: v }));
  };
  const valid = f.name.trim().length > 1 && /\S+@\S+\.\S+/.test(f.email);

  return (
    <View style={{ flex: 1, backgroundColor: color.white }}>
      <ScreenHeader title="Personal information" fallback="/profile" />
      <ScrollView contentContainerStyle={{ padding: space.screen, gap: space.lg }}>
        <Text variant="body" tone="secondary">
          Agencies see these details when you send an inquiry.
        </Text>
        <Field label="Full name" value={f.name} onChangeText={set("name")} autoComplete="name" />
        <Field label="Email" value={f.email} onChangeText={set("email")} keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
        <Field label="Phone" value={f.phone} onChangeText={set("phone")} keyboardType="phone-pad" placeholder="(555) 555-0100" autoComplete="tel" />
        <Button
          label={saved ? "Saved" : "Save changes"}
          disabled={!valid}
          onPress={() => {
            if (!user) return;
            signIn({ ...user, name: f.name.trim(), email: f.email.trim(), phone: f.phone.trim() });
            setSaved(true);
          }}
        />
      </ScrollView>
    </View>
  );
}
