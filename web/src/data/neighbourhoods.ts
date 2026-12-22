/**
 * Neighborhood context for each listing's community (keyed by `Property.location`).
 * Scores are 0–10 and indicative — Findvia agent insights, not a third-party index.
 *   walk: errands on foot · transit: rail / subway / bus · family: schools, parks, clinics
 *   quiet: low traffic and noise · essentials: groceries, cafés, pharmacies nearby
 */
export type Neighbourhood = {
  about: string;
  scores: { walk: number; transit: number; family: number; quiet: number; essentials: number };
};

export const neighbourhoods: Record<string, Neighbourhood> = {
  "Bel Air, Los Angeles": {
    about: "A gated hillside enclave north of Sunset Boulevard, known for large estates, canyon views and the Bel-Air Country Club. Streets are winding and private; UCLA, Westwood and Beverly Hills are a short drive away. ZIP 90077.",
    scores: { walk: 1.8, transit: 1.4, family: 7.6, quiet: 9.5, essentials: 3.9 },
  },
  "Marina del Rey, Los Angeles": {
    about: "A waterfront community built around the largest man-made small-craft harbor in the US, with a boardwalk, bike path and Mother's Beach. Venice and Playa Vista are next door, and LAX is ten minutes away. ZIP 90292.",
    scores: { walk: 7.4, transit: 4.8, family: 6.9, quiet: 6.1, essentials: 8.2 },
  },
  "Noe Valley, San Francisco": {
    about: "A sunny, family-oriented neighborhood of Victorian homes, with independent shops and cafés along 24th Street. The J-Church streetcar runs to downtown, and Dolores Park is a short walk north. ZIP 94114.",
    scores: { walk: 9.1, transit: 7.8, family: 8.9, quiet: 7.2, essentials: 9.0 },
  },
  "Pacific Heights, San Francisco": {
    about: "One of the city's most prestigious addresses, with grand homes along the ridge overlooking the Bay and the Golden Gate. Fillmore Street's boutiques and restaurants are steps away, and Lafayette and Alta Plaza parks anchor the area. ZIP 94115.",
    scores: { walk: 9.3, transit: 7.6, family: 8.1, quiet: 7.4, essentials: 9.2 },
  },
  "Financial District, San Francisco": {
    about: "The city's business core around Montgomery Street, steps from the Ferry Building and the Embarcadero. Every BART and Muni Metro line meets here, with busy weekdays and quieter evenings. ZIP 94111.",
    scores: { walk: 9.8, transit: 10, family: 4.2, quiet: 3.4, essentials: 9.4 },
  },
  "Ocean Park, Santa Monica": {
    about: "A relaxed beach neighborhood in south Santa Monica, with Main Street's cafés and the beach path a few blocks away. The Metro E Line and the 10 freeway connect it to the rest of Los Angeles. ZIP 90405.",
    scores: { walk: 8.6, transit: 6.4, family: 7.8, quiet: 6.6, essentials: 8.8 },
  },
  "Venice, Los Angeles": {
    about: "Venice's walk streets and canals sit between the boardwalk and Abbot Kinney Boulevard, a mix of design-led homes, galleries and restaurants. Lively near the beach, calmer on the canals. ZIP 90291.",
    scores: { walk: 8.9, transit: 5.6, family: 6.4, quiet: 4.8, essentials: 8.7 },
  },
  "Rainey Street, Austin": {
    about: "A former bungalow street turned high-rise district on Lady Bird Lake, with the hike-and-bike trail on the doorstep and Downtown and the convention center a short walk away. Busy on weekend nights. ZIP 78701.",
    scores: { walk: 9.0, transit: 6.8, family: 5.1, quiet: 3.6, essentials: 8.6 },
  },
  "Westlake Hills, Austin": {
    about: "A hilly, wooded suburb west of downtown across Lake Austin, prized for the highly rated Eanes ISD schools. Large lots and quiet streets, with shopping along Bee Cave Road. ZIP 78746.",
    scores: { walk: 2.9, transit: 1.8, family: 9.6, quiet: 9.0, essentials: 6.1 },
  },
  "Brickell, Miami": {
    about: "Miami's financial district on Biscayne Bay, a dense waterfront of towers with Brickell City Centre, the Metromover and restaurants on every block. Downtown and Key Biscayne are minutes away. ZIP 33131.",
    scores: { walk: 9.3, transit: 8.4, family: 5.6, quiet: 3.8, essentials: 9.5 },
  },
  "Sea Cliff, San Francisco": {
    about: "A secluded clifftop neighborhood above China Beach and Baker Beach, with Golden Gate views and some of the city's largest homes. Lands End trails and the Presidio are on the doorstep. ZIP 94121.",
    scores: { walk: 5.2, transit: 4.6, family: 7.9, quiet: 9.3, essentials: 5.4 },
  },
  "Bernal Heights, San Francisco": {
    about: "A close-knit hilltop neighborhood with Bernal Heights Park at its summit and Cortland Avenue's shops and cafés below. Easy access to the 101 and 280 freeways and the 24th Street BART station. ZIP 94110.",
    scores: { walk: 8.2, transit: 7.1, family: 8.4, quiet: 7.6, essentials: 8.0 },
  },
  "Barton Creek, Austin": {
    about: "A gated country-club community in the Hill Country southwest of downtown, built around four championship golf courses and the Barton Creek Greenbelt. Car-oriented and very quiet. ZIP 78735.",
    scores: { walk: 1.6, transit: 1.2, family: 8.6, quiet: 9.4, essentials: 4.8 },
  },
  "Las Olas, Fort Lauderdale": {
    about: "Fort Lauderdale's main boulevard of galleries, restaurants and boutiques, lined by the Intracoastal canals known as the Venice of America. The beach is a short drive east. ZIP 33301.",
    scores: { walk: 8.4, transit: 5.2, family: 6.8, quiet: 5.9, essentials: 8.3 },
  },
  "SoMa, San Francisco": {
    about: "South of Market blends converted warehouses, tech offices and new residential towers, with Oracle Park, SFMOMA and Yerba Buena Gardens nearby. Excellent transit and a lively, urban feel. ZIP 94107.",
    scores: { walk: 9.4, transit: 9.6, family: 4.8, quiet: 3.2, essentials: 9.1 },
  },
  "Playa Vista, Los Angeles": {
    about: "A master-planned community on the Westside with parks on almost every block, a central town square and tech campuses. Close to the beach, Marina del Rey and LAX. ZIP 90094.",
    scores: { walk: 7.2, transit: 4.9, family: 9.1, quiet: 7.8, essentials: 7.9 },
  },
  "Coconut Grove, Miami": {
    about: "Miami's oldest neighborhood, shaded by banyan trees along Biscayne Bay, with marinas, bayfront parks and a walkable village center. Top private schools and the Metrorail are nearby. ZIP 33133.",
    scores: { walk: 8.0, transit: 6.3, family: 8.7, quiet: 7.4, essentials: 8.4 },
  },
  "Rincon Hill, San Francisco": {
    about: "A cluster of high-rise residences at the foot of the Bay Bridge, steps from the Embarcadero, the Salesforce Transit Center and the Financial District. ZIP 94105.",
    scores: { walk: 9.5, transit: 9.4, family: 5.0, quiet: 4.9, essentials: 8.9 },
  },
  "Wicker Park, Chicago": {
    about: "A lively Near Northwest Side neighborhood of greystones and Victorian row homes around the Milwaukee–Damen–North triangle, with independent shops, the 606 trail and the Blue Line to the Loop. ZIP 60622.",
    scores: { walk: 9.2, transit: 8.6, family: 6.8, quiet: 5.4, essentials: 9.0 },
  },
  "Inman Park, Atlanta": {
    about: "Atlanta's first planned suburb, known for Victorian homes under a tall tree canopy, the BeltLine Eastside Trail and the restaurants of Krog Street Market. ZIP 30307.",
    scores: { walk: 8.4, transit: 6.2, family: 8.0, quiet: 7.1, essentials: 8.2 },
  },
  "Upper West Side, New York": {
    about: "A classic residential neighborhood between Central Park and Riverside Park, with prewar buildings, Lincoln Center and the 1, 2 and 3 subway lines along Broadway. ZIP 10025.",
    scores: { walk: 9.6, transit: 9.5, family: 8.6, quiet: 6.4, essentials: 9.6 },
  },
  "West Chelsea, New York": {
    about: "A gallery district on the Hudson, threaded by the High Line, with new condominiums, Hudson Yards to the north and Chelsea Market a few blocks south. ZIP 10001.",
    scores: { walk: 9.5, transit: 8.4, family: 6.0, quiet: 5.2, essentials: 9.1 },
  },
  "McCormick Ranch, Scottsdale": {
    about: "A master-planned Scottsdale community of lakes, greenbelts and bike paths, with McDowell Mountain views and Old Town a short drive south. ZIP 85258.",
    scores: { walk: 4.2, transit: 2.4, family: 9.0, quiet: 8.6, essentials: 6.8 },
  },
};

export const fallbackNeighbourhood: Neighbourhood = {
  about: "Neighborhood insights for this community will be added by the listing agent.",
  scores: { walk: 5, transit: 5, family: 5, quiet: 5, essentials: 5 },
};
