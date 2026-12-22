---
name: findvia-design
description: Findvia design system for the web app in web/ — tokens, type scale, components and layout rules for the agency dashboard and the public landing page (/home). Use before building or restyling any Findvia screen.
---

# Findvia design system

Findvia is a US real estate marketplace. Agencies manage listings in the **dashboard** (`/`, `src/features/*`); customers search homes on the **public site** (`/home`, `src/features/site/*`). Both share one brand. Never introduce other fonts, icon sets or brand colours.

## Foundations (both surfaces)

- **Font:** Geist only (`geist/font/sans`, already on `<html>`). Use `tabular` for numbers.
- **Icons:** `iconsax-react`. `variant="Bold"` for selected/active, `Linear` otherwise. Size 14–20.
- **Colour tokens** (`src/app/globals.css` `@theme`):
  - Charcoal `#191B23` (`char-700`) — primary text, primary buttons, active nav, markers.
  - Mustard `#DAA21F` (`mustard-500`) — accent only: highlights, top region, AI sparkle, saved state. ≤ 5–10% of a screen.
  - Secondary text `#85858A` (`ink-muted`); subtle `#B2B2B7` (`ink-subtle`) for currency prefixes only.
  - Borders `#E0E0E3` (`line`), `#EDEDEF` (`line-soft`).
- **Currency:** USD. Sales `$4.85M` / `$985,000`; rents `$5,800/mo` (monthly). Muted `$` prefix in large figures.
- **Dates:** US format — `Dec 10, 2026`, `Thursday, December 10`.
- **Radius:** cards 24px with 8px inner padding and 18px image radius; inputs 16px; pills/buttons fully rounded; large panels 28px.
- **Tabs:** always `TabPill` (`components/ui/TabPill.tsx`) — white pill on `#EFEFF1` track with spring motion. `Segmented` wraps it.
- **Cards:** `.card-edge` surface. **One property card design across dashboard, website and mobile**: the photo fills the card (4:5, 24px radius) and a white panel inset 8px at its base shows name + price row → `Location` + location → spec chips (beds · baths · area; no beds/baths for offices) → hairline divider → `Buildings2` footer + charcoal round arrow (mustard on hover). Dashboard `components/property/PropertyCard` puts badge/status chips top-left, the ⋮ actions menu top-right and the owning branch in the footer; customer cards (`MarketCard`, mobile `PropertyCard`) put Featured top-left, the heart top-right and the agency in the footer.
- **Hover:** cards lift 4px and image scales 1.04 (700ms, `--ease-out-soft`); icon buttons fill charcoal.
- **Data:** keep every number reconciled across modules (dashboard KPIs, analytics, map, listings). Mock data lives in `src/data/*`.

## Dashboard (`/`)

- Canvas `#E8E8EA`, cards white, sidebar `#F7F7F8`. Content max width 1680px.
- Type: page title 26–30px/600; card titles 17px/500; body 13–14px; labels 11–12px.
- Responsive shell: sidebar becomes a drawer below 1024px; rail auto-collapses 1024–1279px.
- Approved screens are frozen — change only what the user asks.

- **Analytics maps & charts:** "Property sales by region" uses the same 3D map engine as the website (`components/map/terrainMap.ts`: OpenFreeMap positron + terrain, hillshade, 3D buildings, sky, `mapCamera`) — never a separate dotted/illustrated map. Markers = properties sold (proportional circles; mustard for the top state, charcoal for others, small grey dots under 5 sales, small charcoal dots for Texas cities), glass tooltip on hover with sales value, share and properties sold; the breakdown bar below dims markers on hover. Line charts (e.g. Avg. days on market) are drawn at the container's real pixel size (ResizeObserver) so labels stay 12px Geist: 2px mustard line, 3px-radius points (4px on hover), mustard 16% → 0 area fill, light `#EDEDEF` gridlines with minimal y labels, tooltip and dashed guide on hover only. KPIs use the shared `Figure` (34px medium).

## Public site (`/home`)

### Art direction — premium editorial, photography-led

The site should read like a premium real estate brand with a modern marketplace inside it: professionally art-directed, calm, memorable, never a generic AI landing page.

