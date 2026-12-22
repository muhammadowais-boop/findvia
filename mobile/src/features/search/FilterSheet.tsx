import { useEffect, useState } from "react";
import { View } from "react-native";
import { BottomSheet } from "../../components/BottomSheet";
import { Button } from "../../components/Button";
import { Chip } from "../../components/Chip";
import { Field } from "../../components/Field";
import { RangeSlider } from "../../components/RangeSlider";
import { Segmented } from "../../components/Segmented";
import { Text } from "../../components/Text";
import { AMENITIES, PRICE_RANGE, defaultFilters, fmtMoney, search, TYPES, type Deal, type Filters } from "../../data/search";
import { useApp } from "../../store/app";
import { color } from "../../theme/tokens";

const COUNTS = [0, 1, 2, 3, 4, 5];
const AREAS = [0, 1000, 1500, 2500, 4000];

function Group({ title, children, hint }: { title: string; children: React.ReactNode; hint?: string }) {
  return (
    <View style={{ paddingVertical: 18, borderBottomWidth: 1, borderBottomColor: color.lineSoft, gap: 12 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" }}>
        <Text variant="cardTitle">
          {title}
        </Text>
        {hint ? (
          <Text variant="body" tone="secondary" tabular>
            {hint}
          </Text>
        ) : null}
      </View>
      {children}
    </View>
  );
}

/** Full filter set in a bottom sheet. Edits a draft; "Show N properties" applies it. */
export function FilterSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const filters = useApp((s) => s.filters);
  const setFilters = useApp((s) => s.setFilters);
  const [d, setD] = useState<Filters>(filters);
  useEffect(() => {
    if (open) setD(filters);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (patch: Partial<Filters>) => setD((x) => ({ ...x, ...patch }));
  const r = PRICE_RANGE[d.deal];
  const count = search(d, false).length;
  const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Filters"
      footer={
        <>
          <Button label="Reset" variant="secondary" style={{ flex: 0.42 }} onPress={() => setD({ ...defaultFilters(d.deal), q: d.q })} />
          <Button
            label={count ? `Show ${count} ${count === 1 ? "property" : "properties"}` : "No matches"}
            disabled={!count}
            style={{ flex: 1 }}
            onPress={() => {
              setFilters(d);
              onClose();
            }}
          />
        </>
      }
    >
      <Group title="Looking to">
        <Segmented<Deal>
          value={d.deal}
          options={[
            { key: "Buy", label: "Buy" },
            { key: "Rent", label: "Rent" },
          ]}
          onChange={(deal) => set({ deal, minPrice: PRICE_RANGE[deal].min, maxPrice: PRICE_RANGE[deal].max })}
          height={44}
        />
      </Group>
      <Group title="Location">
        <Field label="City, neighborhood or ZIP" value={d.q} onChangeText={(q) => set({ q })} placeholder="e.g. Austin or Brickell" />
      </Group>
      <Group title="Property type">
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {TYPES.map((t) => (
            <Chip key={t} label={t} selected={d.types.includes(t)} onPress={() => set({ types: toggle(d.types, t) })} />
          ))}
        </View>
      </Group>
      <Group
        title={d.deal === "Rent" ? "Monthly rent" : "Price"}
        hint={`${d.minPrice > r.min ? fmtMoney(d.minPrice) : "Any"} – ${d.maxPrice < r.max ? fmtMoney(d.maxPrice) : "Any"}`}
      >
        <RangeSlider label="Price range" min={r.min} max={r.max} step={r.step} low={d.minPrice} high={d.maxPrice} onChange={(minPrice, maxPrice) => set({ minPrice, maxPrice })} />
      </Group>
      <Group title="Bedrooms">
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {COUNTS.map((n) => (
            <Chip key={n} label={n ? `${n}+` : "Any"} selected={d.beds === n} onPress={() => set({ beds: n })} />
          ))}
        </View>
      </Group>
      <Group title="Bathrooms">
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {COUNTS.slice(0, 5).map((n) => (
            <Chip key={n} label={n ? `${n}+` : "Any"} selected={d.baths === n} onPress={() => set({ baths: n })} />
          ))}
        </View>
      </Group>
      <Group title="Property area">
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {AREAS.map((n) => (
            <Chip key={n} label={n ? `${n.toLocaleString("en-US")}+ sqft` : "Any"} selected={d.minArea === n} onPress={() => set({ minArea: n })} />
          ))}
        </View>
      </Group>
      <Group title="Features & amenities">
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {AMENITIES.map((a) => (
            <Chip key={a.key} label={a.label} selected={d.amenities.includes(a.key)} onPress={() => set({ amenities: toggle(d.amenities, a.key) })} />
          ))}
        </View>
      </Group>
    </BottomSheet>
  );
}
