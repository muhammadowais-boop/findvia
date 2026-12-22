import type { Metadata } from "next";
import { ToolsHub } from "@/features/site/tools/ToolsHub";

export const metadata: Metadata = { title: "Tools — Findvia", description: "Mortgage calculator, construction cost calculator, area converter and neighborhood guides." };

export default function ToolsPage() {
  return <ToolsHub />;
}