- **Photography is the colour.** Architecture and interiors carry the visual richness; UI stays quiet around them. Natural light, consistent warmth, editorial framing (full-bleed heroes, staggered galleries, immersive banners). Vary proportions (tall verticals beside landscapes) where it improves composition. No repeated photos across sections, no dark or dull stock.
- **Palette & psychology** (tokens in `globals.css`):
  - Charcoal `#191B23` (`char-700`) — confidence; text, primary actions, dark sections.
  - Mustard `#DAA21F` (`mustard-500`) — premium value; interactive accents and one meaningful highlighted phrase per heading at most.
  - Champagne `#E8D5A6` (`champagne`) — soft emphasis on dark/photo backgrounds, warm light.
  - Warm ivory `#F8F5ED` (`ivory`) and soft cream `#F1EBDD` (`cream`) — welcoming, residential warmth.
  - Cool neutral `#E8E8EA` (`cool`), white `#FFFFFF`, graphite `#23252E` (`graphite`).
  - Never introduce blue, purple or saturated colours. Roughly 70% light/warm neutrals, 20–25% charcoal and photography, ≤10% gold.
- **Section backgrounds — no two neighbours identical.** Use barely-there gradients for atmosphere, never as the subject: white → ivory, champagne-cream → white, charcoal → graphite, and soft golden radial light (`rgba(232,213,166,·)`) behind one focal element. No neon, glows, blobs or mesh gradients.
- **Typography:** Geist only, existing sizes/weights. Editorial headings with tight tracking; highlight a phrase in mustard (light backgrounds) or champagne (dark/photo backgrounds) only when it carries meaning.
- **Composition:** asymmetric where it adds tension (25/75, 30/70, staggered images); generous, intentional negative space; consistent `WRAP` gutters and a 12-col grid.
- **Rhythm:** sections `py-24 lg:py-32` (hero and banners excepted); transitions run light → warm → light → neutral → dark.
- **Motion:** purposeful and slow — scroll reveals (`Reveal` in `features/site/Reveal.tsx`: fade + 28px rise, 900ms, staggered 80–120ms), 1.05 image zoom on hover (1.2s), gentle parallax (`useScrollProgress`, ≤ 24px), refined button hovers. All ease-in-out / ease-out curves; everything off under `prefers-reduced-motion`.
- **Restraint:** cards only where functional, light shadows, no decorative badges, sparkles or underlines.

### Section rhythm & layout

