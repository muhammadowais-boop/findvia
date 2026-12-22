import { Buildings2, Card, Chart2, Element3, MessageText1, Profile2User, Setting2, Shop } from "iconsax-react";

export type NavKey =
  | "dashboard"
  | "analytics"
  | "properties"
  | "branches"
  | "inquiries"
  | "customers"
  | "subscription"
  | "settings";

export type NavItem = { key: NavKey; label: string; icon: typeof Element3; count?: number };

/** Branch management stays available (via the agency switcher) but is no longer a sidebar item. */
export const branchesItem: NavItem = { key: "branches", label: "Branches", icon: Shop };

export const navGroups: { label: string; items: NavItem[] }[] = [
  {
    label: "Overview",
    items: [
      { key: "dashboard", label: "Dashboard", icon: Element3 },
      { key: "analytics", label: "Analytics", icon: Chart2 },
    ],
  },
  {
    label: "Inventory",
    items: [
      { key: "properties", label: "Properties", icon: Buildings2, count: 148 },
    ],
  },
  {
    label: "Clients",
    items: [
      { key: "inquiries", label: "Inquiries", icon: MessageText1, count: 9 },
      { key: "customers", label: "Customers", icon: Profile2User },
    ],
  },
  {
    label: "Account",
    items: [
      { key: "subscription", label: "Subscription", icon: Card },
      { key: "settings", label: "Settings", icon: Setting2 },
    ],
  },
];
