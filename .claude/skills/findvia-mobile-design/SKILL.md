---
name: findvia-mobile-design
description: Findvia customer mobile app design system (Expo / React Native app in mobile/) — colour/type/spacing/radius/motion tokens, the shared component library (AppText, AppButton, SearchInput, ScreenHeader, StatusBadge, PropertyCard, PropertyCompactCard, EmptyState, StickyActionBar…), per-screen composition, gradients, accessibility and photography. Use before creating or changing any mobile screen.
---

# Findvia mobile design system

The mobile app (`mobile/`, Expo Router + TypeScript + Zustand) is the customer side of Findvia on phones. It inherits every foundation in `.claude/skills/findvia-design/SKILL.md` (brand, data rules, currency, content rules) and adds the mobile rules below. Never restyle a single screen in isolation: change the token or shared component instead.

Code map: `src/theme/` tokens · `src/components/` shared UI · `src/features/<area>/` feature UI · `app/` routes · `src/data/` adapters over the **shared dataset in `web/src/data/*`** (imported, never copied).

## 1. Colour tokens (`src/theme/tokens.ts` → `color`)

Never write a hex in a screen: import `color` / `gradient`. Where the website already defines a value it is reused (charcoal, mustard, champagne, ivory, pill buttons, 24px photo cards).

| Token | Hex | Use |
|---|---|---|
| `ink` | `#191B23` | Primary text, primary buttons, selected states, map clusters |
| `textBody` | `#3A3B42` | Long-form body copy (descriptions) |
| `textSecondary` | `#6F7076` | Supporting text (≥ 4.5:1 on white and on `background`) |
| `textMuted` | `#85858A` | Non-essential only: `$` prefix, `/mo`, placeholders, counters |
| `mustard` | `#DAA21F` | Accent ≤ 10% of a screen: selected marker, saved heart, Premium crown, highlight word |
| `mustardDeep` | `#9C7414` | Mustard text/icons on light surfaces |
| `mustardSoft` / `mustardLine` | `#F8ECCB` / `#F2DDA6` | Warm badge fill / border |
| `champagne` / `champagneSoft` | `#E8D5A6` / `#F3E8CC` | Emphasis on photos; AI card top tint |
| `ivory` / `cream` | `#F8F5ED` / `#F1EBDD` | Warm surfaces, premium agency backdrop |
| `background` | `#F8F8F9` | Grouped-list screens (Profile, Inquiries), AI reply bubble |
| `canvas` | `#F4F4F5` | Filled inputs inside white cards, plain agency backdrop |
| `track` (`cool`) | `#E8E8EA` | Segmented track, selected tab pill |
| `white` | `#FFFFFF` | Cards, sheets, default screen surface |
| `line` / `lineSoft` | `#E0E0E3` / `#EDEDEF` | Borders, dividers |

Semantic: sage `#548064`/`#EAF3E8` (positive, "Agency replied"), gold `#B38B27`/`#F7F0DC` (pending, "Viewed"), terracotta `#B77E65`/`#F5EAE5` (errors, sign out, neighbourhood caution). No blue, neon or other saturated colour.

## 2. Typography (Geist 400/500/600)

Always `<Text variant tone>` (alias `AppText`). No inline `fontSize`/`lineHeight`/`fontFamily` on text — the only raw sizes allowed are inside `TextInput` (15), `Price`, `Logo` and native map markers.

| Variant | Size / line | Weight | Use |
|---|---|---|---|
| `display` | 32 / 38 | 500 | Home hero, onboarding, AI empty state |
| `screen` | 26 / 32 | 600 | Tab screen titles |
| `section` | 22 / 28 | 500 | Section headings |
| `cardTitle` | 18 / 24 | 500 | Card headings, stack-screen header title |
| `bodyLarge` | 16 / 24 | 400 | Property description, intros |
| `body` | 14 / 20 | 400 | Default text |
| `button` | 15 / 20 | 500 | Buttons, spec values |
| `label` | 13 / 18 | 500 | Chips, badges, form labels |
| `caption` | 12 / 16 | 400 | Meta, timestamps, spec labels (12px is the floor) |
| `price` | 26 / 32 | 600 | `<Price variant="primary">` details + sticky bar |
| `cardPrice` | 20 / 26 | 500 | `<Price>` on every card |

