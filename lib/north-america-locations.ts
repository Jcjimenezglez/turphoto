export type CuratedLocationSpot = {
  name: string;
  slug: string;
};

export type CuratedLocationNeighborhood = {
  name: string;
  slug: string;
  spots: CuratedLocationSpot[];
};

export type CuratedLocationCity = {
  countrySlug: "usa" | "canada";
  countryName: "USA" | "Canada";
  stateSlug: string;
  stateName: string;
  slug: string;
  name: string;
  neighborhoods: CuratedLocationNeighborhood[];
};

function spot(name: string, slug: string): CuratedLocationSpot {
  return { name, slug };
}

function neighborhood(
  name: string,
  slug: string,
  spots: CuratedLocationSpot[]
): CuratedLocationNeighborhood {
  return { name, slug, spots };
}

function city(
  countrySlug: "usa" | "canada",
  countryName: "USA" | "Canada",
  stateSlug: string,
  stateName: string,
  slug: string,
  name: string,
  neighborhoods: CuratedLocationNeighborhood[]
): CuratedLocationCity {
  return { countrySlug, countryName, stateSlug, stateName, slug, name, neighborhoods };
}

export const CURATED_NORTH_AMERICA_CITIES: CuratedLocationCity[] = [
  city("usa", "USA", "new-york", "New York", "new-york", "New York", [
    neighborhood("Brooklyn Waterfront", "brooklyn-waterfront", [
      spot("DUMBO Waterfront", "dumbo-waterfront"),
      spot("Brooklyn Bridge Park", "brooklyn-bridge-park"),
      spot("Pebble Beach View", "pebble-beach-view"),
    ]),
    neighborhood("Midtown Skyline", "midtown-skyline", [
      spot("Hudson Yards", "hudson-yards"),
      spot("Park Avenue", "park-avenue"),
      spot("Flatiron District", "flatiron-district"),
    ]),
    neighborhood("SoHo", "soho", [
      spot("SoHo Cast-Iron Streets", "soho-cast-iron-streets"),
      spot("West Broadway", "west-broadway"),
      spot("Mercer Street", "mercer-street"),
    ]),
  ]),
  city("usa", "USA", "california", "California", "los-angeles", "Los Angeles", [
    neighborhood("Beverly Hills", "beverly-hills", [
      spot("Rodeo Drive", "rodeo-drive"),
      spot("Beverly Gardens", "beverly-gardens"),
      spot("Sunset Boulevard", "sunset-boulevard"),
    ]),
    neighborhood("Santa Monica", "santa-monica", [
      spot("Ocean Avenue", "ocean-avenue"),
      spot("Palisades Park", "palisades-park"),
      spot("Santa Monica Pier Area", "santa-monica-pier-area"),
    ]),
    neighborhood("Downtown LA", "downtown-la", [
      spot("The Broad Area", "the-broad-area"),
      spot("Arts District", "arts-district"),
      spot("Grand Avenue", "grand-avenue"),
    ]),
  ]),
  city("usa", "USA", "nevada", "Nevada", "las-vegas", "Las Vegas", [
    neighborhood("The Strip", "the-strip", [
      spot("Las Vegas Boulevard", "las-vegas-boulevard"),
      spot("Bellagio District", "bellagio-district"),
      spot("Resort Corridor", "resort-corridor"),
    ]),
    neighborhood("Arts District", "arts-district", [
      spot("Main Street Arts Corridor", "main-street-arts-corridor"),
      spot("Downtown Murals", "downtown-murals"),
      spot("Brewery Row", "brewery-row"),
    ]),
    neighborhood("Red Rock Edge", "red-rock-edge", [
      spot("Red Rock Scenic Pullout", "red-rock-scenic-pullout"),
      spot("Desert Canyon Road", "desert-canyon-road"),
      spot("Summerlin Overlook", "summerlin-overlook"),
    ]),
  ]),
  city("usa", "USA", "california", "California", "san-francisco", "San Francisco", [
    neighborhood("Embarcadero", "embarcadero", [
      spot("Ferry Building Waterfront", "ferry-building-waterfront"),
      spot("Pier 14 View", "pier-14-view"),
      spot("Bay Bridge Promenade", "bay-bridge-promenade"),
    ]),
    neighborhood("Golden Gate Views", "golden-gate-views", [
      spot("Crissy Field", "crissy-field"),
      spot("Marina Green", "marina-green"),
      spot("Presidio Overlook", "presidio-overlook"),
    ]),
    neighborhood("Pacific Heights", "pacific-heights", [
      spot("Fillmore Hill Streets", "fillmore-hill-streets"),
      spot("Alta Plaza Area", "alta-plaza-area"),
      spot("Lyon Street Steps", "lyon-street-steps"),
    ]),
  ]),
  city("usa", "USA", "illinois", "Illinois", "chicago", "Chicago", [
    neighborhood("River North", "river-north", [
      spot("Chicago Riverwalk", "chicago-riverwalk"),
      spot("Wabash Canyon", "wabash-canyon"),
      spot("Merchandise Mart View", "merchandise-mart-view"),
    ]),
    neighborhood("Lakefront", "lakefront", [
      spot("North Avenue Beach Skyline", "north-avenue-beach-skyline"),
      spot("Museum Campus", "museum-campus"),
      spot("Lakeshore Drive", "lakeshore-drive"),
    ]),
    neighborhood("Fulton Market", "fulton-market", [
      spot("Fulton Market Streets", "fulton-market-streets"),
      spot("West Loop Warehouses", "west-loop-warehouses"),
      spot("Randolph Corridor", "randolph-corridor"),
    ]),
  ]),
  city("usa", "USA", "texas", "Texas", "dallas", "Dallas", [
    neighborhood("Uptown", "uptown", [
      spot("McKinney Avenue", "mckinney-avenue"),
      spot("Klyde Warren Park", "klyde-warren-park"),
      spot("Victory Park", "victory-park"),
    ]),
    neighborhood("Deep Ellum", "deep-ellum", [
      spot("Deep Ellum Murals", "deep-ellum-murals"),
      spot("Main Street Loft District", "main-street-loft-district"),
      spot("Good Latimer Corridor", "good-latimer-corridor"),
    ]),
    neighborhood("White Rock Lake", "white-rock-lake", [
      spot("White Rock Waterfront", "white-rock-waterfront"),
      spot("Lakeside Drive", "lakeside-drive"),
      spot("Sunset Bay", "sunset-bay"),
    ]),
  ]),
  city("usa", "USA", "texas", "Texas", "houston", "Houston", [
    neighborhood("Downtown Houston", "downtown-houston", [
      spot("Discovery Green", "discovery-green"),
      spot("Main Street Skyline", "main-street-skyline"),
      spot("Theater District", "theater-district"),
    ]),
    neighborhood("River Oaks", "river-oaks", [
      spot("River Oaks Boulevard", "river-oaks-boulevard"),
      spot("Uptown Galleria Edge", "uptown-galleria-edge"),
      spot("Highland Village", "highland-village"),
    ]),
    neighborhood("Buffalo Bayou", "buffalo-bayou", [
      spot("Buffalo Bayou Park", "buffalo-bayou-park"),
      spot("Sabine Promenade", "sabine-promenade"),
      spot("Allen Parkway", "allen-parkway"),
    ]),
  ]),
  city("usa", "USA", "georgia", "Georgia", "atlanta", "Atlanta", [
    neighborhood("Midtown", "midtown", [
      spot("Peachtree Street", "peachtree-street"),
      spot("Piedmont Park Edge", "piedmont-park-edge"),
      spot("Colony Square", "colony-square"),
    ]),
    neighborhood("Buckhead", "buckhead", [
      spot("Buckhead Village", "buckhead-village"),
      spot("West Paces Ferry", "west-paces-ferry"),
      spot("Lenox District", "lenox-district"),
    ]),
    neighborhood("Atlanta BeltLine", "atlanta-beltline", [
      spot("Eastside Trail", "eastside-trail"),
      spot("Old Fourth Ward", "old-fourth-ward"),
      spot("Krog Street Tunnel Area", "krog-street-tunnel-area"),
    ]),
  ]),
  city("usa", "USA", "florida", "Florida", "orlando", "Orlando", [
    neighborhood("Lake Eola", "lake-eola", [
      spot("Lake Eola Promenade", "lake-eola-promenade"),
      spot("Downtown Lakeview", "downtown-lakeview"),
      spot("Central Boulevard", "central-boulevard"),
    ]),
    neighborhood("Winter Park", "winter-park", [
      spot("Park Avenue Winter Park", "park-avenue-winter-park"),
      spot("Rollins Lakeside", "rollins-lakeside"),
      spot("Scenic Boat Canal", "scenic-boat-canal"),
    ]),
    neighborhood("International Drive", "international-drive", [
      spot("Convention District", "convention-district"),
      spot("Palm Parkway", "palm-parkway"),
      spot("Universal Boulevard", "universal-boulevard"),
    ]),
  ]),
  city("usa", "USA", "washington", "Washington", "seattle", "Seattle", [
    neighborhood("South Lake Union", "south-lake-union", [
      spot("Lake Union Waterfront", "lake-union-waterfront"),
      spot("Westlake Avenue", "westlake-avenue"),
      spot("Denny Park Edge", "denny-park-edge"),
    ]),
    neighborhood("Pike Place Waterfront", "pike-place-waterfront", [
      spot("Alaskan Way", "alaskan-way"),
      spot("Pike Place Overlook", "pike-place-overlook"),
      spot("Seattle Great Wheel Area", "seattle-great-wheel-area"),
    ]),
    neighborhood("Kerry Park Views", "kerry-park-views", [
      spot("Queen Anne Skyline", "queen-anne-skyline"),
      spot("Highland Drive Overlook", "highland-drive-overlook"),
      spot("Lakeview Boulevard", "lakeview-boulevard"),
    ]),
  ]),
  city("usa", "USA", "california", "California", "san-diego", "San Diego", [
    neighborhood("La Jolla", "la-jolla", [
      spot("Coast Boulevard", "coast-boulevard"),
      spot("La Jolla Cove Edge", "la-jolla-cove-edge"),
      spot("Mount Soledad View", "mount-soledad-view"),
    ]),
    neighborhood("Gaslamp Quarter", "gaslamp-quarter", [
      spot("Fifth Avenue", "fifth-avenue"),
      spot("Historic Gaslamp Blocks", "historic-gaslamp-blocks"),
      spot("Convention Center Edge", "convention-center-edge"),
    ]),
    neighborhood("Harbor Island", "harbor-island", [
      spot("Harbor Island Marina", "harbor-island-marina"),
      spot("Shelter Island Drive", "shelter-island-drive"),
      spot("Downtown Bay View", "downtown-bay-view"),
    ]),
  ]),
  city("canada", "Canada", "ontario", "Ontario", "toronto", "Toronto", [
    neighborhood("Distillery District", "distillery-district", [
      spot("Stone Lane District", "stone-lane-district"),
      spot("Parliament Street Edge", "parliament-street-edge"),
      spot("Brick Courtyard", "brick-courtyard"),
    ]),
    neighborhood("Yorkville", "yorkville", [
      spot("Bloor Luxury Row", "bloor-luxury-row"),
      spot("Hazelton Lanes", "hazelton-lanes"),
      spot("Cumberland Street", "cumberland-street"),
    ]),
    neighborhood("Toronto Waterfront", "toronto-waterfront", [
      spot("Harbourfront Promenade", "harbourfront-promenade"),
      spot("Queens Quay", "queens-quay"),
      spot("Polson Pier View", "polson-pier-view"),
    ]),
  ]),
  city("canada", "Canada", "british-columbia", "British Columbia", "vancouver", "Vancouver", [
    neighborhood("Coal Harbour", "coal-harbour", [
      spot("Coal Harbour Seawall", "coal-harbour-seawall"),
      spot("Canada Place Edge", "canada-place-edge"),
      spot("Burrard Marina", "burrard-marina"),
    ]),
    neighborhood("Gastown", "gastown", [
      spot("Water Street", "water-street"),
      spot("Maple Tree Square", "maple-tree-square"),
      spot("Brick Heritage Blocks", "brick-heritage-blocks"),
    ]),
    neighborhood("Stanley Park Edge", "stanley-park-edge", [
      spot("Stanley Park Seawall", "stanley-park-seawall"),
      spot("Prospect Point Road", "prospect-point-road"),
      spot("Lost Lagoon Drive", "lost-lagoon-drive"),
    ]),
  ]),
  city("canada", "Canada", "quebec", "Quebec", "montreal", "Montreal", [
    neighborhood("Old Montreal", "old-montreal", [
      spot("Place Jacques-Cartier", "place-jacques-cartier"),
      spot("Old Port Quays", "old-port-quays"),
      spot("Rue Saint-Paul", "rue-saint-paul"),
    ]),
    neighborhood("Mount Royal Edge", "mount-royal-edge", [
      spot("Mount Royal Lookout Road", "mount-royal-lookout-road"),
      spot("Beaver Lake Loop", "beaver-lake-loop"),
      spot("Camilien-Houde Drive", "camilien-houde-drive"),
    ]),
    neighborhood("Griffintown", "griffintown", [
      spot("Lachine Canal", "lachine-canal"),
      spot("Industrial Loft Blocks", "industrial-loft-blocks"),
      spot("Peel Basin View", "peel-basin-view"),
    ]),
  ]),
  city("canada", "Canada", "alberta", "Alberta", "calgary", "Calgary", [
    neighborhood("Downtown Calgary", "downtown-calgary", [
      spot("Stephen Avenue", "stephen-avenue"),
      spot("Calgary Tower District", "calgary-tower-district"),
      spot("East Core Skyline", "east-core-skyline"),
    ]),
    neighborhood("Prince's Island", "princes-island", [
      spot("Bow River Promenade", "bow-river-promenade"),
      spot("Prince's Island Bridge", "princes-island-bridge"),
      spot("Eau Claire Waterfront", "eau-claire-waterfront"),
    ]),
    neighborhood("East Village", "east-village", [
      spot("Riverfront Avenue", "riverfront-avenue"),
      spot("Studio Bell District", "studio-bell-district"),
      spot("St Patrick's Island Edge", "st-patricks-island-edge"),
    ]),
  ]),
  city("canada", "Canada", "ontario", "Ontario", "ottawa", "Ottawa", [
    neighborhood("ByWard Market", "byward-market", [
      spot("York Street Market", "york-street-market"),
      spot("Sussex Drive", "sussex-drive"),
      spot("Market Brick Blocks", "market-brick-blocks"),
    ]),
    neighborhood("Rideau Canal", "rideau-canal", [
      spot("Canal Promenade", "canal-promenade"),
      spot("Dow's Lake Edge", "dows-lake-edge"),
      spot("Rideau Locks View", "rideau-locks-view"),
    ]),
    neighborhood("Parliament Waterfront", "parliament-waterfront", [
      spot("Wellington Street", "wellington-street"),
      spot("Ottawa River Parkway", "ottawa-river-parkway"),
      spot("Major's Hill Park", "majors-hill-park"),
    ]),
  ]),
  city("canada", "Canada", "alberta", "Alberta", "edmonton", "Edmonton", [
    neighborhood("ICE District", "ice-district", [
      spot("ICE District Plaza", "ice-district-plaza"),
      spot("104 Street", "104-street"),
      spot("Downtown Arena Blocks", "downtown-arena-blocks"),
    ]),
    neighborhood("River Valley", "river-valley", [
      spot("Saskatchewan Drive", "saskatchewan-drive"),
      spot("Walterdale Bridge", "walterdale-bridge"),
      spot("Victoria Promenade", "victoria-promenade"),
    ]),
    neighborhood("Old Strathcona", "old-strathcona", [
      spot("Whyte Avenue", "whyte-avenue"),
      spot("Heritage Brick Blocks", "heritage-brick-blocks"),
      spot("Mill Creek Ravine Edge", "mill-creek-ravine-edge"),
    ]),
  ]),
];
