import { city, neighborhood, spot, type CuratedLocationCity } from "./shared";

export const US_SOUTH_CITIES: CuratedLocationCity[] = [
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
  city("usa", "USA", "florida", "Florida", "tampa", "Tampa", [
    neighborhood("Hyde Park", "hyde-park", [
      spot("Bayshore Boulevard", "bayshore-boulevard"),
      spot("Hyde Park Village Row", "hyde-park-village-row"),
    ]),
    neighborhood("Downtown Tampa", "downtown-tampa", [
      spot("Tampa Riverwalk", "tampa-riverwalk"),
      spot("Curtis Hixon Waterfront", "curtis-hixon-waterfront"),
    ]),
  ]),
  city("usa", "USA", "florida", "Florida", "jacksonville", "Jacksonville", [
    neighborhood("Riverside", "riverside", [
      spot("St Johns Riverwalk", "st-johns-riverwalk"),
      spot("Riverside Arts Market Edge", "riverside-arts-market-edge"),
    ]),
    neighborhood("San Marco", "san-marco", [
      spot("San Marco Square", "san-marco-square"),
      spot("Friendship Fountain Approach", "friendship-fountain-approach"),
    ]),
  ]),
  city("usa", "USA", "florida", "Florida", "st-augustine", "St. Augustine", [
    neighborhood("Historic Core", "historic-core", [
      spot("Castillo Waterfront", "castillo-waterfront"),
      spot("St George Street Edge", "st-george-street-edge"),
    ]),
    neighborhood("Anastasia", "anastasia", [
      spot("Bridge of Lions View", "bridge-of-lions-view"),
      spot("Anastasia Boulevard", "anastasia-boulevard"),
    ]),
  ]),
  city("usa", "USA", "florida", "Florida", "sarasota", "Sarasota", [
    neighborhood("Downtown Sarasota", "downtown-sarasota", [
      spot("Bayfront Park", "bayfront-park"),
      spot("Ringling Bridge Outlook", "ringling-bridge-outlook"),
    ]),
    neighborhood("St Armands", "st-armands", [
      spot("St Armands Circle", "st-armands-circle"),
      spot("Lido Key Beach Road", "lido-key-beach-road"),
    ]),
  ]),
  city("usa", "USA", "florida", "Florida", "key-west", "Key West", [
    neighborhood("Old Town Key West", "old-town-key-west", [
      spot("Whitehead Street", "whitehead-street"),
      spot("Mallory Square Waterfront", "mallory-square-waterfront"),
    ]),
    neighborhood("Truman Annex", "truman-annex", [
      spot("Southard Street Palms", "southard-street-palms"),
      spot("Smathers Beach Road", "smathers-beach-road"),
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
  city("usa", "USA", "georgia", "Georgia", "savannah", "Savannah", [
    neighborhood("Historic District", "historic-district", [
      spot("Forsyth Park Fountain Axis", "forsyth-park-fountain-axis"),
      spot("Jones Street Oak Canopy", "jones-street-oak-canopy"),
    ]),
    neighborhood("Riverfront", "riverfront", [
      spot("Factors Walk Stone Frontage", "factors-walk-stone-frontage"),
      spot("River Street Bluff", "river-street-bluff"),
    ]),
  ]),
  city("usa", "USA", "south-carolina", "South Carolina", "charleston-sc", "Charleston", [
    neighborhood("South of Broad", "south-of-broad", [
      spot("Battery Seawall", "battery-seawall"),
      spot("Broad Street Historic Stretch", "broad-street-historic-stretch"),
    ]),
    neighborhood("French Quarter", "french-quarter", [
      spot("Rainbow Row Edge", "rainbow-row-edge"),
      spot("Waterfront Park Pineapple Fountain", "waterfront-park-pineapple-fountain"),
    ]),
  ]),
  city("usa", "USA", "south-carolina", "South Carolina", "greenville", "Greenville", [
    neighborhood("West End", "west-end", [
      spot("Falls Park", "falls-park"),
      spot("Liberty Bridge Approach", "liberty-bridge-approach"),
    ]),
    neighborhood("Augusta Road", "augusta-road", [
      spot("Cleveland Park Drives", "cleveland-park-drives"),
      spot("Main Street Tree Canopy", "main-street-tree-canopy"),
    ]),
  ]),
  city("usa", "USA", "north-carolina", "North Carolina", "charlotte", "Charlotte", [
    neighborhood("Uptown", "uptown", [
      spot("Romare Bearden Park", "romare-bearden-park"),
      spot("Tryon Street Core", "tryon-street-core"),
    ]),
    neighborhood("Dilworth", "dilworth", [
      spot("Queens Road West", "queens-road-west"),
      spot("Freedom Park Edge", "freedom-park-edge"),
    ]),
  ]),
  city("usa", "USA", "north-carolina", "North Carolina", "raleigh", "Raleigh", [
    neighborhood("Warehouse District", "warehouse-district", [
      spot("Warehouse Brick Blocks", "warehouse-brick-blocks"),
      spot("Union Station Plaza", "union-station-plaza"),
    ]),
    neighborhood("North Hills", "north-hills", [
      spot("North Hills Main Street", "north-hills-main-street"),
      spot("NC Museum of Art Park", "nc-museum-of-art-park"),
    ]),
  ]),
  city("usa", "USA", "north-carolina", "North Carolina", "asheville", "Asheville", [
    neighborhood("Downtown Asheville", "downtown-asheville", [
      spot("Pack Square", "pack-square"),
      spot("Broadway Arts Block", "broadway-arts-block"),
    ]),
    neighborhood("Biltmore Village", "biltmore-village", [
      spot("Biltmore Village Brick Row", "biltmore-village-brick-row"),
      spot("Blue Ridge Parkway Outlook", "blue-ridge-parkway-outlook"),
    ]),
  ]),
  city("usa", "USA", "tennessee", "Tennessee", "nashville", "Nashville", [
    neighborhood("The Gulch", "the-gulch", [
      spot("The Gulch Murals", "the-gulch-murals"),
      spot("Korean Veterans Skyline", "korean-veterans-skyline"),
    ]),
    neighborhood("Belle Meade", "belle-meade", [
      spot("Centennial Park Parthenon", "centennial-park-parthenon"),
      spot("Belle Meade Boulevard", "belle-meade-boulevard"),
    ]),
  ]),
  city("usa", "USA", "tennessee", "Tennessee", "memphis", "Memphis", [
    neighborhood("Downtown Memphis", "downtown-memphis", [
      spot("Mississippi Riverfront", "mississippi-riverfront"),
      spot("South Main Brick Row", "south-main-brick-row"),
    ]),
    neighborhood("Midtown", "midtown", [
      spot("Overton Park", "overton-park"),
      spot("Madison Avenue Historic Stretch", "madison-avenue-historic-stretch"),
    ]),
  ]),
  city("usa", "USA", "tennessee", "Tennessee", "knoxville", "Knoxville", [
    neighborhood("Downtown Knoxville", "downtown-knoxville", [
      spot("Market Square", "market-square"),
      spot("Gay Street Bridge View", "gay-street-bridge-view"),
    ]),
    neighborhood("Sequoyah Hills", "sequoyah-hills", [
      spot("Cherokee Boulevard", "cherokee-boulevard"),
      spot("Worlds Fair Park Edge", "worlds-fair-park-edge"),
    ]),
  ]),
  city("usa", "USA", "alabama", "Alabama", "birmingham", "Birmingham", [
    neighborhood("Downtown Birmingham", "downtown-birmingham", [
      spot("Railroad Park", "railroad-park"),
      spot("20th Street Core", "20th-street-core"),
    ]),
    neighborhood("Five Points South", "five-points-south", [
      spot("Highland Park", "highland-park"),
      spot("Red Mountain Expressway View", "red-mountain-expressway-view"),
    ]),
  ]),
  city("usa", "USA", "alabama", "Alabama", "huntsville", "Huntsville", [
    neighborhood("Downtown Huntsville", "downtown-huntsville", [
      spot("Big Spring Park", "big-spring-park"),
      spot("Clinton Avenue Core", "clinton-avenue-core"),
    ]),
    neighborhood("MidCity", "midcity", [
      spot("MidCity Modern Frontage", "midcity-modern-frontage"),
      spot("Campus 805 Brick Row", "campus-805-brick-row"),
    ]),
  ]),
  city("usa", "USA", "mississippi", "Mississippi", "jackson-ms", "Jackson", [
    neighborhood("Fondren", "fondren", [
      spot("State Capitol Mall", "state-capitol-mall"),
      spot("Fondren Arts Block", "fondren-arts-block"),
    ]),
    neighborhood("Belhaven", "belhaven", [
      spot("Belhaven Historic Row", "belhaven-historic-row"),
      spot("LeFleurs Bluff Park", "lefleurs-bluff-park"),
    ]),
  ]),
  city("usa", "USA", "mississippi", "Mississippi", "gulfport", "Gulfport", [
    neighborhood("Harbor District", "harbor-district", [
      spot("Jones Park Marina", "jones-park-marina"),
      spot("Beach Boulevard", "beach-boulevard"),
    ]),
    neighborhood("Biloxi Bay", "biloxi-bay", [
      spot("Point Cadet Marina", "point-cadet-marina"),
      spot("Back Bay Boardwalk", "back-bay-boardwalk"),
    ]),
  ]),
  city("usa", "USA", "louisiana", "Louisiana", "new-orleans", "New Orleans", [
    neighborhood("Garden District", "garden-district", [
      spot("St Charles Avenue", "st-charles-avenue"),
      spot("Magazine Street Row", "magazine-street-row"),
    ]),
    neighborhood("City Park", "city-park", [
      spot("City Park Oak Alley", "city-park-oak-alley"),
      spot("Audubon Riverview", "audubon-riverview"),
    ]),
  ]),
  city("usa", "USA", "louisiana", "Louisiana", "baton-rouge", "Baton Rouge", [
    neighborhood("Downtown Baton Rouge", "downtown-baton-rouge", [
      spot("State Capitol Grounds", "state-capitol-grounds"),
      spot("Riverfront Plaza", "riverfront-plaza"),
    ]),
    neighborhood("LSU Lakes", "lsu-lakes", [
      spot("University Lakes Drive", "university-lakes-drive"),
      spot("Perkins Road Overlook", "perkins-road-overlook"),
    ]),
  ]),
  city("usa", "USA", "arkansas", "Arkansas", "little-rock", "Little Rock", [
    neighborhood("River Market", "river-market", [
      spot("Riverfront Park", "riverfront-park"),
      spot("Clinton Park Bridge Context", "clinton-park-bridge-context"),
    ]),
    neighborhood("Hillcrest", "hillcrest", [
      spot("Kavanaugh Boulevard", "kavanaugh-boulevard"),
      spot("Big Dam Bridge View", "big-dam-bridge-view"),
    ]),
  ]),
  city("usa", "USA", "arkansas", "Arkansas", "bentonville", "Bentonville", [
    neighborhood("Downtown Bentonville", "downtown-bentonville", [
      spot("Town Square", "town-square"),
      spot("A Street Brick Core", "a-street-brick-core"),
    ]),
    neighborhood("Crystal Bridges", "crystal-bridges", [
      spot("Crystal Bridges Entrance Road", "crystal-bridges-entrance-road"),
      spot("Museum Pond Edge", "museum-pond-edge"),
    ]),
  ]),
  city("usa", "USA", "kentucky", "Kentucky", "louisville", "Louisville", [
    neighborhood("NuLu", "nulu", [
      spot("East Market Brick Row", "east-market-brick-row"),
      spot("Waterfront Park Great Lawn", "waterfront-park-great-lawn"),
    ]),
    neighborhood("Highlands", "highlands", [
      spot("Cherokee Park Loop", "cherokee-park-loop"),
      spot("Bardstown Road", "bardstown-road"),
    ]),
  ]),
  city("usa", "USA", "kentucky", "Kentucky", "lexington", "Lexington", [
    neighborhood("Downtown Lexington", "downtown-lexington", [
      spot("Main Street Core", "main-street-core"),
      spot("Thoroughbred Park", "thoroughbred-park"),
    ]),
    neighborhood("Chevy Chase", "chevy-chase", [
      spot("Ashland Estate Edge", "ashland-estate-edge"),
      spot("Keeneland Stone Gates", "keeneland-stone-gates"),
    ]),
  ]),
  city("usa", "USA", "oklahoma", "Oklahoma", "oklahoma-city", "Oklahoma City", [
    neighborhood("Downtown OKC", "downtown-okc", [
      spot("Scissortail Park", "scissortail-park"),
      spot("Devon Plaza", "devon-plaza"),
    ]),
    neighborhood("Bricktown", "bricktown", [
      spot("Bricktown Canal Edge", "bricktown-canal-edge"),
      spot("Main Street Skyline", "main-street-skyline"),
    ]),
  ]),
  city("usa", "USA", "oklahoma", "Oklahoma", "tulsa", "Tulsa", [
    neighborhood("Downtown Tulsa", "downtown-tulsa", [
      spot("Art Deco Core", "art-deco-core"),
      spot("Boston Avenue Stretch", "boston-avenue-stretch"),
    ]),
    neighborhood("Cherry Street", "cherry-street", [
      spot("Gathering Place Edge", "gathering-place-edge"),
      spot("Utica Square", "utica-square"),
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
  city("usa", "USA", "texas", "Texas", "austin", "Austin", [
    neighborhood("South Congress", "south-congress", [
      spot("South Congress Skyline View", "south-congress-skyline-view"),
      spot("South Congress Storefront Row", "south-congress-storefront-row"),
    ]),
    neighborhood("Tarrytown", "tarrytown", [
      spot("Pennybacker Overlook", "pennybacker-overlook"),
      spot("Lake Austin Boulevard", "lake-austin-boulevard"),
    ]),
  ]),
  city("usa", "USA", "texas", "Texas", "san-antonio", "San Antonio", [
    neighborhood("Pearl", "pearl", [
      spot("Pearl District Brick Arches", "pearl-district-brick-arches"),
      spot("Museum Reach Riverfront", "museum-reach-riverfront"),
    ]),
    neighborhood("Alamo Heights", "alamo-heights", [
      spot("Brackenridge Park Stone Bridges", "brackenridge-park-stone-bridges"),
      spot("Broadway Historic Row", "broadway-historic-row"),
    ]),
  ]),
  city("usa", "USA", "texas", "Texas", "fort-worth", "Fort Worth", [
    neighborhood("West 7th", "west-7th", [
      spot("Crockett Row", "crockett-row"),
      spot("Trinity River Trails", "trinity-river-trails"),
    ]),
    neighborhood("Stockyards", "stockyards", [
      spot("Exchange Avenue", "exchange-avenue"),
      spot("Mule Alley", "mule-alley"),
    ]),
  ]),
];