- **Backgrounds:** full-bleed hero photo (charcoal veil + soft vignette) → featured homes white with a faint champagne light behind the heading (AI quick-ask pills left, outline “Browse all” right) → explore by lifestyle ivory → white → trusted agencies on an ivory-overlaid office photo → map section cream-to-cool neutral → photo CTA (charcoal overlay warmed with a gold tone) → footer charcoal → graphite.
- **Layout:** no page max-width. Every section is full width with `WRAP` padding (`px-5 sm:px-8 lg:px-12 2xl:px-20`, exported from `SiteSections.tsx`); inner content on `grid grid-cols-12`.
- **Type scale (desktop → mobile):** hero 64 → 52 → 40px / 500; section headings 40 → 34 → 30px / 500; subheadings 24px / 500; property titles 18px / 500; body 16px / 400 (leading 7); nav and buttons 15px / 500; labels 13–14px. Tracking −0.035 to −0.045em on headings.
- **Hero:** full-screen (`100svh`, nav included), edge-to-edge `HeroCollage` backdrop — three seamless photos (suburban home, Manhattan high-rise, Brooklyn brownstone), natural colour (no grading), no gaps, radius or captions. Opens at equal widths, then emphasis loops left → centre → right (active `flex-grow` 1.7 ≈ 46%, 2.2s `cubic-bezier(0.65,0,0.35,1)`, image scale 1.1 → 1.03); reduced-motion keeps it still. One even `#191B23` veil at 30% — no extra scrims or gradients. Content is one group centred horizontally and vertically: Geist 500 headline 64px / 1.1 / −0.03em (32px mobile), line 1 `#FFFFFF` “Find your next home.”, line 2 champagne `#E8D5A6` “Discover your next chapter.” (each on its own line); 18px regular description in `#E5E5E5`; `SearchCard` 40px below on `bg-white/[0.94]`, light shadow, no backdrop blur. No badges, sparkles, underlines, italics or promo pills in the hero; `#DAA21F` stays for interactive elements. Entrance: `animate-hero-rise` (fade + 18px rise, 0/120/240ms; off for reduced motion).
- **Nav:** fixed and transparent with white text and the light logo over the hero; turns white/95 with charcoal text and the dark logo once the page scrolls (>24px) or the mobile menu opens.
- **Cards only where functional** (listings, agencies, AI example). Do not wrap whole sections in rounded cards.
- **Content rules:** it is a marketplace — show homes, locations and agencies. No internal agency metrics (closed value, days on market), no ratings, testimonials or unverifiable claims.
- **Featured homes:** 4-column grid, exactly 8 cards per tab (Buy/Rent) — fill from `marketListings` in `src/data/marketplace.ts`.
- **Quick-action pills:** white pills with a mustard `Add` icon; only the last (“Ask a question”) is charcoal with a mustard sparkle. Never red/orange.
- **Explore by lifestyle (`LifestyleSection.tsx`):** full-width warm band `linear-gradient(#FFFFFF → #F5EFE1 → #FFFFFF)` with a restrained champagne radial behind the centre card. Centred label → 56px/500 heading (48px tablet, 34px mobile; “every chapter” `mustard-600`) → 16–17px copy. Stage ≈ 90vw: five 3:4 cards on a gentle curve — centre 360×480 (0°), adjacent 320×427 (±8°, +20px), outer 280×373 (±16°, +60px), 22px gaps, 28px radius, no drop shadows; scaled by `k` to fit (all five ≥1024px; centre + adjacents 640–1023px with outer pair peeking; centre ≈70% width on phones). Every card: title top-left (16px/500), round arrow top-right (white; mustard on the front card), location bottom-left and “N featured” bottom-right (13px) over localized top/bottom shades. Motion: transform + size transitions 700ms `cubic-bezier(0.65,0,0.35,1)`; a card wrapping across the loop fades in place; drag/swipe (40px threshold), ←/→ keys, side-card click and dots all rotate; reduced motion = instant. Controls below: white ← · pagination dots (active 28px charcoal pill) · charcoal →, then “Title · N featured homes”. Clicking the front card filters Featured homes. Data/photos in `src/data/lifestyles.ts` — bright natural-light photography, none reused from the hero.
- **Agencies:** directory-style horizontal cards (Zameen "Titanium agencies" pattern). White card, `#E0E0E3` ring, 20px radius, 16px padding, 2px hover lift; whole card links to the agency's listings. Left: 104px square `AgencyLogoTile` (16px radius) — box logos (Sotheby's, Coldwell Banker) fill the tile on their `logoBg`; white-ground logos (KW, RE/MAX) sit at 76% on `#F7F7F8`; Harbor & Elm shows its mark over a small wordmark. Right: name (18px medium, truncates) → "**62** for Sale | **50** for Rent" (`forSale`/`forRent` on the shared records, 14px muted with charcoal numbers) → mustard Bold `Location` pin + city. Premium = small crown disc top-right. Logos are client-supplied and never redrawn. Section: ivory-overlaid office photo, horizontal snap rail with chevrons (1 → 2 → 3 → 4 cards), centred "Browse all agencies".
- **Map (`MarketMap.tsx`):** `#F5F5F5` section, 30/70 split (`grid-cols-10`, 3 + 7). Left: heading, compact bordered city rows (Iconsax `Location`, mustard `bg-mustard-50` + left mustard edge for the selected city), “Browse all properties” button. Right: MapLibre GL (`maplibre-gl`, no API key) — OpenFreeMap `positron` light vector style, real terrain from AWS Terrarium tiles (exaggeration 1.5) + soft hillshade, light-grey 3D building extrusions from zoom 13, pale sky/fog. Overview fits all cities at pitch 42°; selecting a city flies in (zoom 14.2, pitch 62°, bearing −24° in 3D; zoom 12 flat in 2D) and shows a card with up to 3 listings. Circular count markers `.findvia-pin` (charcoal; mustard for top/selected) as MapLibre markers. Wrap the map container in an absolute box — MapLibre forces `position: relative` on it. Keep the attribution control. City counts in `marketCities` must add up to `homesByState`.

- **Findvia AI card (end of Featured homes):** replaces the old quick-ask pill row. 28px-radius card, 160° gradient `#F3E8CC → #FBF7EE → #FFFFFF`, `#EFE3C4` ring. Left (5/12): white "Findvia AI" badge with mustard `MagicStar`, "Describe it. / We’ll find it." (30–36px medium), one-line sub, charcoal "Open AI Search" (mustard star) + white/70 "Browse all homes". Right (7/12): three 60px prompt rows (white/80, `line-soft` ring, arrow) — same prompts as the mobile app; each opens the hero search in AI mode with the prompt filled. Stacks on phones.

## Customer browse & details (`/properties`, `/properties/[id]`)

