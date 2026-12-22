/**
 * Lifestyle categories for the landing page "Explore by lifestyle" section.
 * `places` are neighborhood names matched against listing locations, so the counts come
 * straight from the live marketplace listings. Photos: Unsplash (ids below).
 */
import { marketListings } from "./marketplace";

export type Lifestyle = {
  id: string;
  title: string;
  blurb: string;
  /** Short place caption shown on the photo. */
  caption: string;
  photo: string;
  places: string[];
};

export const lifestyles: Lifestyle[] = [
  {
    id: "suburban",
    title: "Suburban Living",
    blurb: "More space, more comfort, more possibilities.",
    caption: "Westlake Hills, TX",
    photo: "1757840998335-3188f8d37627",
    places: ["Westlake Hills", "Barton Creek", "Bel Air", "Noe Valley", "Bernal Heights", "Playa Vista", "Inman Park"],
  },
  {
    id: "city",
    title: "City Living",
    blurb: "Live closer to everything you love.",
    caption: "Rincon Hill, SF",
    photo: "1779955518990-48bafc8df0e4",
    places: ["Financial District", "SoMa", "Rincon Hill", "Pacific Heights", "Rainey Street", "Upper West Side", "Wicker Park"],
  },
  {
    id: "coastal",
    title: "Coastal Living",
    blurb: "A slower pace with a better view.",
    caption: "Brickell, Miami",
    photo: "1758716768666-2692b302a5e7",
    places: ["Ocean Park", "Marina del Rey", "Venice", "Brickell", "Coconut Grove", "Las Olas", "Sea Cliff"],
  },
  {
    id: "historic",
    title: "Historic Townhouses",
    blurb: "Character homes on tree-lined streets.",
    caption: "West Village, NYC",
    photo: "1753078403803-7f32bcbec3ff",
    places: ["Upper West Side", "Wicker Park", "Inman Park", "Noe Valley", "Pacific Heights", "Bernal Heights"],
  },
  {
    id: "hill-country",
    title: "Hill Country Retreats",
    blurb: "Room to breathe, minutes from downtown.",
    caption: "Austin, TX",
    photo: "1760129745103-91c4022ed5fb",
    places: ["Westlake Hills", "Barton Creek", "Bel Air", "Sea Cliff"],
  },
];

export const inLifestyle = (l: Lifestyle, location: string) => l.places.some((p) => location.startsWith(p));
export const lifestyleCount = (l: Lifestyle) => marketListings.filter((p) => inLifestyle(l, p.location)).length;