Tones: `ink` (default), `body`, `secondary`, `muted`, `white`, `champagne`, `mustard`. Numbers use `tabular`.

## 3. Icons (`iconsax-react-native`)

Sizes from `icon`: nav/standard 24, actions in buttons/inputs 20, inline meta 16. Selected tab `Bold`, everything else `Linear`. One library, no emoji. `MagicStar` appears at most once per surface (Classic/AI segment, AI badge, Explore AI button) — never on buttons, inputs or avatars.

## 4. Layout, spacing, radius, elevation

- `space`: xs 4 · sm 8 · md 12 · lg 16 · xl 20 · 2xl 24 · 3xl 32 · 4xl 40; `space.screen` 20 side padding; `space.section` 32 between Home sections.
- `radius`: control 8 · input/tile 12 · card 16 · photo 24 (photo-filled property/lifestyle cards, matching web) · sheet 24 · full (pills, buttons, avatars, icon buttons). Circles always use `radius.full`.
- `shadow.card` for floating cards on photos/maps, `shadow.float` for floating chrome; flat cards use a `lineSoft` border instead of a shadow.
- `touch.min` 44: every tappable is ≥ 44pt (or has `hitSlop` to reach it). Safe areas via `useSafeAreaInsets`; scroll content clears the tab bar with `TAB_CLEARANCE` and sticky bars with `STICKY_BAR_CLEARANCE`.

## 5. Component library (`src/components`, barrel `components/index.ts`)

| Component | Rules |
|---|---|
| `Logo` | The Findvia logo from the client SVG, the same paths as the website (`web/src/data/brandLogo.ts`). `size` = height (28 in headers on photos, 40 splash); `wordmark={false}` = mark only (AI avatar); `light` on photos. Never redraw it or set the name in text |
| `AppText` / `Text` | Variants + tones above |
| `AppButton` / `Button` | `primary` charcoal · `secondary` white + line · `text` · `onPhoto` · `textOnPhoto` · `accent` mustard (rare). `size` md 52 / sm 40, full radius. States: pressed (scale .98 + opacity), disabled (40%, `accessibilityState.disabled`), `loading` (spinner, busy) |
| `IconButton` | 44 circle (`light`, `glass`, `dark`), always `label` |
| `ScreenHeader` | Stack screens: back button, centred `cardTitle`, optional right slot, `fallback` route when there is no history |
| `SectionHeader` | `section` title + secondary sub + optional "See all →" |
| `SearchInput` | The only search field: 52 pill, `outline` (white + line) or `filled` (canvas), leading icon, clear button, `trailing` slot (AI, send). Filters sit beside it as a 52 `IconButton` |
| `TextField` (`Field`) | Label 13 above a 52 input, radius 12, focus = ink border, error = terracotta helper |
| `SegmentedControl` (`Segmented`) | White thumb on `track`, 44 default height |
| `FilterChip` (`Chip`) | 36–40 pill; selected ink fill |
| `StatusBadge` | tones neutral · dark · photo · gold · sage · warm; `FeaturedBadge`; `PremiumBadge` (`compact` = crown disc on cards) |
| `PropertyCard` | Photo-filled 24 radius card with inset white panel (website `MarketCard`): name + `cardPrice`, location, spec chips, agency row + arrow. `feature` / `list` |
| `PropertyCompactCard` | Same anatomy as `PropertyCard` in a white 24-radius card: 84 thumbnail + name, location, `cardPrice`; spec chips; divider + agency row + ink arrow. `onDismiss` adds an in-card close button (map preview, opens with the first result selected); `footer` replaces the agency row (inquiry status). No separate CTA button — the whole card opens the listing |
| `AgencyCard` | Website directory card: `AgencyLogo` tile, name, "N for Sale \| N for Rent", mustard pin + city, compact crown |
| `AgencyLogo` | The only way to show agency branding: registry-driven tile, `sm` 40 · `md` 64 · `lg` 104 or a number; rules in the web skill's "Agency logos" section |
| `LifestyleCard` | Portrait photo card in `LifestyleFan` |
| `LocationCard` | City photo tile with name + homes count |
| `NeighborhoodInsightCard` | Same as the website score card: white, 1px `line` border, 16 radius, 20px ink icon, score with dashed underline + muted "/10", title + caption note. Two-column grid on details, no disclaimer line under it. No tints or progress bars |
| `AmenityItem` | 40 ivory tile + label |
| `PropertySpecifications` | Type · Beds · Baths · Sqft strip (short labels fit 360) |
| `PropertyGallery` | Swipe hero, counter chip, thumbnails, opens `/gallery/[id]` |
| `BottomSheet` | Scrim, 24 top radius, grabber, sticky footer |
| `EmptyState` | Icon disc, `section` title, secondary body, one action — every empty/no-result/not-found state |
| `MapMarker` | Price pill; selected = mustard; clusters ink |
| `BottomNavigation` (`TabBar`) | Light glass bar, selected grey pill with Bold icon + label |
| `StickyActionBar` | Details + agency profile primary action above the inset |

