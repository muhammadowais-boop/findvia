import { useEffect, useState } from "react";
import { View } from "react-native";
import { Image } from "expo-image";
import { TickCircle } from "iconsax-react-native";
import { BottomSheet } from "../../components/BottomSheet";
import { Button } from "../../components/Button";
import { Field } from "../../components/Field";
import { AgencyLogo } from "../../components/AgencyLogo";
import { PremiumBadge } from "../../components/AgencyCard";
import { Price } from "../../components/Price";
import { Text } from "../../components/Text";
import { agencyByName, listingPhoto, type Agency, type MarketListing } from "../../data";
import { useApp } from "../../store/app";
import { color, radius } from "../../theme/tokens";

/** Contact-agency sheet. A selected property is attached when there is one; saved customer details are prefilled. */
export function InquirySheet({ p, agency: forAgency, open, onClose }: { p?: MarketListing; agency?: Agency; open: boolean; onClose: () => void }) {
  const user = useApp((s) => s.user);
  const send = useApp((s) => s.sendInquiry);
  const agency = forAgency ?? (p ? agencyByName(p.agency) : undefined);
  const agencyName = agency?.name ?? p?.agency ?? "";
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [sent, setSent] = useState(false);
  const [tried, setTried] = useState(false);

  useEffect(() => {
    if (!open) return;
    setSent(false);
    setTried(false);
    setForm({
      name: user?.name ?? "",
      email: user?.email ?? "",
      phone: user?.phone ?? "",
      message: p
        ? `Hi, I'm interested in ${p.name}${p.deal === "rent" ? " and would like to know about availability and lease terms." : " and would like to arrange a viewing."}`
        : `Hi, I'm looking for a home and would like to talk to someone at ${agencyName}.`,
    });
  }, [open, p?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const errors = {
    name: form.name.trim().length < 2 ? "Enter your full name" : "",
    email: /\S+@\S+\.\S+/.test(form.email) ? "" : "Enter a valid email",
    message: form.message.trim().length < 6 ? "Add a short message" : "",
  };
  const valid = !errors.name && !errors.email && !errors.message;
  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={sent ? undefined : "Contact agency"}
      footer={
        sent ? (
          <Button label="Continue exploring" style={{ flex: 1 }} onPress={onClose} />
        ) : (
          <Button
            label="Send inquiry"
            style={{ flex: 1 }}
            onPress={() => {
              setTried(true);
              if (!valid) return;
              send({ propertyId: p?.id ?? "", agency: agencyName, intent: p?.deal === "rent" ? "Rent" : "Buy", message: form.message, name: form.name, email: form.email, phone: form.phone });
              setSent(true);
            }}
          />
        )
      }
    >
      {sent ? (
        <View style={{ alignItems: "center", paddingTop: 28, paddingBottom: 12 }}>
          <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: color.mustardSoft, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: color.mustardLine }}>
            <TickCircle size={34} color={color.mustardDeep} variant="Bold" />
          </View>
          <Text variant="screen" style={{ marginTop: 20 }} align="center">
            Your inquiry has been sent.
          </Text>
          <Text variant="body" tone="secondary" align="center" style={{ marginTop: 8, maxWidth: 300 }}>
            {p ? "The agency can contact you directly about this property." : "The agency can contact you directly."}
          </Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginTop: 22, padding: 10, borderRadius: radius.card, backgroundColor: color.ivory, alignSelf: "stretch" }}>
            {p ? <Image source={listingPhoto(p, 200)} style={{ width: 52, height: 52, borderRadius: radius.tile }} /> : agency ? <AgencyLogo id={agency.id} size={52} /> : null}
            <View style={{ flex: 1 }}>
              <Text variant="cardTitle" numberOfLines={1}>
                {p ? p.name : agencyName}
              </Text>
              <Text variant="body" tone="secondary" numberOfLines={1}>
                Sent to {agencyName} · {form.email}
              </Text>
            </View>
          </View>
        </View>
      ) : (
        <View style={{ gap: 16 }}>
          {p ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12, padding: 10, borderRadius: radius.card, backgroundColor: color.ivory }}>
            <Image source={listingPhoto(p, 240)} style={{ width: 72, height: 64, borderRadius: radius.tile }} />
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text variant="cardTitle" numberOfLines={1}>
                {p.name}
              </Text>
              <Text variant="body" tone="secondary" numberOfLines={1}>
                {p.location}
              </Text>
              <Price p={p} />
            </View>
          </View>
          ) : null}
          {agency ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <AgencyLogo id={agency.id} size={40} />
              <View style={{ flex: 1 }}>
                <Text variant="cardTitle">
                  {agency.name}
                </Text>
                <Text variant="body" tone="secondary">
                  Usually replies within a day
                </Text>
              </View>
              {agency.premium ? <PremiumBadge /> : null}
            </View>
          ) : null}
          <Field label="Full name" value={form.name} onChangeText={set("name")} placeholder="Jordan Lee" autoComplete="name" error={tried ? errors.name : ""} />
          <Field label="Email" value={form.email} onChangeText={set("email")} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" error={tried ? errors.email : ""} />
          <Field label="Phone (optional)" value={form.phone} onChangeText={set("phone")} placeholder="(555) 555-0100" keyboardType="phone-pad" autoComplete="tel" />
          <Field label="Message" value={form.message} onChangeText={set("message")} multiline error={tried ? errors.message : ""} />
        </View>
      )}
    </BottomSheet>
  );
}
