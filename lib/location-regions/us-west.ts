import { city, neighborhood, spot, type CuratedLocationCity } from "./shared";

export const US_WEST_CITIES: CuratedLocationCity[] = [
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
  city("usa", "USA", "california", "California", "sacramento", "Sacramento", [
    neighborhood("Midtown", "midtown", [
      spot("Capitol Mall Axis", "capitol-mall-axis"),
      spot("R Street Corridor", "r-street-corridor"),
    ]),
    neighborhood("Old Sacramento", "old-sacramento", [
      spot("Tower Bridge Riverfront", "tower-bridge-riverfront"),
      spot("Old Sacramento Waterfront", "old-sacramento-waterfront"),
    ]),
  ]),
  city("usa", "USA", "california", "California", "san-jose", "San Jose", [
    neighborhood("Downtown San Jose", "downtown-san-jose", [
      spot("Plaza de Cesar Chavez", "plaza-de-cesar-chavez"),
      spot("San Pedro Square", "san-pedro-square"),
    ]),
    neighborhood("Santana Row", "santana-row", [
      spot("Santana Row Frontage", "santana-row-frontage"),
      spot("Rose Garden Edge", "rose-garden-edge"),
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
  city("usa", "USA", "washington", "Washington", "bellevue", "Bellevue", [
    neighborhood("Downtown Bellevue", "downtown-bellevue", [
      spot("Bellevue Downtown Park", "bellevue-downtown-park"),
      spot("NE 8th Glass Towers", "ne-8th-glass-towers"),
    ]),
    neighborhood("Kirkland Waterfront", "kirkland-waterfront", [
      spot("Carillon Point Marina", "carillon-point-marina"),
      spot("Lake Washington Boulevard", "lake-washington-boulevard"),
    ]),
  ]),
  city("usa", "USA", "washington", "Washington", "spokane", "Spokane", [
    neighborhood("Downtown Spokane", "downtown-spokane", [
      spot("Riverfront Park", "riverfront-park"),
      spot("Monroe Street Bridge", "monroe-street-bridge"),
    ]),
    neighborhood("South Hill", "south-hill", [
      spot("Cannon Hill Park", "cannon-hill-park"),
      spot("Manito Boulevard", "manito-boulevard"),
    ]),
  ]),
  city("usa", "USA", "oregon", "Oregon", "portland", "Portland", [
    neighborhood("Pearl District", "pearl-district", [
      spot("NW 13th Brick Blocks", "nw-13th-brick-blocks"),
      spot("Tanner Springs Park", "tanner-springs-park"),
    ]),
    neighborhood("Nob Hill", "nob-hill", [
      spot("Washington Park Approach", "washington-park-approach"),
      spot("St Johns Bridge View", "st-johns-bridge-view"),
    ]),
  ]),
  city("usa", "USA", "oregon", "Oregon", "bend", "Bend", [
    neighborhood("Old Mill", "old-mill", [
      spot("Old Mill Riverfront", "old-mill-riverfront"),
      spot("Deschutes Promenade", "deschutes-promenade"),
    ]),
    neighborhood("Westside", "westside", [
      spot("Pilot Butte Summit Road", "pilot-butte-summit-road"),
      spot("Cascade Lakes Highway Pullout", "cascade-lakes-highway-pullout"),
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
  city("usa", "USA", "nevada", "Nevada", "reno", "Reno", [
    neighborhood("Midtown Reno", "midtown-reno", [
      spot("Virginia Street Murals", "virginia-street-murals"),
      spot("Truckee Riverwalk", "truckee-riverwalk"),
    ]),
    neighborhood("South Reno", "south-reno", [
      spot("Rancho San Rafael Edge", "rancho-san-rafael-edge"),
      spot("Whitewater Park Backdrop", "whitewater-park-backdrop"),
    ]),
  ]),
  city("usa", "USA", "arizona", "Arizona", "phoenix", "Phoenix", [
    neighborhood("Downtown Phoenix", "downtown-phoenix", [
      spot("Roosevelt Row", "roosevelt-row"),
      spot("Margaret T Hance Park", "margaret-t-hance-park"),
    ]),
    neighborhood("Arcadia", "arcadia", [
      spot("Papago Buttes View", "papago-buttes-view"),
      spot("Camelback Corridor", "camelback-corridor"),
    ]),
  ]),
  city("usa", "USA", "arizona", "Arizona", "scottsdale", "Scottsdale", [
    neighborhood("Old Town Scottsdale", "old-town-scottsdale", [
      spot("Scottsdale Civic Center", "scottsdale-civic-center"),
      spot("Main Street Arts District", "main-street-arts-district"),
    ]),
    neighborhood("McCormick Ranch", "mccormick-ranch", [
      spot("Camelback Mountain View", "camelback-mountain-view"),
      spot("Greenbelt Lakeside", "greenbelt-lakeside"),
    ]),
  ]),
  city("usa", "USA", "arizona", "Arizona", "tucson", "Tucson", [
    neighborhood("Downtown Tucson", "downtown-tucson", [
      spot("Congress Street Core", "congress-street-core"),
      spot("Toole Avenue Frontage", "toole-avenue-frontage"),
    ]),
    neighborhood("Catalina Foothills", "catalina-foothills", [
      spot("Gates Pass Turnout", "gates-pass-turnout"),
      spot("Mission San Xavier Approach", "mission-san-xavier-approach"),
    ]),
  ]),
  city("usa", "USA", "new-mexico", "New Mexico", "albuquerque", "Albuquerque", [
    neighborhood("Nob Hill", "nob-hill", [
      spot("Route 66 Neon Stretch", "route-66-neon-stretch"),
      spot("Central Avenue Historic Row", "central-avenue-historic-row"),
    ]),
    neighborhood("Old Town", "old-town", [
      spot("Albuquerque Old Town Plaza", "albuquerque-old-town-plaza"),
      spot("Sandia Crest Road View", "sandia-crest-road-view"),
    ]),
  ]),
  city("usa", "USA", "new-mexico", "New Mexico", "santa-fe", "Santa Fe", [
    neighborhood("Canyon Road", "canyon-road", [
      spot("Canyon Road Adobe Stretch", "canyon-road-adobe-stretch"),
      spot("Santa Fe Plaza", "santa-fe-plaza"),
    ]),
    neighborhood("Railyard", "railyard", [
      spot("Santa Fe Railyard", "santa-fe-railyard"),
      spot("Museum Hill Outlook", "museum-hill-outlook"),
    ]),
  ]),
  city("usa", "USA", "colorado", "Colorado", "denver", "Denver", [
    neighborhood("Cherry Creek", "cherry-creek", [
      spot("Cherry Creek North", "cherry-creek-north"),
      spot("First Avenue Frontage", "first-avenue-frontage"),
    ]),
    neighborhood("LoDo", "lodo", [
      spot("Commons Park Skyline", "commons-park-skyline"),
      spot("Union Station Plaza", "union-station-plaza"),
    ]),
  ]),
  city("usa", "USA", "colorado", "Colorado", "boulder", "Boulder", [
    neighborhood("Pearl Street", "pearl-street", [
      spot("Pearl Street Brick Core", "pearl-street-brick-core"),
      spot("Boulder Creek Path", "boulder-creek-path"),
    ]),
    neighborhood("Mapleton Hill", "mapleton-hill", [
      spot("Chautauqua Meadow", "chautauqua-meadow"),
      spot("Flagstaff Mountain View", "flagstaff-mountain-view"),
    ]),
  ]),
  city("usa", "USA", "colorado", "Colorado", "colorado-springs", "Colorado Springs", [
    neighborhood("Broadmoor", "broadmoor", [
      spot("Broadmoor Lake Avenue", "broadmoor-lake-avenue"),
      spot("Garden of the Gods Road", "garden-of-the-gods-road"),
    ]),
    neighborhood("Old Colorado City", "old-colorado-city", [
      spot("Colorado Avenue Core", "colorado-avenue-core"),
      spot("Pikes Peak Highway Overlook", "pikes-peak-highway-overlook"),
    ]),
  ]),
  city("usa", "USA", "utah", "Utah", "salt-lake-city", "Salt Lake City", [
    neighborhood("The Avenues", "the-avenues", [
      spot("Utah State Capitol", "utah-state-capitol"),
      spot("Memory Grove Road", "memory-grove-road"),
    ]),
    neighborhood("Sugar House", "sugar-house", [
      spot("Sugar House Park", "sugar-house-park"),
      spot("Big Cottonwood Canyon Mouth", "big-cottonwood-canyon-mouth"),
    ]),
  ]),
  city("usa", "USA", "utah", "Utah", "park-city", "Park City", [
    neighborhood("Old Town", "old-town", [
      spot("Main Street Park City", "main-street-park-city"),
      spot("Deer Valley Base", "deer-valley-base"),
    ]),
    neighborhood("Jordanelle", "jordanelle", [
      spot("Jordanelle Overlook", "jordanelle-overlook"),
      spot("Guardsman Pass Pullout", "guardsman-pass-pullout"),
    ]),
  ]),
  city("usa", "USA", "utah", "Utah", "moab", "Moab", [
    neighborhood("Downtown Moab", "downtown-moab", [
      spot("Main Street Red Rock View", "main-street-red-rock-view"),
      spot("Center Street Core", "center-street-core"),
    ]),
    neighborhood("Spanish Valley", "spanish-valley", [
      spot("Potash Road Pullout", "potash-road-pullout"),
      spot("Scenic Byway 128 View", "scenic-byway-128-view"),
    ]),
  ]),
  city("usa", "USA", "idaho", "Idaho", "boise", "Boise", [
    neighborhood("Downtown Boise", "downtown-boise", [
      spot("Capitol Boulevard", "capitol-boulevard"),
      spot("Boise River Greenbelt", "boise-river-greenbelt"),
    ]),
    neighborhood("North End", "north-end", [
      spot("Table Rock Trailhead", "table-rock-trailhead"),
      spot("Camels Back Park Edge", "camels-back-park-edge"),
    ]),
  ]),
  city("usa", "USA", "idaho", "Idaho", "coeur-dalene", "Coeur d'Alene", [
    neighborhood("Downtown Coeur d'Alene", "downtown-coeur-dalene", [
      spot("Sherman Avenue Lake View", "sherman-avenue-lake-view"),
      spot("McEuen Park", "mceuen-park"),
    ]),
    neighborhood("Lakefront", "lakefront", [
      spot("Coeur d'Alene Resort Edge", "coeur-dalene-resort-edge"),
      spot("Tubbs Hill Outlook", "tubbs-hill-outlook"),
    ]),
  ]),
  city("usa", "USA", "montana", "Montana", "bozeman", "Bozeman", [
    neighborhood("Downtown Bozeman", "downtown-bozeman", [
      spot("Main Street Core", "main-street-core"),
      spot("Bogert Park Edge", "bogert-park-edge"),
    ]),
    neighborhood("Southside", "southside", [
      spot("Bridger Canyon Road", "bridger-canyon-road"),
      spot("Hyalite Reservoir Pullout", "hyalite-reservoir-pullout"),
    ]),
  ]),
  city("usa", "USA", "montana", "Montana", "missoula", "Missoula", [
    neighborhood("Hip Strip", "hip-strip", [
      spot("Clark Fork Riverfront", "clark-fork-riverfront"),
      spot("Higgins Avenue Bridge", "higgins-avenue-bridge"),
    ]),
    neighborhood("University District", "university-district", [
      spot("Mount Sentinel Trailhead", "mount-sentinel-trailhead"),
      spot("Madison Street Bridge", "madison-street-bridge"),
    ]),
  ]),
  city("usa", "USA", "montana", "Montana", "whitefish", "Whitefish", [
    neighborhood("Downtown Whitefish", "downtown-whitefish", [
      spot("Central Avenue Whitefish", "central-avenue-whitefish"),
      spot("Depot Park", "depot-park"),
    ]),
    neighborhood("Whitefish Lake", "whitefish-lake", [
      spot("Whitefish Lake Drive", "whitefish-lake-drive"),
      spot("Big Mountain Road View", "big-mountain-road-view"),
    ]),
  ]),
  city("usa", "USA", "wyoming", "Wyoming", "jackson-hole", "Jackson", [
    neighborhood("Town Square", "town-square", [
      spot("Town Square Antler Arches", "town-square-antler-arches"),
      spot("Broadway Mountain View", "broadway-mountain-view"),
    ]),
    neighborhood("Teton Village", "teton-village", [
      spot("National Elk Refuge Road", "national-elk-refuge-road"),
      spot("Snake River Overlook", "snake-river-overlook"),
    ]),
  ]),
  city("usa", "USA", "wyoming", "Wyoming", "cheyenne", "Cheyenne", [
    neighborhood("Downtown Cheyenne", "downtown-cheyenne", [
      spot("Capitol Avenue", "capitol-avenue"),
      spot("Historic Depot Plaza", "historic-depot-plaza"),
    ]),
    neighborhood("Lions Park", "lions-park", [
      spot("Sloan Lake Road", "sloan-lake-road"),
      spot("State Capitol Grounds", "state-capitol-grounds"),
    ]),
  ]),
  city("usa", "USA", "alaska", "Alaska", "anchorage", "Anchorage", [
    neighborhood("South Addition", "south-addition", [
      spot("Tony Knowles Coastal Trail", "tony-knowles-coastal-trail"),
      spot("Downtown Anchorage Waterfront", "downtown-anchorage-waterfront"),
    ]),
    neighborhood("Hillside", "hillside", [
      spot("Beluga Point View", "beluga-point-view"),
      spot("Earthquake Park Bluff", "earthquake-park-bluff"),
    ]),
  ]),
  city("usa", "USA", "alaska", "Alaska", "juneau", "Juneau", [
    neighborhood("Downtown Juneau", "downtown-juneau", [
      spot("South Franklin Street", "south-franklin-street"),
      spot("Auke Bay Waterfront", "auke-bay-waterfront"),
    ]),
    neighborhood("Douglas", "douglas", [
      spot("Douglas Bridge View", "douglas-bridge-view"),
      spot("Sandy Beach Outlook", "sandy-beach-outlook"),
    ]),
  ]),
  city("usa", "USA", "hawaii", "Hawaii", "honolulu", "Honolulu", [
    neighborhood("Kahala", "kahala", [
      spot("Diamond Head Road", "diamond-head-road"),
      spot("Kahala Beach Road", "kahala-beach-road"),
    ]),
    neighborhood("Kakaako", "kakaako", [
      spot("Kakaako Mural District", "kakaako-mural-district"),
      spot("Tantalus Lookout", "tantalus-lookout"),
    ]),
  ]),
  city("usa", "USA", "hawaii", "Hawaii", "kahului", "Kahului", [
    neighborhood("Paia", "paia", [
      spot("Ho'okipa Lookout", "hookipa-lookout"),
      spot("Hana Highway Coastal View", "hana-highway-coastal-view"),
    ]),
    neighborhood("Wailea", "wailea", [
      spot("Wailea Beach Road", "wailea-beach-road"),
      spot("Makena Road", "makena-road"),
    ]),
  ]),
];
