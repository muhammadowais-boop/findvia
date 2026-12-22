import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { listingById, marketListings } from "@/data/marketplace";
import { PropertyDetails } from "@/features/site/details/PropertyDetails";

export function generateStaticParams() {
  return marketListings.filter((p) => p.status === "Published").map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const p = listingById((await params).id);
  return { title: p ? `${p.name} — ${p.location} · Findvia` : "Property — Findvia" };
}

export default async function PropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = listingById(id);
  // Only published, available homes are shown to customers.
  if (!p || p.status !== "Published") notFound();
  return <PropertyDetails id={id} />;
}
