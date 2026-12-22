import { useState } from "react";
import { ScrollView, StyleSheet, Switch, View } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ArrowRight2, Heart, LoginCurve, Logout, MessageQuestion, MessageText1, Notification, UserEdit } from "iconsax-react-native";
import { BottomSheet } from "../../components/BottomSheet";
import { Button } from "../../components/Button";
import { Logo } from "../../components/Logo";
import { Pressable } from "../../components/Pressable";
import { TAB_CLEARANCE } from "../../components/TabBar";
import { Text } from "../../components/Text";
import { unsplash } from "../../data";
import { useApp } from "../../store/app";
import { color, radius } from "../../theme/tokens";

function Row({ icon, label, value, onPress, danger }: { icon: React.ReactNode; label: string; value?: string; onPress?: () => void; danger?: boolean }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={styles.row} scaleTo={0.99}>
      <View style={styles.rowIcon}>{icon}</View>
      <Text variant="body" style={{ flex: 1, color: danger ? color.terracotta : color.ink }}>
        {label}
      </Text>
      {value ? (
        <Text variant="body" tone="secondary" tabular>
          {value}
        </Text>
      ) : null}
      {!danger ? <ArrowRight2 size={16} color={color.textMuted} /> : null}
    </Pressable>
  );
}

const FAQ = [
  ["How do I contact an agency?", "Open a home and tap Contact agency. Premium agencies receive your message directly; others list their contact details on their profile."],
  ["Are the listings up to date?", "Only published homes appear on Findvia. Agencies update price and availability in their Findvia dashboard."],
  ["Is Findvia AI giving advice?", "No. It searches Findvia listings for the details you describe. It doesn't provide financial or market advice."],
];

export default function Profile() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const user = useApp((s) => s.user);
  const signOut = useApp((s) => s.signOut);
  const favs = useApp((s) => s.favorites.length);
  const inquiries = useApp((s) => s.inquiries.length);
  const notifications = useApp((s) => s.notifications);
  const setNotification = useApp((s) => s.setNotification);
  const [help, setHelp] = useState(false);

  if (!user) {
    return (
      <View style={{ flex: 1, backgroundColor: color.white }}>
        <View style={{ height: 360 + insets.top }}>
          <Image source={unsplash("1600607687939-ce8a6c25118c", 1000)} style={StyleSheet.absoluteFill} contentFit="cover" />
          <LinearGradient colors={["rgba(25,27,35,0.35)", "rgba(25,27,35,0.15)", color.white]} locations={[0, 0.55, 1]} style={StyleSheet.absoluteFill} />
          <View style={{ position: "absolute", top: insets.top + 14, left: 20 }}>
            <Logo light size={28} />
          </View>
        </View>
        <View style={{ paddingHorizontal: 20, marginTop: -40 }}>
          <Text variant="screen">Your Findvia</Text>
          <Text variant="body" tone="secondary" style={{ marginTop: 6 }}>
            Sign in to save homes, follow up on inquiries and get alerts when new listings match your search.
          </Text>
          <Button label="Sign in" style={{ marginTop: 20 }} icon={<LoginCurve size={18} color={color.white} />} onPress={() => router.push("/sign-in")} />
          <Button label="Create account" variant="secondary" style={{ marginTop: 10 }} onPress={() => router.push("/sign-up")} />
          <View style={{ marginTop: 18 }}>
            <Row icon={<MessageQuestion size={20} color={color.ink} />} label="Help & support" onPress={() => setHelp(true)} />
          </View>
        </View>
        <HelpSheet open={help} onClose={() => setHelp(false)} />
      </View>
    );
  }

  const initials = user.name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <ScrollView style={{ flex: 1, backgroundColor: color.background }} contentContainerStyle={{ paddingBottom: TAB_CLEARANCE }} showsVerticalScrollIndicator={false}>
      <View style={[styles.head, { paddingTop: insets.top + 16 }]}>
        <Text variant="screen">Profile</Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 14, marginTop: 20 }}>
          {user.photo ? (
            <Image source={user.photo} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, { backgroundColor: color.ink, alignItems: "center", justifyContent: "center" }]}>
              <Text variant="section" style={{ color: color.champagne }}>
                {initials}
              </Text>
            </View>
          )}
          <View style={{ flex: 1 }}>
            <Text variant="section">{user.name}</Text>
            <Text variant="body" tone="secondary">
              {user.email}
            </Text>
          </View>
        </View>
      </View>

      <View style={{ paddingHorizontal: 20, gap: 22 }}>
        <View style={styles.group}>
          <Row icon={<UserEdit size={20} color={color.ink} />} label="Personal information" onPress={() => router.push("/personal")} />
          <Row icon={<MessageText1 size={20} color={color.ink} />} label="My inquiries" value={String(inquiries)} onPress={() => router.push("/inquiries")} />
          <Row icon={<Heart size={20} color={color.ink} />} label="Saved properties" value={String(favs)} onPress={() => router.push("/saved")} />
        </View>

        <View>
          <Text variant="label" tone="secondary" style={{ marginBottom: 8, marginLeft: 4 }}>
            NOTIFICATIONS
          </Text>
          <View style={styles.group}>
            {(
              [
                ["newListings", "New listings that match my searches"],
                ["priceDrops", "Price changes on saved homes"],
                ["inquiryUpdates", "Replies to my inquiries"],
              ] as const
            ).map(([k, label]) => (
              <View key={k} style={styles.row}>
                <View style={styles.rowIcon}>
                  <Notification size={20} color={color.ink} />
                </View>
                <Text variant="body" style={{ flex: 1 }}>
                  {label}
                </Text>
                <Switch
                  value={notifications[k]}
                  onValueChange={(v) => setNotification(k, v)}
                  trackColor={{ false: color.cool, true: color.ink }}
                  thumbColor={color.white}
                  accessibilityLabel={label}
                  {...({ activeThumbColor: color.white } as object)}
                />
              </View>
            ))}
          </View>
        </View>

        <View style={styles.group}>
          <Row icon={<MessageQuestion size={20} color={color.ink} />} label="Help & support" onPress={() => setHelp(true)} />
          <Row icon={<Logout size={20} color={color.terracotta} />} label="Sign out" danger onPress={signOut} />
        </View>
      </View>
      <HelpSheet open={help} onClose={() => setHelp(false)} />
    </ScrollView>
  );
}

function HelpSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <BottomSheet open={open} onClose={onClose} title="Help & support">
      <View style={{ gap: 16 }}>
        {FAQ.map(([q, a]) => (
          <View key={q} style={{ paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: color.lineSoft }}>
            <Text variant="cardTitle">
              {q}
            </Text>
            <Text variant="body" tone="secondary" style={{ marginTop: 6 }}>
              {a}
            </Text>
          </View>
        ))}
        <Text variant="body" tone="secondary">
          Still need help? Email support@findvia.com and we'll reply within one business day.
        </Text>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  head: { paddingHorizontal: 20, paddingBottom: 26, marginBottom: 4 },
  avatar: { width: 68, height: 68, borderRadius: 34 },
  group: { borderRadius: radius.card, borderWidth: 1, borderColor: color.lineSoft, paddingHorizontal: 14, backgroundColor: color.white },
  row: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 60, borderBottomWidth: 1, borderBottomColor: color.lineSoft },
  rowIcon: { width: 24, alignItems: "center", justifyContent: "center" },
});
