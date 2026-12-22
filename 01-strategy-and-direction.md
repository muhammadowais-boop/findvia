# Plotline — Real Estate Agency SaaS
### Phase 1 · Reference analysis, product understanding and design direction

Figma file: https://www.figma.com/design/9XPDjhSEXugY5438my9618

---

## 1. Reference analysis

| Reference | Status | What it gives us |
|---|---|---|
| Previous project — `layout` (4235:9142) | ✅ Read (structure, tokens, instances) | Foundations: type, icons, radius, spacing, layout shell |
| Colour palette — `Colors` (4235:9141) | ✅ Read (pasted images, not variables) | Brand colours |
| UI moodboard (4232:8079) | ✅ Read | Visual direction, composition |
| FigJam requirements | ❌ **Not provided** (link placeholder "[Insert FigJam link]") | Scope follows the written brief until the board is shared |
| Mobbin | ⚠️ General site, no boards linked | Patterns applied from established SaaS/CRM conventions (see §6) |
| Magnific | ⚠️ General site | Photography sourcing pending approval (credits/downloads) |

### Previous project (Svario.ai dashboard) — extracted foundations
- **Typeface:** *TT Interphases Pro* (Regular / Medium / DemiBold / Bold), with Inter Display used for some numerals.
  TT Interphases Pro is a commercial font and is **not available in the Figma MCP environment**, so the file is built with **Inter Display (headings, figures) + Inter (UI text)**. Both are bound through text styles, so changing the family once in each style swaps the whole file to TT Interphases.
- **Icons:** **Phosphor Icons** (Community library), *Outline · Regular*, 20px in navigation, 16px inline. The same library is linked into the new file.
- **Type scale in use:** 30 (KPI), 24 (page title), 18/22 (card title), 14/20 (body, nav), 12/16 (meta, table), 10/12 (overline caps).
- **Radius:** 6 · 8 · 10/12 · 15 (cards) · pill. **Borders:** 1px `#E6E6E6`-class hairlines. **Shadows:** near-flat (`0 1 4 / 7%`).
- **Shell:** 239px sidebar with labelled groups (WORKSPACE / MANAGEMENT), workspace switcher pinned to the bottom, content on a raised panel inside a tinted canvas, page header with date filter, notifications, avatar.
- **What we will *not* carry over:** the four identical KPI cards with icon tiles, and the electric blue `#0376FE`. It is the Svario brand colour, not ours.

### Colour palette
| Token | Hex | Source |
|---|---|---|
| Golden Mustard | `#D9A21F` | palette label |
| Graphite Gray | `#3F4348` | palette label |
| Warm Ivory | `≈ #E6D9C0` façade / `#F6F2EB` canvas | label crop hides hex; sampled visually, **needs confirmation** |
| Deep Navy (secondary) | `≈ #223A6B` | "Move smart" typographic sample |
| Mist Blue (secondary tint) | `≈ #DCE8F7` | same sample |

### Moodboard takeaways
- Architecture photography carries the emotion. The UI chrome stays quiet and neutral.
- Grid property cards with a large image, price set heavy, and specs as small icon pairs.
- Dark data blocks (a black ribbon bar chart, a dark map tooltip) work as single focal points, not everywhere.
- Multi-step "Add property" uses a two-column form with photo strip and live preview.
- Map + data overlay for location context.

---

## 2. Product understanding

**Who:** Agency owners and brokers running 1–10 branches. They are not analysts. They want to know *what's selling, what's stuck, which leads are going cold*, and whether they are about to hit their plan's limits.

**Jobs to be done (dashboard):**
1. *"Is the business healthy this month?"* Listings, inquiries and conversion over time.
2. *"Where do I act today?"* New inquiries waiting for contact, listings with no traction.
3. *"What's working?"* Top properties, buy vs rent mix, best branches.
4. *"Am I outgrowing my plan?"* Property, branch and featured-slot usage.

**Two-sided system:** customers browse and inquire on the mobile app. The agency web app (this scope) is where those inquiries land and listings are managed. Every inquiry links to a property and a branch, so that relationship should show up in the UI.

---

## 3. Information architecture

