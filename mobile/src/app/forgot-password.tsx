import { useState } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { Sms } from "iconsax-react-native";
import { Button } from "../components/Button";
import { Field } from "../components/Field";
import { Text } from "../components/Text";
import { AuthLayout } from "../features/auth/AuthLayout";
import { color, radius } from "../theme/tokens";

export default function ForgotPassword() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [tried, setTried] = useState(false);
  const err = /\S+@\S+\.\S+/.test(email) ? "" : "Enter a valid email";

  if (sent)
    return (
      <AuthLayout title="Check your inbox" sub={`If an account exists for ${email}, you'll get a link to reset your password in the next few minutes.`} photo="1600566753086-00f18fb6b3ea">
        <View style={{ flexDirection: "row", gap: 12, alignItems: "center", backgroundColor: color.ivory, padding: 14, borderRadius: radius.card }}>
          <Sms size={22} color={color.mustardDeep} />
          <Text variant="body" style={{ flex: 1, color: color.ink }}>
            The link expires in 30 minutes. Check your spam folder if you can't find it.
          </Text>
        </View>
        <Button label="Back to sign in" onPress={() => router.replace("/sign-in")} />
      </AuthLayout>
    );

  return (
    <AuthLayout title="Reset your password" sub="Enter the email you use for Findvia and we'll send you a reset link." photo="1600566753086-00f18fb6b3ea">
      <Field label="Email" value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" error={tried ? err : ""} />
      <Button
        label="Send reset link"
        onPress={() => {
          setTried(true);
          if (!err) setSent(true);
        }}
      />
    </AuthLayout>
  );
}