- **Shared:** `SiteHeader` (solid, sticky) on both pages; one dataset — `marketListings` + `listingPlaces` (address, lat/lng) in `src/data/marketplace.ts`; only `status === "Published"` homes appear. Favorites and inquiries live in `src/lib/customerStore.ts` (localStorage); marketplace inquiries for Harbor & Elm listings join the dashboard pipeline as **New** via `AppData`.
- **Property card (`MarketCard`) — the only customer property card** (landing featured homes, Browse grid/list, Similar homes): the photo fills the card (aspect 4:5, 24px radius) with "Featured" chip top-left (only if featured) and heart top-right; a white panel inset 8px at the base holds: name (17px medium, truncates) with price on the same row (muted `$`, `/mo` for rentals) → `Location` + location → spec chips (beds · baths · area; beds/baths hidden for offices) → hairline divider → `Buildings2` + agency name and a charcoal circular arrow (turns mustard on hover). `view="list"` = photo left (42%) with the same details right, one card per row. Mustard ring when its map marker is selected. No agency metrics or ratings.
- **Browse:** sticky toolbar — Buy/Rent `TabPill`, Classic/AI `TabPill`, location pill input, pill selects (type, price, beds, baths) from xl, Filters panel (must-haves + selects on smaller screens), charcoal Search. Desktop = 60/40 split filling the viewport: listings column scrolls, map stays put; header shows count, `Dropdown` sort (Recommended / Newest / Price ↑ / Price ↓), grid/list `TabPill`, Hide/Show map. Grid 2 cols, 3 from `2xl` (4 when the map is hidden). Below `lg`: toolbar wraps, floating “Map view / List view” pill. Filters, sort and AI prompt sync to the URL.
- **Browse map (`browse/BrowseMap.tsx`):** MapLibre + OpenFreeMap positron. White price tags `.findvia-price` (mustard when active) and charcoal count clusters `.findvia-cluster` (screen-space, 56px) that zoom in on click. Card hover ↔ marker highlight; marker click selects the card and opens a preview (photo, name, price, View property). “Search this area” after user pan/zoom → `Map area` chip; full-screen toggle. Markers sit inside a wrapper element — MapLibre owns the wrapper transform.
- **Details:** mirrors the agency Property Details page — 12-col grid, 50/50. Left: the dashboard `Showcase` gallery (sticky, full-height, counter + ← → top-right, floating thumbnails bottom-centre; one photo per home shown as full view + detail crops). Right: `card-edge` panel — sticky action row (For sale/rent chip · Save · Share · charcoal Contact agency) → name + location / asking price → spec strip (Type, Area, Beds, Baths; beds/baths hidden for Office) → `TabPill` Overview · Neighborhood · Agency. Overview = About, `AmenitiesSection`, Property details list (address, listed, $/sqft, reference). Neighborhood = description, `NeighbourhoodScores` cards (labelled as sample data), location map + View on map. Agency = logo, Premium badge, View agency profile, listing agent (phone/email only for Premium), Send inquiry. Contact/Send inquiry only when `canContactAgency` (Premium); otherwise View agency. No status, featured, subscription, inquiries or performance on the customer side. Similar homes below. Mobile: gallery, panel, sticky price + Contact bar.

## Customer tools (`/tools`)

- Registry: `features/site/tools/tools.ts` (`TOOLS`), used by the header **Tools** mega menu (`ToolsMenu`, two columns, icon tile + title + optional mustard "New" + one-line description, "All tools" footer row), the `/tools` hub and the site footer. Add a tool there, never in a page.
- Every tool page uses `ToolShell`: breadcrumb (Findvia › Tools › Tool), ivory → champagne hero band with a centred 32/40px title and muted subtitle, the white tool card overlapping the band (24 radius, soft shadow), optional `below` sections, then "Every property tool in one place" + four other tools, then `SiteFooter`.
- Inside tools: 13px muted labels (`ToolLabel`), 48px mist-50 inputs with a line ring (ink ring on focus), `.tool-range` sliders (grey track, mustard fill, white thumb with mustard ring), results on an ivory panel with a big tabular figure, a stacked breakdown bar and a dot · label · value legend. Charcoal pill CTAs.
- Pages: Mortgage Calculator (`?price=` prefills), Area Unit Converter (sq ft, sq m, sq yd, acres, hectares, sq mi), Construction Cost Calculator (8 Findvia cities, illustrative 2026 $/sq ft), Neighborhood Guides (from `data/neighbourhoods.ts`, photo tiles, guide dialog → `/properties?q=`). Header "Guides" opens Neighborhood Guides.
- US units and dollars only; estimates carry one short "Estimates only…" note.

## Agency logos (web, dashboard and mobile)