```
Plotline (agency web app)
├── Overview
│   └── Dashboard
├── Inventory
│   ├── Properties  (grid / table · filters · statuses: Draft, Published, Unpublished, Sold, Rented)
│   │   ├── Property details
│   │   └── Add / Edit property  (5 steps: Basics → Specs & amenities → Location → Media & branch → Preview & publish)
│   └── Branches  (overview · details · location · contact · assigned properties · performance)
├── Clients
│   └── Inquiries / CRM  (table · Kanban: New → Contacted → Interested → Closed · customer detail · notes)
├── Account
│   ├── Subscription  (plans · usage · comparison · upgrade)
│   └── Settings  (profile · agency · notifications · security)
└── Auth & onboarding (outside the shell)
    Sign in · Sign up · Verify email · Forgot/Reset · Agency setup · Plan selection
```

Sidebar groups are **Overview / Inventory / Clients / Account**. Usage limits sit at the bottom of the sidebar as a compact meter, which doubles as the upgrade prompt.

---

## 4. Design system direction

**Personality:** *architectural, calm, editorial.* Warm ivory canvas, graphite ink, mustard as a scarce accent for featured items, upgrade prompts, primary emphasis in charts and the active nav marker.

- **Primary action colour:** Graphite 900. Dark buttons on ivory read as premium; mustard on large surfaces would cheapen it.
- **Accent:** Mustard 500 is used in under 5% of pixels per screen.
- **Data colours:** Graphite 700 (primary series), Mustard 500 (comparison/highlight), Navy 500 (third), Ivory 300 (track/remaining).
- **Semantic:** Success `#2F8A5B`, Danger `#C2473A`, Warning = Mustard 600, Info = Navy 500.
- **Surfaces:** Canvas Ivory 100 → Surface white → Sunken Ivory 50. Hairline Graphite 200.
- **Radius:** 6 (inputs, chips), 10 (buttons, small cards), 14 (cards, panels), pill (status). Fewer, larger radii than the reference, to avoid a "bubbly" look.
- **Elevation:** borders first. One soft shadow token for floating layers (menus, dialogs) only.
- **Spacing:** 4-pt sub-grid inside components, 8-pt between them (4, 8, 12, 16, 20, 24, 32, 40, 48, 64).

Tokens live in Figma **variables** (`Primitives` → `Semantic`), with **text styles** and **effect styles**. See page *03 — Design Foundations*.

---

## 5. Dashboard layout strategy

Avoid the "four identical KPI tiles + line chart + table" template. Instead, lay the page out in three bands that answer the jobs in order:

1. **Header band:** greeting + date range + primary actions ("Add property").
2. **Performance band (asymmetric 8/4):**
   - *Left:* one **combined KPI strip** (4 metrics separated by hairlines inside a single panel, not 4 floating cards), above an **inquiries-vs-listing-views area chart** with a period comparison.
   - *Right:* **Buy vs Rent** split as a stacked proportion bar with counts. A donut is the cliché; a bar reads faster.
3. **Action band (7/5):**
   - *Left:* **Top-performing properties**: photo-led ranked list (image, name, location, views, inquiries, conversion mini-bar).
   - *Right:* **Recent inquiries**: compact list with customer, property, time, status chip; "View pipeline" link.
4. **Utility band:** **Plan usage** (properties / branches / featured slots meters), **Branch performance** mini-table, **Quick actions**.

Rhythm: 24px gutters, 12-col grid on a 1440 frame with a 248px sidebar. Content max width 1144.

---

## 6. Proposed component structure

| Layer | Components |
|---|---|
| **Primitives** | Icon (Phosphor instance), Avatar (img/initials · sm/md), Badge/Status chip (Draft, Published, Unpublished, Sold, Rented, New, Contacted, Interested, Closed), Divider |
| **Controls** | Button (Primary/Secondary/Ghost × sm/md × default/hover/disabled), Icon button, Segmented control, Select/Date range, Search field, Tabs |
| **Navigation** | Sidebar nav item (default/hover/active × expanded/collapsed), Sidebar group label, Workspace switcher, Topbar, Breadcrumb |
| **Data display** | KPI metric (with delta), Card shell (header + actions slot), Property row, Inquiry row, Usage meter, Chart legend item, Table header/cell |
| **Feedback** | Toast, Empty state, Skeleton, Confirm dialog, Limit-reached banner |

UX patterns applied (Mobbin-class references: Linear, Attio, Stripe, HubSpot, Zillow Premier Agent):
- Saved views + inline filters above dense tables. Table/grid toggle remembered per user.
- Kanban with count and value per column. Drag changes status, with undo toast.
- Multi-step form with a persistent step rail and live preview pane, plus autosave to Draft.
- Usage limits shown *before* they block. The blocking state is a modal with a direct upgrade path.
