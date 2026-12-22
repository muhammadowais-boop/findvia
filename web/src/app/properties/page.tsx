import { Suspense } from "react";
import type { Metadata } from "next";
import { BrowsePage } from "@/features/site/browse/BrowsePage";

export const metadata: Metadata = {
  title: "Explore properties — Findvia",
  description: "Browse homes for sale and rent across the US, with filters and a live map.",
};

export default function PropertiesPage() {
  return (
    <Suspense>
      <BrowsePage />
    </Suspense>
  );
}