- One registry: `web/src/data/agencyLogos.ts` (`agencyLogos`, keyed by agency id) holds each logo's file, intrinsic size, kind and tile background. Never put a logo path or colour on a screen or in `marketplace.ts`.
- Files: client-supplied originals in `web/public/agencies`, copied byte-for-byte to `mobile/assets/agencies` (mobile `require`s live only in `mobile/src/data/agencyLogoFiles.ts`). Never redraw, recolour or retype a brand logo, and never substitute a building icon or initials. White grounds are converted to transparency and trimmed; box logos keep their box.
- Kinds: `box` (Sotheby's, Coldwell Banker): the tile is filled with the box's edge colour and the artwork spans the tile width, so it never shows as a box inside a box. `wordmark` (Keller Williams, RE/MAX): transparent artwork on a white tile. `mark` (Harbor & Elm, the prototype's own agency): vector mark, plus the "HARBOR & ELM" wordmark on tiles ≥ 96px.
- Render only through `AgencyLogo` (web `features/site/AgencyLogos.tsx`, mobile `components/AgencyLogo.tsx`) with `size` `sm` 40 · `md` 64 · `lg` 104 (or a number for an existing slot). It is a rounded-square tile (radius 8/12/16) with a 1px `#E0E0E3` ring; no extra wrapper, padding box or background around it.
- Optical sizing via `logoFit`: wordmarks and marks get an equal-area box (≈30% of the tile), clamped to 80% width / 64% height, so square and wide logos carry the same weight. `object-fit: contain` / `resizeMode="contain"`, never stretched or cropped.
- Where logos appear: landing agency directory (lg), customer property details agency card (md), and in the app the agency cards, agency profile, property details, inquiries and the inquiry sheet. Property cards show the agency name with `Buildings2`, not a logo. The agency dashboard is Harbor & Elm's own workspace and shows no partner logos.

## Shared with mobile

The mobile app (`.claude/skills/findvia-mobile-design/SKILL.md`) reuses these web values as its tokens: charcoal `#191B23`, mustard `#DAA21F`, champagne, ivory, pill buttons, 24px photo property cards (`MarketCard` anatomy), card price 20/500 with a muted `---
name: findvia-design
description: Findvia design system for the web app in web/ — tokens, type scale, components and layout rules for the agency dashboard and the public landing page (/home). Use before building or restyling any Findvia screen.
---

# Findvia design system

Findvia is a US real estate marketplace. Agencies manage listings in the **dashboard** (`/`, `src/features/*`); customers search homes on the **public site** (`/home`, `src/features/site/*`). Both share one brand. Never introduce other fonts, icon sets or brand colours.

## Foundations (both surfaces)

- **Font:** Geist only (`geist/font/sans`, already on `<html>`). Use `tabular` for numbers.
- **Icons:** `iconsax-react`. `variant="Bold"` for selected/active, `Linear` otherwise. Size 14–20.
- **Colour tokens** (`src/app/globals.css` `@theme`):
  - Charcoal `#191B23` (`char-700`) — primary text, primary buttons, active nav, markers.
  - Mustard `#DAA21F` (`mustard-500`) — accent only: highlights, top region, AI sparkle, saved state. ≤ 5–10% of a screen.
  - Secondary text `#85858A` (`ink-muted`); subtle `#B2B2B7` (`ink-subtle`) for currency prefixes only.
  - Borders `#E0E0E3` (`line`), `#EDEDEF` (`line-soft`).
- **Currency:** USD. Sales `$4.85M` / `$985,000`; rents `$5,800/mo` (monthly). Muted `$` prefix in large figures.
- **Dates:** US format — `Dec 10, 2026`, `Thursday, December 10`.
- **Radius:** cards 24px with 8px inner padding and 18px image radius; inputs 16px; pills/buttons fully rounded; large panels 28px.
- **Tabs:** always `TabPill` (`components/ui/TabPill.tsx`) — white pill on `#EFEFF1` track with spring motion. `Segmented` wraps it.
- **Cards:** `.card-edge` surface. **One property card design across dashboard, website and mobile**: the photo fills the card (4:5, 24px radius) and a white panel inset 8px at its base shows name + price row → `Location` + location → spec chips (beds · baths · area; no beds/baths for offices) → hairline divider → `Buildings2` footer + charcoal round arrow (mustard on hover). Dashboard `components/property/PropertyCard` puts badge/status chips top-left, the ⋮ actions menu top-right and the owning branch in the footer; customer cards (`MarketCard`, mobile `PropertyCard`) put Featured top-left, the heart top-right and the agency in the footer.
- **Hover:** cards lift 4px and image scales 1.04 (700ms, `--ease-out-soft`); icon buttons fill charcoal.
- **Data:** keep every number reconciled across modules (dashboard KPIs, analytics, map, listings). Mock data lives in `src/data/*`.

## Dashboard (`/`)

- Canvas `#E8E8EA`, cards white, sidebar `#F7F7F8`. Content max width 1680px.
- Type: page title 26–30px/600; card titles 17px/500; body 13–14px; labels 11–12px.
- Responsive shell: sidebar becomes a drawer below 1024px; rail auto-collapses 1024–1279px.
- Approved screens are frozen — change only what the user asks.

- **Analytics maps & charts:** "Property sales by region" uses the same 3D map engine as the website (`components/map/terrainMap.ts`: OpenFreeMap positron + terrain, hillshade, 3D buildings, sky, `mapCamera`) — never a separate dotted/illustrated map. Markers = properties sold (proportional circles; mustard for the top state, charcoal for others, small grey dots under 5 sales, small charcoal dots for Texas cities), glass tooltip on hover with sales value, share and properties sold; the breakdown bar below dims markers on hover. Line charts (e.g. Avg. days on market) are drawn at the container's real pixel size (ResizeObserver) so labels stay 12px Geist: 2px mustard line, 3px-radius points (4px on hover), mustard 16% → 0 area fill, light `#EDEDEF` gridlines with minimal y labels, tooltip and dashed guide on hover only. KPIs use the shared `Figure` (34px medium).

## Public site (`/home`)

### Art direction — premium editorial, photography-led

The site should read like a premium real estate brand with a modern marketplace inside it: professionally art-directed, calm, memorable, never a generic AI landing page.

- **Photography is the colour.** Architecture and interiors carry the visual richness; UI stays quiet around them. Natural light, consistent warmth, editorial framing (full-bleed heroes, staggered galleries, immersive banners). Vary proportions (tall verticals beside landscapes) where it improves composition. No repeated photos across sections, no dark or dull stock.
- **Palette & psychology** (tokens in `globals.css`):
  - Charcoal `#191B23` (`char-700`) — confidence; text, primary actions, dark sections.
  - Mustard `#DAA21F` (`mustard-500`) — premium value; interactive accents and one meaningful highlighted phrase per heading at most.
  - Champagne `#E8D5A6` (`champagne`) — soft emphasis on dark/photo backgrounds, warm light.
  - Warm ivory `#F8F5ED` (`ivory`) and soft cream `#F1EBDD` (`cream`) — welcoming, residential warmth.
  - Cool neutral `#E8E8EA` (`cool`), white `#FFFFFF`, graphite `#23252E` (`graphite`).
  - Never introduce blue, purple or saturated colours. Roughly 70% light/warm neutrals, 20–25% charcoal and photography, ≤10% gold.
- **Section backgrounds — no two neighbours identical.** Use barely-there gradients for atmosphere, never as the subject: white → ivory, champagne-cream → white, charcoal → graphite, and soft golden radial light (`rgba(232,213,166,·)`) behind one focal element. No neon, glows, blobs or mesh gradients.
- **Typography:** Geist only, existing sizes/weights. Editorial headings with tight tracking; highlight a phrase in mustard (light backgrounds) or champagne (dark/photo backgrounds) only when it carries meaning.
- **Composition:** asymmetric where it adds tension (25/75, 30/70, staggered images); generous, intentional negative space; consistent `WRAP` gutters and a 12-col grid.
- **Rhythm:** sections `py-24 lg:py-32` (hero and banners excepted); transitions run light → warm → light → neutral → dark.
- **Motion:** purposeful and slow — scroll reveals (`Reveal` in `features/site/Reveal.tsx`: fade + 28px rise, 900ms, staggered 80–120ms), 1.05 image zoom on hover (1.2s), gentle parallax (`useScrollProgress`, ≤ 24px), refined button hovers. All ease-in-out / ease-out curves; everything off under `prefers-reduced-motion`.
- **Restraint:** cards only where functional, light shadows, no decorative badges, sparkles or underlines.

### Section rhythm & layout

- **Backgrounds:** full-bleed hero photo (charcoal veil + soft vignette) → featured homes white with a faint champagne light behind the heading (AI quick-ask pills left, outline “Browse all” right) → explore by lifestyle ivory → white → trusted agencies on an ivory-overlaid office photo → map section cream-to-cool neutral → photo CTA (charcoal overlay warmed with a gold tone) → footer charcoal → graphite.
- **Layout:** no page max-width. Every section is full width with `WRAP` padding (`px-5 sm:px-8 lg:px-12 2xl:px-20`, exported from `SiteSections.tsx`); inner content on `grid grid-cols-12`.
- **Type scale (desktop → mobile):** hero 64 → 52 → 40px / 500; section headings 40 → 34 → 30px / 500; subheadings 24px / 500; property titles 18px / 500; body 16px / 400 (leading 7); nav and buttons 15px / 500; labels 13–14px. Tracking −0.035 to −0.045em on headings.
- **Hero:** full-screen (`100svh`, nav included), edge-to-edge `HeroCollage` backdrop — three seamless photos (suburban home, Manhattan high-rise, Brooklyn brownstone), natural colour (no grading), no gaps, radius or captions. Opens at equal widths, then emphasis loops left → centre → right (active `flex-grow` 1.7 ≈ 46%, 2.2s `cubic-bezier(0.65,0,0.35,1)`, image scale 1.1 → 1.03); reduced-motion keeps it still. One even `#191B23` veil at 30% — no extra scrims or gradients. Content is one group centred horizontally and vertically: Geist 500 headline 64px / 1.1 / −0.03em (32px mobile), line 1 `#FFFFFF` “Find your next home.”, line 2 champagne `#E8D5A6` “Discover your next chapter.” (each on its own line); 18px regular description in `#E5E5E5`; `SearchCard` 40px below on `bg-white/[0.94]`, light shadow, no backdrop blur. No badges, sparkles, underlines, italics or promo pills in the hero; `#DAA21F` stays for interactive elements. Entrance: `animate-hero-rise` (fade + 18px rise, 0/120/240ms; off for reduced motion).
- **Nav:** fixed and transparent with white text and the light logo over the hero; turns white/95 with charcoal text and the dark logo once the page scrolls (>24px) or the mobile menu opens.
- **Cards only where functional** (listings, agencies, AI example). Do not wrap whole sections in rounded cards.
- **Content rules:** it is a marketplace — show homes, locations and agencies. No internal agency metrics (closed value, days on market), no ratings, testimonials or unverifiable claims.
- **Featured homes:** 4-column grid, exactly 8 cards per tab (Buy/Rent) — fill from `marketListings` in `src/data/marketplace.ts`.
- **Quick-action pills:** white pills with a mustard `Add` icon; only the last (“Ask a question”) is charcoal with a mustard sparkle. Never red/orange.
- **Explore by lifestyle (`LifestyleSection.tsx`):** full-width warm band `linear-gradient(#FFFFFF → #F5EFE1 → #FFFFFF)` with a restrained champagne radial behind the centre card. Centred label → 56px/500 heading (48px tablet, 34px mobile; “every chapter” `mustard-600`) → 16–17px copy. Stage ≈ 90vw: five 3:4 cards on a gentle curve — centre 360×480 (0°), adjacent 320×427 (±8°, +20px), outer 280×373 (±16°, +60px), 22px gaps, 28px radius, no drop shadows; scaled by `k` to fit (all five ≥1024px; centre + adjacents 640–1023px with outer pair peeking; centre ≈70% width on phones). Every card: title top-left (16px/500), round arrow top-right (white; mustard on the front card), location bottom-left and “N featured” bottom-right (13px) over localized top/bottom shades. Motion: transform + size transitions 700ms `cubic-bezier(0.65,0,0.35,1)`; a card wrapping across the loop fades in place; drag/swipe (40px threshold), ←/→ keys, side-card click and dots all rotate; reduced motion = instant. Controls below: white ← · pagination dots (active 28px charcoal pill) · charcoal →, then “Title · N featured homes”. Clicking the front card filters Featured homes. Data/photos in `src/data/lifestyles.ts` — bright natural-light photography, none reused from the hero.
- **Agencies:** directory-style horizontal cards (Zameen "Titanium agencies" pattern). White card, `#E0E0E3` ring, 20px radius, 16px padding, 2px hover lift; whole card links to the agency's listings. Left: 104px square `AgencyLogoTile` (16px radius) — box logos (Sotheby's, Coldwell Banker) fill the tile on their `logoBg`; white-ground logos (KW, RE/MAX) sit at 76% on `#F7F7F8`; Harbor & Elm shows its mark over a small wordmark. Right: name (18px medium, truncates) → "**62** for Sale | **50** for Rent" (`forSale`/`forRent` on the shared records, 14px muted with charcoal numbers) → mustard Bold `Location` pin + city. Premium = small crown disc top-right. Logos are client-supplied and never redrawn. Section: ivory-overlaid office photo, horizontal snap rail with chevrons (1 → 2 → 3 → 4 cards), centred "Browse all agencies".
- **Map (`MarketMap.tsx`):** `#F5F5F5` section, 30/70 split (`grid-cols-10`, 3 + 7). Left: heading, compact bordered city rows (Iconsax `Location`, mustard `bg-mustard-50` + left mustard edge for the selected city), “Browse all properties” button. Right: MapLibre GL (`maplibre-gl`, no API key) — OpenFreeMap `positron` light vector style, real terrain from AWS Terrarium tiles (exaggeration 1.5) + soft hillshade, light-grey 3D building extrusions from zoom 13, pale sky/fog. Overview fits all cities at pitch 42°; selecting a city flies in (zoom 14.2, pitch 62°, bearing −24° in 3D; zoom 12 flat in 2D) and shows a card with up to 3 listings. Circular count markers `.findvia-pin` (charcoal; mustard for top/selected) as MapLibre markers. Wrap the map container in an absolute box — MapLibre forces `position: relative` on it. Keep the attribution control. City counts in `marketCities` must add up to `homesByState`.

- **Findvia AI card (end of Featured homes):** replaces the old quick-ask pill row. 28px-radius card, 160° gradient `#F3E8CC → #FBF7EE → #FFFFFF`, `#EFE3C4` ring. Left (5/12): white "Findvia AI" badge with mustard `MagicStar`, "Describe it. / We’ll find it." (30–36px medium), one-line sub, charcoal "Open AI Search" (mustard star) + white/70 "Browse all homes". Right (7/12): three 60px prompt rows (white/80, `line-soft` ring, arrow) — same prompts as the mobile app; each opens the hero search in AI mode with the prompt filled. Stacks on phones.

## Customer browse & details (`/properties`, `/properties/[id]`)

- **Shared:** `SiteHeader` (solid, sticky) on both pages; one dataset — `marketListings` + `listingPlaces` (address, lat/lng) in `src/data/marketplace.ts`; only `status === "Published"` homes appear. Favorites and inquiries live in `src/lib/customerStore.ts` (localStorage); marketplace inquiries for Harbor & Elm listings join the dashboard pipeline as **New** via `AppData`.
- **Property card (`MarketCard`) — the only customer property card** (landing featured homes, Browse grid/list, Similar homes): the photo fills the card (aspect 4:5, 24px radius) with "Featured" chip top-left (only if featured) and heart top-right; a white panel inset 8px at the base holds: name (17px medium, truncates) with price on the same row (muted `$`, `/mo` for rentals) → `Location` + location → spec chips (beds · baths · area; beds/baths hidden for offices) → hairline divider → `Buildings2` + agency name and a charcoal circular arrow (turns mustard on hover). `view="list"` = photo left (42%) with the same details right, one card per row. Mustard ring when its map marker is selected. No agency metrics or ratings.
- **Browse:** sticky toolbar — Buy/Rent `TabPill`, Classic/AI `TabPill`, location pill input, pill selects (type, price, beds, baths) from xl, Filters panel (must-haves + selects on smaller screens), charcoal Search. Desktop = 60/40 split filling the viewport: listings column scrolls, map stays put; header shows count, `Dropdown` sort (Recommended / Newest / Price ↑ / Price ↓), grid/list `TabPill`, Hide/Show map. Grid 2 cols, 3 from `2xl` (4 when the map is hidden). Below `lg`: toolbar wraps, floating “Map view / List view” pill. Filters, sort and AI prompt sync to the URL.
- **Browse map (`browse/BrowseMap.tsx`):** MapLibre + OpenFreeMap positron. White price tags `.findvia-price` (mustard when active) and charcoal count clusters `.findvia-cluster` (screen-space, 56px) that zoom in on click. Card hover ↔ marker highlight; marker click selects the card and opens a preview (photo, name, price, View property). “Search this area” after user pan/zoom → `Map area` chip; full-screen toggle. Markers sit inside a wrapper element — MapLibre owns the wrapper transform.
- **Details:** mirrors the agency Property Details page — 12-col grid, 50/50. Left: the dashboard `Showcase` gallery (sticky, full-height, counter + ← → top-right, floating thumbnails bottom-centre; one photo per home shown as full view + detail crops). Right: `card-edge` panel — sticky action row (For sale/rent chip · Save · Share · charcoal Contact agency) → name + location / asking price → spec strip (Type, Area, Beds, Baths; beds/baths hidden for Office) → `TabPill` Overview · Neighborhood · Agency. Overview = About, `AmenitiesSection`, Property details list (address, listed, $/sqft, reference). Neighborhood = description, `NeighbourhoodScores` cards (labelled as sample data), location map + View on map. Agency = logo, Premium badge, View agency profile, listing agent (phone/email only for Premium), Send inquiry. Contact/Send inquiry only when `canContactAgency` (Premium); otherwise View agency. No status, featured, subscription, inquiries or performance on the customer side. Similar homes below. Mobile: gallery, panel, sticky price + Contact bar.

, and the agency directory card. Change one of these here only together with `mobile/src/theme/tokens.ts` and the matching mobile component so both surfaces stay identical. The mobile audit (2026-12-11) made no changes to the dashboard or website.

## Checklist before finishing

1. Typecheck (`npx tsc --noEmit -p .` in `web/`).
2. Preview at 1440, 1280, 768 and 375px — no horizontal overflow.
3. Numbers on the page match `src/data/*` totals.
