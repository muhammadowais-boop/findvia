import { Suspense } from "react";
import type { Metadata } from "next";
import { MortgageCalculator } from "@/features/site/tools/MortgageCalculator";

export const metadata: Metadata = { title: "Mortgage Calculator — Findvia", description: "Estimate your monthly mortgage payment with taxes, insurance and HOA fees." };

export default function MortgagePage() {
  return (
    <Suspense>
      <MortgageCalculator />
    </Suspense>
  );
}