Never fork a component for one screen; add a prop.

## 6. Screens

- **Home**: photo hero (display title, location pill, notification + circular avatar) → white search card (Buy/Rent + Classic/AI, filled `SearchInput`, filters, one primary button) → featured `PropertyCard` rail → `LifestyleFan` → Findvia AI card (champagne fade, one badge sparkle, prompt rows, "Open AI Search") → `LocationCard` rail → `AgencyCard` rail.
- **Explore**: `screen` title + Buy/Rent, outline `SearchInput` with AI trailing button + filters, count/sort, List/Map; list = `PropertyCard list`; map preview = `PropertyCompactCard`; no results = `EmptyState`.
- **Details**: `PropertyGallery`, deal `StatusBadge` + `FeaturedBadge`, `price`, `PropertySpecifications`, `bodyLarge` description, amenities, neighbourhood, agency, `StickyActionBar`.
- **Agencies / profile**: outline search, state chips, premium rail on charcoal, `AgencyCard` list, `EmptyState`; profile header on ivory (premium) or canvas, stats strip, tabs, `StickyActionBar`.
- **Findvia AI**: `ScreenHeader` + "Prototype" badge; plain white canvas, `display` question, suggestion rows, logo avatar (no sparkle), grey AI bubble / ink user bubble, horizontal `PropertyCard` results, `FilterChip` follow-ups, `SearchInput` with ink send button.
- **Saved / Inquiries / Profile**: `EmptyState` when empty; inquiries = `PropertyCompactCard` + footer (agency · date, `StatusBadge` sage/gold/neutral, quoted message) on `background`; profile rows are 24px icon + label + chevron in white grouped cards.

## 7. Search & filters

Filters open in `BottomSheet` (≤ 88% height, sticky "Reset" + "Show N properties"). Price = two-thumb `RangeSlider`. Chips per §5.

## 8. Galleries & maps

- Gallery hero edge-to-edge 460 tall, counter chip, thumbnails; full-screen gallery black, swipe, close, thumbnails. Every frame is the same listing.
- Maps: MapLibre + OpenFreeMap positron on web, `react-native-maps` on device (Android needs a Google key). Floating search, round controls right, "Search this area" after panning, preview card above the tab bar.

## 9. Gradients & decoration

