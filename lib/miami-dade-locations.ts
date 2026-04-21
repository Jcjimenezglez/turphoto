/**
 * Miami-Dade County locations: multi-city structure.
 * URL pattern: /usa/[city]/[neighborhood]/[spot]
 * Examples: /usa/miami/wynwood/wynwood-walls, /usa/miami-beach/south-beach/ocean-drive
 */

import { MIAMI_NEIGHBORHOODS } from "./miami-locations";

export type MiamiDadeSpot = {
  name: string;
  slug: string;
};

export type MiamiDadeNeighborhood = {
  name: string;
  slug: string;
  spots: MiamiDadeSpot[];
};

export type MiamiDadeCity = {
  slug: string;
  name: string;
  neighborhoods: MiamiDadeNeighborhood[];
};

function spot(name: string, slug: string): MiamiDadeSpot {
  return { name, slug };
}

function neighborhood(name: string, slug: string, spots: MiamiDadeSpot[]): MiamiDadeNeighborhood {
  return { name, slug, spots };
}

function city(slug: string, name: string, neighborhoods: MiamiDadeNeighborhood[]): MiamiDadeCity {
  return { slug, name, neighborhoods };
}

// Miami Beach: South Beach, Mid-Beach, North Beach (separate city from Miami)
const MIAMI_BEACH_NEIGHBORHOODS: MiamiDadeNeighborhood[] = [
  neighborhood("South Beach", "south-beach", [
    spot("Ocean Drive", "ocean-drive"),
    spot("Lummus Park Beachfront", "lummus-park"),
    spot("Lincoln Road", "lincoln-road"),
    spot("Espanola Way", "espanola-way"),
    spot("South of Fifth", "south-of-fifth"),
    spot("Art Deco Historic District", "art-deco-historic-district"),
  ]),
  neighborhood("Mid-Beach", "mid-beach", [
    spot("Collins Avenue Waterfront", "collins-avenue-waterfront"),
    spot("Fontainebleau Hotel Area", "fontainebleau-hotel-area"),
    spot("Eden Roc & Faena", "eden-roc-faena"),
    spot("Collins Waterfront Architectural District", "collins-waterfront-architectural-district"),
  ]),
  neighborhood("North Beach", "north-beach", [
    spot("North Beach Oceanside Park", "north-beach-oceanside-park"),
    spot("Miami Beach Bandshell", "miami-beach-bandshell"),
    spot("North Beach Boardwalk", "miami-beach-boardwalk"),
    spot("Surfside Border Area", "surfside-border-area"),
  ]),
];

// Coral Gables
const CORAL_GABLES_NEIGHBORHOODS: MiamiDadeNeighborhood[] = [
  neighborhood("Miracle Mile", "miracle-mile", [
    spot("Miracle Mile Shops & Cafes", "miracle-mile-shops-cafes"),
    spot("Actors' Playhouse (Miracle Theatre)", "actors-playhouse-miracle-theatre"),
    spot("Colonnade Building", "colonade-building"),
  ]),
  neighborhood("Old Cutler Road", "old-cutler-road", [
    spot("Old Cutler Road Canopy", "old-cutler-road-canopy"),
    spot("Banyan Tunnel", "old-cutler-banyan-tunnel"),
    spot("Matheson Hammock Approach", "matheson-hammock-approach"),
  ]),
  neighborhood("Downtown Coral Gables", "downtown-coral-gables", [
    spot("Coral Gables City Hall", "coral-gables-city-hall"),
    spot("Village of Merrick Park", "village-of-merrick-park"),
    spot("Gables Corridor", "gables-corridor"),
  ]),
  neighborhood("Gables Estates", "gables-estates", [
    spot("Waterfront Mansions", "gables-estates-waterfront"),
    spot("Biltmore Hotel Area", "biltmore-hotel-area"),
  ]),
];

