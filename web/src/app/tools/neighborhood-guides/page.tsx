import type { Metadata } from "next";
import { NeighborhoodGuides } from "@/features/site/tools/NeighborhoodGuides";

export const metadata: Metadata = { title: "Neighborhood Guides — Findvia", description: "Explore neighborhoods in the cities where Findvia agencies list homes." };

export default function NeighborhoodGuidesPage() {
  return <NeighborhoodGuides />;
}
