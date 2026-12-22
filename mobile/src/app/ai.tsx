import { useEffect, useRef, useState, type ComponentRef } from "react";
import { Animated, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ArrowRight, Send2 } from "iconsax-react-native";
import { IconButton } from "../components/IconButton";
import { ScreenHeader } from "../components/ScreenHeader";
import { SearchInput } from "../components/SearchInput";
import { StatusBadge } from "../components/StatusBadge";
import { Chip } from "../components/Chip";
import { Logo } from "../components/Logo";
import { PropertyCard } from "../components/PropertyCard";
import { Pressable } from "../components/Pressable";
import { Text } from "../components/Text";
import { listings, neighbourhoodFor, type MarketListing } from "../data";
import { answer, parse } from "../data/ai";
import { fmtMoney } from "../data/search";
import { color, icon, radius, space } from "../theme/tokens";

type Msg = { id: string; from: "me" | "ai"; text: string; results?: MarketListing[]; followUps?: string[] };

const SUGGESTIONS = [
  "Find me a 3-bedroom home in Austin under $650,000 with a garden.",
  "Show me apartments in New York.",
  "Find a coastal home with an ocean view.",
  "A family home in San Francisco with a backyard",
];

/** Turns a follow-up chip into a full request using the last request as context. */
function withContext(context: string, follow: string) {
  const budget = follow.match(/Raise my budget to (\$[\d.,]+[KM]?)/i);
  if (budget) return context.replace(/(under|below|up to)\s*\$?[\d.,]+\s*(k|m|million)?/i, "").trim() + ` under ${budget[1]}`;
  if (/rentals instead/i.test(follow)) return context.replace(/\b(buy|for sale)\b/gi, "") + " to rent";
  if (/for sale instead/i.test(follow)) return context.replace(/\b(rent|rental|lease)\b/gi, "") + " to buy";
  const q = parse(context);
  if (q.place && !parse(follow).place) return `${follow} in ${q.place}`;
  return follow;
}

function neighbourhoodReply(place: string): Msg | null {
  const homes = listings.filter((p) => p.location.toLowerCase().includes(place.toLowerCase()));
  if (!homes.length) return null;
  const areas = [...new Set(homes.map((h) => h.location.split(",")[0]))];
  const about = neighbourhoodFor(homes[0]).about;
  return {
    id: `a${Date.now()}`,
    from: "ai",
    text: `Findvia homes in ${place} are in ${areas.join(", ")}. ${about} (Neighborhood notes are sample content for this prototype.)`,
    results: homes.slice(0, 2),
    followUps: [`Homes in ${place} under ${fmtMoney(2_000_000)}`, "Show rentals instead"],
  };
}

function Typing() {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.timing(a, { toValue: 1, duration: 900, useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [a]);
  return (
    <View style={[styles.aiBubble, { flexDirection: "row", gap: 5, paddingVertical: 16 }]} accessibilityLabel="Findvia AI is typing">
      {[0, 1, 2].map((i) => (
        <Animated.View key={i} style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: color.textMuted, opacity: a.interpolate({ inputRange: [0, 0.33 * i + 0.01, 0.33 * i + 0.34, 1], outputRange: [0.3, 0.3, 1, 0.3], extrapolate: "clamp" }) }} />
      ))}
    </View>
  );
}

