import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, usePathname, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ArrowLeft2, Call, Clock, Location, MessageText1, Sms } from "iconsax-react-native";
import { PremiumBadge } from "../../components/AgencyCard";
import { AgencyLogo } from "../../components/AgencyLogo";
import { Button } from "../../components/Button";
import { IconButton } from "../../components/IconButton";
import { PropertyCard } from "../../components/PropertyCard";
import { Segmented } from "../../components/Segmented";
import { Text } from "../../components/Text";
import { agencyAbout, agencyById, agencyContact, agencyCover, branchesFor, canContactAgency, listingsFor, statesCovered } from "../../data";
import { InquirySheet } from "../../features/inquiry/InquirySheet";
import { StickyActionBar } from "../../components/StickyActionBar";
import { useApp } from "../../store/app";
import { color, radius, shadow } from "../../theme/tokens";

type Tab = "overview" | "properties" | "branches";

function InfoRow({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <View style={{ flexDirection: "row", gap: 12, alignItems: "center", minHeight: 44 }}>
      <View style={{ width: 24, alignItems: "center" }}>{icon}</View>
      <Text variant="body" style={{ flex: 1 }}>
        {text}
      </Text>
    </View>
  );
}

export default function AgencyProfile() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const a = agencyById(id);
  const router = useRouter();
  const path = usePathname();
  const insets = useSafeAreaInsets();
  const user = useApp((s) => s.user);
  const [tab, setTab] = useState<Tab>("overview");
  const [deal, setDeal] = useState<"sale" | "rent">("sale");
  const [contact, setContact] = useState(false);
  if (!a) return null;

  const cover = agencyCover(a);
  const homes = listingsFor(a);
  const shown = homes.filter((p) => p.deal === deal);
  const eligible = canContactAgency(a.name);
  const contactInfo = agencyContact(a);
  const branches = branchesFor(a);
  const states = statesCovered(a);

  return (
    <View style={{ flex: 1, backgroundColor: color.white }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 110 + insets.bottom }} showsVerticalScrollIndicator={false}>
        {/* Cover */}
        <View style={{ height: 220 + insets.top }}>
          {cover ? (
            <>
              <Image source={cover} style={StyleSheet.absoluteFill} contentFit="cover" transition={400} accessibilityLabel={`${a.name} office`} />
              <LinearGradient colors={["rgba(25,27,35,0.45)", "rgba(25,27,35,0.05)"]} style={StyleSheet.absoluteFill} />
            </>
          ) : (
            <View style={[StyleSheet.absoluteFill, { backgroundColor: a.premium ? color.ivory : color.canvas }]} />
          )}
        </View>

        <View style={styles.body}>
          <View style={{ marginTop: -42 }}>
            <View style={[{ alignSelf: "flex-start", borderRadius: radius.full }, shadow.card]}>
              <AgencyLogo id={a.id} size={84} />
            </View>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 8, marginTop: 14 }}>
            <Text variant="screen">{a.name}</Text>
            {a.premium ? <PremiumBadge /> : null}
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 5, marginTop: 4 }}>
            <Location size={15} color={color.textSecondary} />
            <Text variant="body" tone="secondary">
              Headquarters · {a.base}
            </Text>
          </View>

          <View style={styles.stats}>
            {[
              { v: a.listings, l: "Active properties" },
              { v: a.offices, l: a.offices === 1 ? "Branch" : "Branches" },
              { v: states, l: states === 1 ? "State covered" : "States covered" },
            ].map((s, i) => (
              <View key={s.l} style={[{ flex: 1, paddingHorizontal: 12 }, i > 0 && { borderLeftWidth: 1, borderLeftColor: color.lineSoft }]}>
                <Text variant="cardPrice" tabular>
                  {s.v}
                </Text>
                <Text variant="caption" tone="secondary" style={{ marginTop: 4 }} numberOfLines={2}>
                  {s.l}
                </Text>
              </View>
            ))}
          </View>

          <Segmented<Tab>
            value={tab}
            style={{ marginTop: 22 }}
            height={44}
            options={[
              { key: "overview", label: "Overview" },
              { key: "properties", label: "Properties" },
              { key: "branches", label: "Branches" },
            ]}
            onChange={setTab}
          />

          {tab === "overview" ? (
            <View style={{ marginTop: 22, gap: 18 }}>
              <View>
                <Text variant="section">
                  About
                </Text>
                <Text variant="body" style={{ marginTop: 8, color: color.textBody }}>
                  {agencyAbout(a)}
                </Text>
              </View>
              <View>
                <Text variant="section">
                  Contact
                </Text>
                <View style={{ marginTop: 8, gap: 4 }}>
                  <InfoRow icon={<Location size={18} color={color.ink} />} text={branches.find((b) => b.hq)?.address ?? a.base} />
                  {eligible && contactInfo ? (
                    <>
                      <InfoRow icon={<Call size={18} color={color.ink} />} text={contactInfo.phone} />
                      <InfoRow icon={<Sms size={18} color={color.ink} />} text={contactInfo.email} />
                    </>
                  ) : null}
                  <InfoRow icon={<Clock size={18} color={color.ink} />} text={branches[0]?.hours ?? "Mon–Fri · 9 AM–6 PM"} />
                </View>
                {!eligible ? (
                  <Text variant="body" tone="secondary" style={{ marginTop: 8 }}>
                    This agency doesn't take direct messages on Findvia yet. Contact details are available from the agency.
                  </Text>
                ) : null}
              </View>
            </View>
          ) : null}

          {tab === "properties" ? (
            <View style={{ marginTop: 20 }}>
              <Segmented<"sale" | "rent">
                value={deal}
                height={38}
                style={{ width: 170 }}
                options={[
                  { key: "sale", label: "Buy" },
                  { key: "rent", label: "Rent" },
                ]}
                onChange={setDeal}
              />
              <Text variant="body" tone="secondary" style={{ marginTop: 12 }}>
                {shown.length} of {homes.length} published {homes.length === 1 ? "listing" : "listings"} on Findvia
              </Text>
              <View style={{ gap: 22, marginTop: 14 }}>
                {shown.map((p) => (
                  <PropertyCard key={p.id} p={p} variant="list" />
                ))}
                {!shown.length ? (
                  <Text variant="body" tone="secondary" align="center" style={{ paddingVertical: 30 }}>
                    No {deal === "sale" ? "homes for sale" : "rentals"} from this agency right now.
                  </Text>
                ) : null}
              </View>
            </View>
          ) : null}

          {tab === "branches" ? (
            <View style={{ marginTop: 20, gap: 12 }}>
              {branches.map((b) => (
                <View key={b.id} style={styles.branch}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                    <Text variant="cardTitle">{b.name}</Text>
                    {b.hq ? (
                      <View style={{ height: 22, paddingHorizontal: 8, borderRadius: radius.full, backgroundColor: color.ivory, justifyContent: "center" }}>
                        <Text variant="label">
                          HQ
                        </Text>
                      </View>
                    ) : null}
                  </View>
                  <Text variant="body" tone="secondary" style={{ marginTop: 4 }}>
                    {b.address}
                  </Text>
                  {eligible && (b.phone || b.email) ? (
                    <View style={{ marginTop: 10, gap: 6 }}>
                      {b.phone ? (
                        <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
                          <Call size={16} color={color.textSecondary} />
                          <Text variant="body" style={{ color: color.ink }}>
                            {b.phone}
                          </Text>
                        </View>
                      ) : null}
                      {b.email ? (
                        <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
                          <Sms size={16} color={color.textSecondary} />
                          <Text variant="body" style={{ color: color.ink }}>
                            {b.email}
                          </Text>
                        </View>
                      ) : null}
                    </View>
                  ) : null}
                </View>
              ))}
              {a.offices > branches.length ? (
                <Text variant="body" tone="secondary">
                  {a.name} has {a.offices} offices. Branch details beyond the headquarters are shared by the agency.
                </Text>
              ) : null}
            </View>
          ) : null}
        </View>
      </ScrollView>

      <View style={[styles.top, { paddingTop: insets.top + 10 }]} pointerEvents="box-none">
        <IconButton label="Back" tone="photo" onPress={() => (router.canGoBack() ? router.back() : router.replace("/agencies"))}>
          <ArrowLeft2 size={20} color={color.ink} />
        </IconButton>
      </View>

      <StickyActionBar>
        {eligible ? (
          <Button
            label="Contact agency"
            style={{ flex: 1 }}
            icon={<MessageText1 size={18} color={color.white} />}
            onPress={() => (user ? setContact(true) : router.push({ pathname: "/sign-in", params: { next: path, reason: "inquiry" } }))}
          />
        ) : (
          <View style={{ flex: 1 }}>
            <Button label="Contact agency" style={{ flex: 1 }} disabled />
            <Text variant="caption" tone="secondary" align="center" style={{ marginTop: 6 }}>
              Direct messages are available for Premium agencies.
            </Text>
          </View>
        )}
      </StickyActionBar>
      <InquirySheet agency={a} open={contact} onClose={() => setContact(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: 20, marginTop: -24, backgroundColor: color.white, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet },
  stats: { flexDirection: "row", marginTop: 20, paddingVertical: 12, borderRadius: radius.card, borderWidth: 1, borderColor: color.lineSoft, backgroundColor: color.white },
  branch: { borderRadius: radius.card, borderWidth: 1, borderColor: color.line, padding: 16 },
  top: { position: "absolute", left: 0, right: 0, top: 0, paddingHorizontal: 16, flexDirection: "row" },
});
