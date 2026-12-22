import type { Metadata } from "next";
import { LandingPage } from "@/features/site/LandingPage";

export const metadata: Metadata = {
  title: "Findvia — Homes for sale and rent across the US",
  description: "Search houses, condos and rentals in California, Texas, Florida and beyond, with local agents and AI search.",
};

export default function HomePage() {
  return <LandingPage />;
}