export default function AiSearch() {
  const { q } = useLocalSearchParams<{ q?: string }>();
  const insets = useSafeAreaInsets();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const [context, setContext] = useState("");
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);

  const send = (raw: string, isFollowUp = false) => {
    const t = raw.trim();
    if (!t || typing) return;
    setText("");
    setMsgs((m) => [...m, { id: `u${Date.now()}`, from: "me", text: t }]);
    setTyping(true);
    setTimeout(() => {
      let reply: Msg;
      const like = t.match(/what's (.+) like to live in/i);
      const nb = like ? neighbourhoodReply(like[1]) : null;
      if (nb) reply = nb;
      else {
        const full = isFollowUp && context ? withContext(context, t) : t;
        const r = answer(full);
        setContext(full);
        reply = { id: `a${Date.now()}`, from: "ai", text: r.text, results: r.results, followUps: r.followUps };
      }
      setMsgs((m) => [...m, reply]);
      setTyping(false);
    }, 900);
  };

  useEffect(() => {
    if (q) send(q);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 60);
  }, [msgs.length, typing]);

  const empty = msgs.length === 0;

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: color.white }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScreenHeader title="Findvia AI" fallback="/" right={<StatusBadge label="Prototype" tone="warm" />} />

      <ScrollView ref={scroll} contentContainerStyle={{ padding: space.screen, paddingBottom: space["2xl"], flexGrow: 1 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {empty ? (
          <View style={{ flex: 1, justifyContent: "center", paddingBottom: space["4xl"] }}>
            <Text variant="display">What does your ideal home look like?</Text>
            <Text variant="bodyLarge" tone="secondary" style={{ marginTop: space.sm }}>
              Tell us your preferred location, budget and lifestyle.
            </Text>
            <View style={{ gap: space.sm, marginTop: space["2xl"] }}>
              {SUGGESTIONS.map((s) => (
                <Pressable key={s} onPress={() => send(s)} accessibilityRole="button" style={styles.suggest}>
                  <Text variant="body" style={{ flex: 1 }}>
                    {s}
                  </Text>
                  <ArrowRight size={icon.meta} color={color.ink} />
                </Pressable>
              ))}
            </View>
            <Text variant="caption" tone="secondary" style={{ marginTop: space.lg }}>
              Findvia AI searches published Findvia listings with simple rules. It doesn't use live market data.
            </Text>
          </View>
        ) : (
          <View style={{ gap: space.lg }}>
            {msgs.map((m) =>
              m.from === "me" ? (
                <View key={m.id} style={styles.meBubble}>
                  <Text variant="body" tone="white">
                    {m.text}
                  </Text>
                </View>
              ) : (
                <View key={m.id} style={{ gap: space.md }}>
                  <View style={{ flexDirection: "row", gap: space.sm, alignItems: "flex-start" }}>
                    <View style={styles.avatar}>
                      <Logo size={16} wordmark={false} />
                    </View>
                    <View style={[styles.aiBubble, { flex: 1 }]}>
                      <Text variant="body">{m.text}</Text>
                    </View>
                  </View>
                  {m.results?.length ? (
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -space.screen }} contentContainerStyle={{ gap: space.md, paddingHorizontal: space.screen }}>
                      {m.results.map((p) => (
                        <PropertyCard key={p.id} p={p} width={272} style={{ height: 390 }} />
                      ))}
                    </ScrollView>
                  ) : null}
                  {m.followUps?.length ? (
                    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space.sm }}>
                      {m.followUps.map((f) => (
                        <Chip key={f} label={f} onPress={() => send(f, true)} />
                      ))}
                    </View>
                  ) : null}
                </View>
              ),
            )}
            {typing ? (
              <View style={{ flexDirection: "row", gap: space.sm }}>
                <View style={styles.avatar}>
                  <Logo size={16} wordmark={false} />
                </View>
                <Typing />
              </View>
            ) : null}
          </View>
        )}
      </ScrollView>

      <View style={[styles.inputBar, { paddingBottom: insets.bottom + space.md }]}>
        <SearchInput
          value={text}
          onChangeText={setText}
          onSubmit={() => send(text, msgs.length > 0)}
          placeholder="Describe your ideal home…"
          leading={<View />}
          clearable={false}
          returnKeyType="send"
          trailing={
            <IconButton label="Send" tone="dark" size={40} onPress={() => send(text, msgs.length > 0)}>
              <Send2 size={icon.meta} color={color.white} variant="Bold" />
            </IconButton>
          }
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  suggest: { flexDirection: "row", alignItems: "center", gap: space.md, minHeight: 52, paddingHorizontal: space.lg, paddingVertical: space.md, borderRadius: radius.card, backgroundColor: color.white, borderWidth: 1, borderColor: color.line },
  meBubble: { alignSelf: "flex-end", maxWidth: "84%", backgroundColor: color.ink, borderRadius: radius.card, borderBottomRightRadius: 4, paddingHorizontal: space.lg, paddingVertical: space.md },
  aiBubble: { backgroundColor: color.background, borderRadius: radius.card, borderTopLeftRadius: 4, paddingHorizontal: space.lg, paddingVertical: space.md },
  avatar: { width: 28, height: 28, borderRadius: radius.full, backgroundColor: color.white, borderWidth: 1, borderColor: color.line, alignItems: "center", justifyContent: "center", marginTop: 2 },
  inputBar: { paddingHorizontal: space.lg, paddingTop: space.md, backgroundColor: color.white, borderTopWidth: 1, borderTopColor: color.lineSoft },
});
