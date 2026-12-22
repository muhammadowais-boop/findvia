import { ListingsByRegion } from "./ListingsByRegion";

/** Right-hand column beside Recent inquiries — listings by region donut. */
export function PlanUsage() {
  return (
    <div className="col-span-12 flex flex-col md:col-span-6 xl:col-span-4">
      <ListingsByRegion />
    </div>
  );
}
