import type { Metadata } from "next";
import { AreaConverter } from "@/features/site/tools/AreaConverter";

export const metadata: Metadata = { title: "Area Unit Converter — Findvia", description: "Convert square feet, square meters, acres, hectares and more." };

export default function AreaConverterPage() {
  return <AreaConverter />;
}