// Miami: current neighborhoods + Key Biscayne and Rickenbacker (bridge to Key Biscayne)
// Exclude any that geographically belong to Miami Beach - those are in MIAMI_BEACH_NEIGHBORHOODS
const MIAMI_NEIGHBORHOODS_EXTENDED: MiamiDadeNeighborhood[] = [
  ...MIAMI_NEIGHBORHOODS,
  neighborhood("Key Biscayne", "key-biscayne", [
    spot("Bill Baggs Cape Florida State Park", "bill-baggs-lighthouse"),
    spot("Crandon Park", "crandon-park"),
    spot("Key Biscayne Village", "key-biscayne-village"),
    spot("Marina & Waterfront", "key-biscayne-marina"),
  ]),
  neighborhood("Rickenbacker Causeway", "rickenbacker-causeway", [
    spot("Rickenbacker Causeway Bridge", "rickenbacker-bridge"),
    spot("Hobie Beach", "hobie-beach"),
    spot("Virginia Key Overlook", "virginia-key-overlook"),
  ]),
];

// Other cities: minimal structure for pSEO (1-2 neighborhoods per city)
// Can be expanded later with research
const AVENTURA_NEIGHBORHOODS: MiamiDadeNeighborhood[] = [
  neighborhood("Aventura Mall Area", "aventura-mall-area", [
    spot("Aventura Mall", "aventura-mall"),
    spot("Waterways", "aventura-waterways"),
  ]),
];

const DORAL_NEIGHBORHOODS: MiamiDadeNeighborhood[] = [
  neighborhood("Downtown Doral", "downtown-doral", [
    spot("Doral Central Park", "doral-central-park"),
    spot("Doral Boulevard", "doral-boulevard"),
  ]),
];

const FLORIDA_CITY_NEIGHBORHOODS: MiamiDadeNeighborhood[] = [
  neighborhood("Florida City Downtown", "florida-city-downtown", [
    spot("Historic Downtown", "florida-city-historic-downtown"),
  ]),
];

const HIALEAH_NEIGHBORHOODS: MiamiDadeNeighborhood[] = [
  neighborhood("Downtown Hialeah", "downtown-hialeah", [
    spot("Hialeah Park", "hialeah-park"),
    spot("Palm Springs North", "palm-springs-north"),
  ]),
];

const HIALEAH_GARDENS_NEIGHBORHOODS: MiamiDadeNeighborhood[] = [
  neighborhood("Hialeah Gardens", "hialeah-gardens", [
    spot("Amelia Earhart Park Area", "amelia-earhart-park-area"),
  ]),
];

const HOMESTEAD_NEIGHBORHOODS: MiamiDadeNeighborhood[] = [
  neighborhood("Downtown Homestead", "downtown-homestead", [
    spot("Historic Homestead", "historic-homestead"),
    spot("Redland Area", "redland-area"),
  ]),
];

const MIAMI_GARDENS_NEIGHBORHOODS: MiamiDadeNeighborhood[] = [
  neighborhood("Miami Gardens", "miami-gardens", [
    spot("Hard Rock Stadium Area", "hard-rock-stadium-area"),
    spot("Carolina Square", "carolina-square"),
  ]),
];

const MIAMI_SPRINGS_NEIGHBORHOODS: MiamiDadeNeighborhood[] = [
  neighborhood("Miami Springs", "miami-springs", [
    spot("Miami Springs Historic District", "miami-springs-historic-district"),
  ]),
];

const NORTH_MIAMI_NEIGHBORHOODS: MiamiDadeNeighborhood[] = [
  neighborhood("Downtown North Miami", "downtown-north-miami", [
    spot("MOCA North Miami", "moca-north-miami"),
    spot("Arch Creek Area", "arch-creek-area"),
  ]),
];

const NORTH_MIAMI_BEACH_NEIGHBORHOODS: MiamiDadeNeighborhood[] = [
  neighborhood("North Miami Beach", "north-miami-beach", [
    spot("Greynolds Park Area", "greynolds-park-area"),
  ]),
];

const NORTH_BAY_VILLAGE_NEIGHBORHOODS: MiamiDadeNeighborhood[] = [
  neighborhood("North Bay Village", "north-bay-village", [
    spot("Bayshore Drive", "north-bay-village-bayshore"),
  ]),
];

