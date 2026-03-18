/**
 * Miami locations: 44 neighborhoods, ~180 spots.
 * URL pattern: /usa/miami/[neighborhood]/[spot]
 * Examples: /usa/miami/coconut-grove/cocowalk, /usa/miami/wynwood/wynwood-walls
 */

export type MiamiSpot = {
  name: string;
  slug: string;
};

export type MiamiNeighborhood = {
  name: string;
  slug: string;
  spots: MiamiSpot[];
};

function spot(name: string, slug: string): MiamiSpot {
  return { name, slug };
}

function neighborhood(name: string, slug: string, spots: MiamiSpot[]): MiamiNeighborhood {
  return { name, slug, spots };
}

export const MIAMI_NEIGHBORHOODS: MiamiNeighborhood[] = [
  neighborhood("Wynwood", "wynwood", [
    spot("Wynwood Walls", "wynwood-walls"),
    spot("NW 2nd Avenue Murals", "nw-2nd-avenue-murals"),
    spot("Wynwood Marketplace", "wynwood-marketplace"),
    spot("Rubell Museum", "rubell-museum"),
    spot("Margulies Collection", "margulies-collection"),
    spot("Cervecería La Tropical", "cerveceria-la-tropical"),
  ]),
  neighborhood("Brickell", "brickell", [
    spot("Brickell City Centre", "brickell-city-centre"),
    spot("Brickell Avenue Skyline", "brickell-avenue-skyline"),
    spot("Miami Circle Park", "miami-circle-park"),
    spot("Sugar Rooftop Bar (East Hotel)", "sugar-rooftop-bar-east-hotel"),
    spot("The Wharf Miami", "the-wharf-miami"),
    spot("Brickell Key Bridge", "brickell-key-bridge"),
  ]),
  neighborhood("Downtown Miami", "downtown-miami", [
    spot("Bayfront Park", "bayfront-park"),
    spot("Bayside Marketplace", "bayside-marketplace"),
    spot("Maurice Ferré Park (Museum Park)", "maurice-ferre-park-museum-park"),
    spot("Freedom Tower", "freedom-tower"),
    spot("Pérez Art Museum Miami (PAMM)", "perez-art-museum-miami-pamm"),
    spot("Frost Museum of Science", "frost-museum-of-science"),
    spot("Kaseya Center (Arena)", "kaseya-center-arena"),
    spot("MacArthur Causeway View", "macarthur-causeway-view"),
  ]),
  neighborhood("Little Havana", "little-havana", [
    spot("Calle Ocho (SW 8th Street)", "calle-ocho-sw-8th-street"),
    spot("Tower Theatre", "tower-theatre"),
    spot("Ball & Chain", "ball-and-chain"),
    spot("Cuban Memorial Boulevard", "cuban-memorial-boulevard"),
    spot("José Martí Park", "jose-marti-park"),
    spot("Máximo Gómez Park (Domino Park)", "maximo-gomez-park-domino-park"),
    spot("Little Havana Mural (Rooster Mural)", "little-havana-mural-rooster-mural"),
  ]),
  neighborhood("Coconut Grove", "coconut-grove", [
    spot("CocoWalk", "cocowalk"),
    spot("Peacock Park", "peacock-park"),
    spot("Biscayne Bay Waterfront", "biscayne-bay-waterfront"),
    spot("The Barnacle Historic State Park", "the-barnacle-historic-state-park"),
    spot("The Kampong (Botanical Garden)", "the-kampong-botanical-garden"),
    spot("Vizcaya Museum & Gardens (border)", "vizcaya-museum-gardens-border"),
    spot("Main Highway Tree Canopy", "main-highway-tree-canopy"),
  ]),
  neighborhood("Design District", "design-district", [
    spot("Museum Garage (Parkitecture)", "museum-garage-parkitecture"),
    spot("Institute of Contemporary Art (ICA Miami)", "institute-of-contemporary-art-ica-miami"),
    spot("Fly's Eye Dome (Buckminster Fuller)", "flys-eye-dome-buckminster-fuller"),
    spot("Nader Sculpture Park", "nader-sculpture-park"),
    spot("NE 2nd Avenue Luxury Row", "ne-2nd-avenue-luxury-row"),
    spot("City View Garage Art Facades", "city-view-garage-art-facades"),
  ]),
  neighborhood("Edgewater", "edgewater", [
    spot("Margaret Pace Park (Biscayne Bay)", "margaret-pace-park-biscayne-bay"),
    spot("Edgewater Waterfront Promenade", "edgewater-waterfront-promenade"),
    spot("Paraiso Bay Views", "paraiso-bay-views"),
    spot("Wynwood/Edgewater Border Murals", "wynwood-edgewater-border-murals"),
  ]),
  neighborhood("Midtown Miami", "midtown-miami", [
    spot("Midtown Miami Shopping Center", "midtown-miami-shopping-center"),
    spot("Margaret Pace Park (shared with Edgewater)", "margaret-pace-park-shared-edgewater"),
    spot("NE 36th Street Corridor", "ne-36th-street-corridor"),
  ]),
  neighborhood("Little Haiti", "little-haiti", [
    spot("Little Haiti Cultural Complex", "little-haiti-cultural-complex"),
    spot("Caribbean Marketplace", "caribbean-marketplace"),
    spot("Little Haiti Park", "little-haiti-park"),
    spot("Murals on NE 2nd Ave", "murals-ne-2nd-ave"),
    spot("Churchill's Pub (historic venue)", "churchills-pub-historic-venue"),
  ]),
  neighborhood("Allapattah", "allapattah", [
    spot("Superblue Miami", "superblue-miami"),
    spot("Rubell Museum (Allapattah location)", "rubell-museum-allapattah"),
    spot("Curtis Park", "curtis-park"),
    spot("Produce District Murals", "produce-district-murals"),
    spot("NW 17th Ave Corridor", "nw-17th-ave-corridor"),
  ]),
  neighborhood("Overtown", "overtown", [
    spot("Black Archives Historic Lyric Theater", "black-archives-historic-lyric-theater"),
    spot("Gibson Park", "gibson-park"),
    spot("Historic Overtown Folk Life Village", "historic-overtown-folk-life-village"),
    spot("Nana's Jook Joint Mural", "nanas-jook-joint-mural"),
  ]),
  neighborhood("Upper Eastside (MiMo District)", "upper-eastside-mimo", [
    spot("Biscayne Boulevard MiMo Architecture", "biscayne-boulevard-mimo-architecture"),
    spot("Legion Park", "legion-park"),
    spot("Morningside Park", "morningside-park"),
    spot("The Vagabond Hotel", "the-vagabond-hotel"),
    spot("Bay Point Waterfront", "bay-point-waterfront"),
  ]),
  neighborhood("Upper East Side South", "upper-east-side-south", [
    spot("MiMo Historic District Storefronts", "mimo-historic-district-storefronts"),
    spot("Biscayne Bay Access Points", "biscayne-bay-access-points"),
    spot("NE 79th Street Causeway Views", "ne-79th-street-causeway-views"),
  ]),
  neighborhood("Morningside", "morningside", [
    spot("Morningside Park & Boat Ramp", "morningside-park-boat-ramp"),
    spot("NE Bayshore Drive Homes", "ne-bayshore-drive-homes"),
    spot("Biscayne Bay Shoreline", "biscayne-bay-shoreline"),
  ]),
  neighborhood("Buena Vista", "buena-vista", [
    spot("Buena Vista East Historic District", "buena-vista-east-historic-district"),
    spot("NE 2nd Ave Corridor", "ne-2nd-ave-corridor"),
    spot("Design District Border Art", "design-district-border-art"),
  ]),
  neighborhood("Arts & Entertainment District", "arts-entertainment-district", [
    spot("Adrienne Arsht Center for the Performing Arts", "adrienne-arsht-center"),
    spot("Museum Park", "museum-park"),
    spot("Biscayne Bay Waterfront Walk", "biscayne-bay-waterfront-walk"),
    spot("Pérez Art Museum (shared with Downtown)", "perez-art-museum-shared-downtown"),
  ]),
  neighborhood("Flagami", "flagami", [
    spot("Flagami Park", "flagami-park"),
    spot("Tamiami Canal", "tamiami-canal"),
    spot("SW 8th Street (Calle Ocho extension)", "sw-8th-street-calle-ocho-extension"),
  ]),
  neighborhood("West Flagler", "west-flagler", [
    spot("West Flagler Street Corridor", "west-flagler-street-corridor"),
    spot("Tropical Park (nearby)", "tropical-park-nearby"),
    spot("Cuban bakeries street scene", "cuban-bakeries-street-scene"),
  ]),
  neighborhood("Coral Way", "coral-way", [
    spot("Coral Way Tree Canopy (historic road)", "coral-way-tree-canopy"),
    spot("Coral Way Shops & Cafes", "coral-way-shops-cafes"),
    spot("Simpson Park Hammock", "simpson-park-hammock"),
  ]),
  neighborhood("The Roads", "the-roads", [
    spot("Simpson Park (urban hardwood hammock)", "simpson-park-urban-hammock"),
    spot("Brickell Avenue South Views", "brickell-avenue-south-views"),
    spot("Roads Neighborhood Historic Homes", "roads-neighborhood-historic-homes"),
  ]),
  neighborhood("Silver Bluff", "silver-bluff", [
    spot("Silver Bluff Waterfront", "silver-bluff-waterfront"),
    spot("Coral Way border corridor", "coral-way-border-corridor"),
    spot("Biscayne Bay Access", "biscayne-bay-access"),
  ]),
  neighborhood("Shenandoah", "shenandoah", [
    spot("Calle Ocho Cultural Corridor", "calle-ocho-cultural-corridor"),
    spot("Roberto Clemente Park", "roberto-clemente-park"),
    spot("Mediterranean Revival Homes", "mediterranean-revival-homes"),
  ]),
  neighborhood("East Little Havana", "east-little-havana", [
    spot("Miami River Walk", "miami-river-walk"),
    spot("Jose Marti Park (riverfront)", "jose-marti-park-riverfront"),
    spot("SW 8th Street Murals", "sw-8th-street-murals"),
    spot("Selina Miami River Hotel", "selina-miami-river-hotel"),
  ]),
  neighborhood("Northeast Coconut Grove", "northeast-coconut-grove", [
    spot("CocoWalk", "cocowalk-northeast"),
    spot("Coco Grove Waterfront Park", "coco-grove-waterfront-park"),
    spot("Biscayne Bay Marina", "biscayne-bay-marina"),
    spot("Village of Merrick Park (border)", "village-of-merrick-park-border"),
  ]),
  neighborhood("Southwest Coconut Grove", "southwest-coconut-grove", [
    spot("The Kampong Garden", "the-kampong-garden"),
    spot("Matheson Hammock Park & Marina", "matheson-hammock-park-marina"),
    spot("Matheson Hammock Park (adjacent)", "matheson-hammock-park-adjacent"),
    spot("Main Highway Canopy Drive", "main-highway-canopy-drive"),
    spot("Grand Avenue Corridor", "grand-avenue-corridor"),
  ]),
  neighborhood("South Coconut Grove", "south-coconut-grove", [
    spot("Peacock Park", "peacock-park-south"),
    spot("Dinner Key Marina", "dinner-key-marina"),
    spot("Miami City Hall (Waterfront)", "miami-city-hall-waterfront"),
    spot("Kennedy Park", "kennedy-park"),
  ]),
  neighborhood("Lummus Park", "lummus-park", [
    spot("Lummus Park Historic District", "lummus-park-historic-district"),
    spot("Miami River at NW 17th Ave", "miami-river-nw-17th-ave"),
    spot("Wagner Homestead Site", "wagner-homestead-site"),
  ]),
  neighborhood("Seaport / Port Miami Area", "seaport-port-miami", [
    spot("PortMiami (Cruise Terminal Views)", "portmiami-cruise-terminal-views"),
    spot("Watson Island", "watson-island"),
    spot("American Airlines Arena (Kaseya) Views", "american-airlines-arena-kaseya-views"),
    spot("MacArthur Causeway", "macarthur-causeway"),
  ]),
  neighborhood("Biscayne Island", "biscayne-island", [
    spot("Venetian Causeway Views", "venetian-causeway-views"),
    spot("Biscayne Bay Panorama", "biscayne-bay-panorama"),
    spot("Island Waterfront Streets", "island-waterfront-streets"),
  ]),
  neighborhood("Belle Isle", "belle-isle", [
    spot("Venetian Causeway Bridge", "venetian-causeway-bridge"),
    spot("Belle Isle Park", "belle-isle-park"),
    spot("Biscayne Bay Waterfront", "biscayne-bay-waterfront-belle-isle"),
  ]),
  neighborhood("Venetian Islands", "venetian-islands", [
    spot("Venetian Causeway", "venetian-causeway"),
    spot("Di Lido Island Views", "di-lido-island-views"),
    spot("Biscayne Bay Panoramic Views", "biscayne-bay-panoramic-views"),
  ]),
  neighborhood("Watson Island", "watson-island", [
    spot("Jungle Island", "jungle-island"),
    spot("Miami Children's Museum", "miami-childrens-museum"),
    spot("MacArthur Causeway Bridge View", "macarthur-causeway-bridge-view"),
    spot("Port Miami Skyline View", "port-miami-skyline-view"),
  ]),
  neighborhood("Virginia Key", "virginia-key", [
    spot("Virginia Key Beach Park (Historic)", "virginia-key-beach-park-historic"),
    spot("Virginia Key Outdoor Center", "virginia-key-outdoor-center"),
    spot("Miami Marine Stadium (ruins)", "miami-marine-stadium-ruins"),
    spot("Biscayne Bay Kayaking Spot", "biscayne-bay-kayaking-spot"),
  ]),
  neighborhood("Riverside", "riverside", [
    spot("Miami River Industrial Stretch", "miami-river-industrial-stretch"),
    spot("Brickell Bridge", "brickell-bridge"),
    spot("SW 1st Street Riverfront", "sw-1st-street-riverfront"),
    spot("Miami River Greenway", "miami-river-greenway"),
  ]),
  neighborhood("Spring Garden", "spring-garden", [
    spot("Spring Garden Historic District", "spring-garden-historic-district"),
    spot("Miami River Views", "miami-river-views"),
    spot("Historic Bungalows", "historic-bungalows"),
  ]),
  neighborhood("Shorecrest", "shorecrest", [
    spot("Shorecrest Waterfront", "shorecrest-waterfront"),
    spot("NE Biscayne Boulevard", "ne-biscayne-boulevard"),
    spot("Bay views toward Morningside", "bay-views-toward-morningside"),
  ]),
  neighborhood("Lemon City", "lemon-city", [
    spot("Historic Lemon City Corridor", "historic-lemon-city-corridor"),
    spot("Little Haiti Cultural Complex (border)", "little-haiti-cultural-complex-border"),
    spot("NE 2nd Ave Historic Storefronts", "ne-2nd-ave-historic-storefronts"),
  ]),
  neighborhood("Brownsville", "brownsville", [
    spot("Brownsville Historic Homes", "brownsville-historic-homes"),
    spot("Liberty Square (historic housing)", "liberty-square-historic-housing"),
    spot("NW 7th Avenue Corridor", "nw-7th-avenue-corridor"),
  ]),
  neighborhood("Model City (Liberty City)", "model-city-liberty-city", [
    spot("Liberty Square Murals", "liberty-square-murals"),
    spot("Martin Luther King Jr. Boulevard", "martin-luther-king-jr-boulevard"),
    spot("African Heritage Cultural Arts Center", "african-heritage-cultural-arts-center"),
  ]),
  neighborhood("West Coconut Grove", "west-coconut-grove", [
    spot("Charles Deering Estate (adjacent)", "charles-deering-estate-adjacent"),
    spot("Grand Avenue Street Scene", "grand-avenue-street-scene"),
    spot("West Grove Historic Bahamian Homes", "west-grove-historic-bahamian-homes"),
    spot("Plymouth Congregational Church", "plymouth-congregational-church"),
  ]),
  neighborhood("Health District (Civic Center)", "health-district-civic-center", [
    spot("Jackson Memorial Hospital Campus", "jackson-memorial-hospital-campus"),
    spot("UM Medical Campus Architecture", "um-medical-campus-architecture"),
    spot("Culmer Metrorail Station Area", "culmer-metrorail-station-area"),
  ]),
  neighborhood("Flagler Street Corridor", "flagler-street-corridor", [
    spot("Flagler Street Downtown Stretch", "flagler-street-downtown-stretch"),
    spot("Miami-Dade Cultural Center", "miami-dade-cultural-center"),
    spot("Flagler Street Murals", "flagler-street-murals"),
    spot("HistoryMiami Museum", "historymiami-museum"),
  ]),
  neighborhood("Brickell Key", "brickell-key", [
    spot("Brickell Key Island Views", "brickell-key-island-views"),
    spot("Brickell Key Park", "brickell-key-park"),
    spot("Brickell Key Waterfront Promenade", "brickell-key-waterfront-promenade"),
    spot("Downtown Miami Skyline from the Island", "downtown-miami-skyline-from-island"),
  ]),
  neighborhood("Wynwood Fashion District / NW 5th Ave", "wynwood-fashion-district", [
    spot("NW 5th Avenue Murals", "nw-5th-avenue-murals"),
    spot("Wynwood Fashion Warehouses", "wynwood-fashion-warehouses"),
    spot("Street Art Corridor (south Wynwood)", "street-art-corridor-south-wynwood"),
  ]),
];

export const MIAMI_NEIGHBORHOOD_COUNT = MIAMI_NEIGHBORHOODS.length;
export const MIAMI_SPOT_COUNT = MIAMI_NEIGHBORHOODS.reduce((sum, n) => sum + n.spots.length, 0);