Gradients come from `gradient` and only where they carry meaning: AI card (`champagne`), lifestyle band (`band`), photo text scrims (`photoBottom`). No full-screen gradients, glows, neon, glassmorphism outside the tab bar/hero controls, or decorative sparkles. Flat surfaces + hairlines first, shadow only for floating elements.

## 10. Motion (`motion`)

press 160 · component 240 · sheet 340 · fade 300 · slow 520 (lifestyle fan, onboarding); easing `bezier(.22,1,.36,1)`. Favourite = scale pop with mustard fill. Respect reduced motion (skip scale/parallax, keep fades).

## 11. Responsive & accessibility

Check 360 / 375 / 390 / 430: no horizontal overflow, no truncated labels in specs/buttons/tabs. Inputs inside rows need `minWidth: 0` (web). Text ≥ 4.5:1 below 18px; every icon button labelled; selected/disabled/busy states announced; text scales to 1.3×.

## 12. Deviations from the generic mobile spec (intentional)

- Buttons are fully rounded pills (website token), not 12px.
- Photo cards use 24px radius (website `MarketCard`); flat cards 16.
- Price on cards is 20/500 with a muted `$` (website convention).
- Tab bar is a floating glass bar (approved) rather than an opaque bar.

## 13. Photography

Bright, natural-light editorial architecture: contemporary American homes, New York brownstones, California coastal houses, urban luxury apartments, Texas suburban homes, warm interiors. Use the shared listing photos for listings (never a different building for the same listing). No dark, gloomy or obviously AI-generated imagery.

## 14. Data rules

- Listings, agencies, branches, neighbourhoods and lifestyles come from `web/src/data` through `src/data/index.ts`.
- Only `Published` listings appear. Contact is enabled only for Premium agencies (`canContactAgency`).
- Findvia AI is labelled "Prototype". Neighbourhood scores show without a sample-data disclaimer (removed on request).
- Inquiries are stored with the same shape as the website's (`submitInquiry`), so the flow mirrors the dashboard pipeline.

## 15. Implementation notes (Expo SDK 58 / React Native 0.88)

- Desktop web preview renders the app inside an iPhone 15 Pro Max frame (`components/DeviceFrame.tsx`: 430×932 screen, Dynamic Island, status bar, home indicator, 59/34 safe areas, scales to fit). Use `screenSize()` from `theme/screen.ts` for layout maths, never `Dimensions.get("window")`. Bottom sheets portal into the frame. `?frame=0` or a browser narrower than 700px shows the plain phone column.
- Routes live in `mobile/src/app` (Expo Router). Run the web preview with the `findvia-mobile` launch config (port 8081).
- Custom tab bar: SDK 58 `Tabs` passes `{ state, navigateToTab(routeKey), emitter }` — not `navigation`.
- `components/Pressable` animates the pressable itself, so absolute positioning and layout styles apply directly. Use `accessibilityRole="link"` for whole-card navigation (cards contain a heart button; nested buttons are invalid on web).
- Maps on web use `maplibre-gl@5.24.1` (same version as the website). v6 loads its worker separately and fails under Metro.
- Refs to RN components: `useRef<ComponentRef<typeof ScrollView>>(null)` (0.88 types).
- Iconsax has no bed or bath glyph: show beds · baths · sqft as text, never a stand-in icon.
- Agency logos come from the shared registry `web/src/data/agencyLogos.ts` (exported via `src/data`); bundled files are mapped once in `src/data/agencyLogoFiles.ts`. Follow the "Agency logos" section of the web skill. Treat counts/Premium for real brands as illustrative.
- Shared data is imported from `web/src/data` via `metro.config.js` `watchFolders`. Edit records there, never in `mobile/`.
- Prototype rules: Findvia AI is rule-based and labelled "Prototype"; any 6-digit code verifies an email; mobile inquiries persist in the app (AsyncStorage) with the same core fields as the dashboard's `InquiryRecord`. The dashboard runs on another origin, so it can't read them without a shared backend.
