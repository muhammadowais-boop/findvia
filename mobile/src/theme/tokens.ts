import { Easing, type TextStyle } from "react-native";

/**
 * Findvia mobile design tokens — the single source for colour, type, spacing, radius, elevation and motion.
 * Mirrors web/src/app/globals.css where a web token exists (see .claude/skills/findvia-mobile-design/SKILL.md).
 * Screens never hard-code these values.
 */
export const color = {
  // Brand
  ink: "#191B23",
  graphite: "#23252E",
  mustard: "#DAA21F",
  mustardDeep: "#9C7414",
  mustardSoft: "#F8ECCB",
  mustardLine: "#F2DDA6",
  champagne: "#E8D5A6",
  champagneSoft: "#F3E8CC",
  ivory: "#F8F5ED",
  cream: "#F1EBDD",
  // Surfaces
  white: "#FFFFFF",
  surface: "#FFFFFF",
  background: "#F8F8F9",
  canvas: "#F4F4F5",
  cool: "#E8E8EA",
  track: "#E8E8EA",
  // Text
  textBody: "#3A3B42",
  textSecondary: "#6F7076",
  textMuted: "#85858A",
  // Lines
  line: "#E0E0E3",
  lineSoft: "#EDEDEF",
  scrim: "rgba(25,27,35,0.42)",
  // Semantic (status + neighbourhood insights)
  success: "#3E8E5E",
  sage: "#548064",
  sageSoft: "#EAF3E8",
  gold: "#B38B27",
  goldSoft: "#F7F0DC",
  terracotta: "#B77E65",
  terracottaSoft: "#F5EAE5",
} as const;

/** Gradients (only where they carry meaning: AI, lifestyle band, profile head, photo fades). */
export const gradient = {
  champagne: ["#F3E8CC", "#FBF7EE", "#FFFFFF"],
  band: ["#FFFFFF", "#F5EFE1", "#FFFFFF"],
  photoBottom: ["rgba(25,27,35,0)", "rgba(25,27,35,0.8)"],
} as const;

/** Corner radius. Photo cards keep the website's 24px so cards match across platforms. */
export const radius = {
  control: 8,
  input: 12,
  tile: 12,
  card: 16,
  photo: 24,
  sheet: 24,
  full: 999,
} as const;

/** 4px spacing scale. */
export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  "3xl": 32,
  "4xl": 40,
  screen: 20,
  section: 32,
} as const;

export const font = {
  regular: "Geist_400Regular",
  medium: "Geist_500Medium",
  semibold: "Geist_600SemiBold",
} as const;

/** Typography scale (Geist). Use through <Text variant>, never raw font sizes. */
export const type = {
  display: { fontFamily: font.medium, fontSize: 32, lineHeight: 38, letterSpacing: -0.9 },
  screen: { fontFamily: font.semibold, fontSize: 26, lineHeight: 32, letterSpacing: -0.6 },
  section: { fontFamily: font.medium, fontSize: 22, lineHeight: 28, letterSpacing: -0.4 },
  cardTitle: { fontFamily: font.medium, fontSize: 18, lineHeight: 24, letterSpacing: -0.25 },
  bodyLarge: { fontFamily: font.regular, fontSize: 16, lineHeight: 24 },
  body: { fontFamily: font.regular, fontSize: 14, lineHeight: 20 },
  button: { fontFamily: font.medium, fontSize: 15, lineHeight: 20 },
  label: { fontFamily: font.medium, fontSize: 13, lineHeight: 18 },
  caption: { fontFamily: font.regular, fontSize: 12, lineHeight: 16 },
  price: { fontFamily: font.semibold, fontSize: 26, lineHeight: 32, letterSpacing: -0.5 },
  cardPrice: { fontFamily: font.medium, fontSize: 20, lineHeight: 26, letterSpacing: -0.3 },
} satisfies Record<string, TextStyle>;

export type TypeVariant = keyof typeof type;

/** Icon sizes (Iconsax). */
export const icon = { nav: 24, standard: 24, action: 20, meta: 16 } as const;

/** Touch targets. */
export const touch = { min: 44, comfortable: 48 } as const;

export const motion = {
  /** Press feedback, favourites */
  press: 160,
  /** Tabs, chips, small transitions */
  component: 240,
  /** Bottom sheets, larger transitions */
  sheet: 340,
  fade: 300,
  slow: 520,
  ease: Easing.bezier(0.22, 1, 0.36, 1),
} as const;

export const shadow = {
  card: { shadowColor: "#191B23", shadowOpacity: 0.07, shadowRadius: 14, shadowOffset: { width: 0, height: 8 }, elevation: 2 },
  float: { shadowColor: "#191B23", shadowOpacity: 0.14, shadowRadius: 20, shadowOffset: { width: 0, height: 10 }, elevation: 6 },
} as const;