const OPA_LOCKA_NEIGHBORHOODS: MiamiDadeNeighborhood[] = [
  neighborhood("Opa-locka", "opa-locka", [
    spot("Opa-locka Historic District", "opa-locka-historic-district"),
  ]),
];

const SOUTH_MIAMI_NEIGHBORHOODS: MiamiDadeNeighborhood[] = [
  neighborhood("Downtown South Miami", "downtown-south-miami", [
    spot("Sunset Drive", "sunset-drive"),
    spot("South Miami Triangle", "south-miami-triangle"),
  ]),
];

const SUNNY_ISLES_BEACH_NEIGHBORHOODS: MiamiDadeNeighborhood[] = [
  neighborhood("Sunny Isles Beach", "sunny-isles-beach", [
    spot("Ocean Boulevard", "sunny-isles-ocean-boulevard"),
    spot("Newport Pier Area", "newport-pier-area"),
  ]),
];

const SWEETWATER_NEIGHBORHOODS: MiamiDadeNeighborhood[] = [
  neighborhood("Sweetwater", "sweetwater", [
    spot("Florida International University Area", "fiu-area"),
  ]),
];

const WEST_MIAMI_NEIGHBORHOODS: MiamiDadeNeighborhood[] = [
  neighborhood("West Miami", "west-miami", [
    spot("West Miami Downtown", "west-miami-downtown"),
  ]),
];

export const MIAMI_DADE_CITIES: MiamiDadeCity[] = [
  city("miami", "Miami", MIAMI_NEIGHBORHOODS_EXTENDED),
  city("miami-beach", "Miami Beach", MIAMI_BEACH_NEIGHBORHOODS),
  city("coral-gables", "Coral Gables", CORAL_GABLES_NEIGHBORHOODS),
  city("aventura", "Aventura", AVENTURA_NEIGHBORHOODS),
  city("doral", "Doral", DORAL_NEIGHBORHOODS),
  city("florida-city", "Florida City", FLORIDA_CITY_NEIGHBORHOODS),
  city("hialeah", "Hialeah", HIALEAH_NEIGHBORHOODS),
  city("hialeah-gardens", "Hialeah Gardens", HIALEAH_GARDENS_NEIGHBORHOODS),
  city("homestead", "Homestead", HOMESTEAD_NEIGHBORHOODS),
  city("miami-gardens", "Miami Gardens", MIAMI_GARDENS_NEIGHBORHOODS),
  city("miami-springs", "Miami Springs", MIAMI_SPRINGS_NEIGHBORHOODS),
  city("north-miami", "North Miami", NORTH_MIAMI_NEIGHBORHOODS),
  city("north-miami-beach", "North Miami Beach", NORTH_MIAMI_BEACH_NEIGHBORHOODS),
  city("north-bay-village", "North Bay Village", NORTH_BAY_VILLAGE_NEIGHBORHOODS),
  city("opa-locka", "Opa-locka", OPA_LOCKA_NEIGHBORHOODS),
  city("south-miami", "South Miami", SOUTH_MIAMI_NEIGHBORHOODS),
  city("sunny-isles-beach", "Sunny Isles Beach", SUNNY_ISLES_BEACH_NEIGHBORHOODS),
  city("sweetwater", "Sweetwater", SWEETWATER_NEIGHBORHOODS),
  city("west-miami", "West Miami", WEST_MIAMI_NEIGHBORHOODS),
];

/** City slugs that belong to Miami-Dade County — used to filter the create-flow location picker. */
export const MIAMI_DADE_CITY_SLUGS = new Set(MIAMI_DADE_CITIES.map((c) => c.slug));

export const MIAMI_DADE_CITY_COUNT = MIAMI_DADE_CITIES.length;

export const MIAMI_DADE_NEIGHBORHOOD_COUNT = MIAMI_DADE_CITIES.reduce(
  (sum, c) => sum + c.neighborhoods.length,
  0
);

export const MIAMI_DADE_SPOT_COUNT = MIAMI_DADE_CITIES.reduce(
  (sum, c) => sum + c.neighborhoods.reduce((s, n) => s + n.spots.length, 0),
  0
);
