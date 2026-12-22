import type { Metadata } from "next";
import { ConstructionCost } from "@/features/site/tools/ConstructionCost";

export const metadata: Metadata = { title: "Construction Cost Calculator — Findvia", description: "Estimate what it costs to build a home in major US cities." };

export default function ConstructionCostPage() {
  return <ConstructionCost />;
}
