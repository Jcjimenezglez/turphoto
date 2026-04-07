import { city, neighborhood, spot, type CuratedLocationCity } from "./shared";

export const US_NORTHEAST_CITIES: CuratedLocationCity[] = [
  city("usa", "USA", "maine", "Maine", "portland-me", "Portland", [
    neighborhood("Old Port", "old-port", [
      spot("Commercial Street Waterfront", "commercial-street-waterfront"),
      spot("Exchange Street Brick Core", "exchange-street-brick-core"),
    ]),
    neighborhood("West End", "west-end", [
      spot("Eastern Promenade Overlook", "eastern-promenade-overlook"),
      spot("Congress Street Historic Row", "congress-street-historic-row"),
    ]),
  ]),
  city("usa", "USA", "new-hampshire", "New Hampshire", "portsmouth", "Portsmouth", [
    neighborhood("Downtown Portsmouth", "downtown-portsmouth", [
      spot("Market Square", "market-square"),
      spot("Bow Street Harbor Edge", "bow-street-harbor-edge"),
    ]),
    neighborhood("South End", "south-end", [
      spot("Prescott Park Waterfront", "prescott-park-waterfront"),
      spot("Memorial Bridge View", "memorial-bridge-view"),
    ]),
  ]),
  city("usa", "USA", "vermont", "Vermont", "burlington", "Burlington", [
    neighborhood("Waterfront District", "waterfront-district", [
      spot("Waterfront Park", "waterfront-park"),
      spot("Lake Champlain Promenade", "lake-champlain-promenade"),
    ]),
    neighborhood("South End", "south-end", [
      spot("Pine Street Arts Blocks", "pine-street-arts-blocks"),
      spot("Battery Park Bluff", "battery-park-bluff"),
    ]),
  ]),
  city("usa", "USA", "massachusetts", "Massachusetts", "boston", "Boston", [
    neighborhood("Seaport", "seaport", [
      spot("Fan Pier Harborwalk", "fan-pier-harborwalk"),
      spot("Seaport Boulevard Glass Frontage", "seaport-boulevard-glass-frontage"),
    ]),
    neighborhood("Back Bay", "back-bay", [
      spot("Commonwealth Avenue Mall", "commonwealth-avenue-mall"),
      spot("Beacon Street Row", "beacon-street-row"),
    ]),
  ]),
  city("usa", "USA", "massachusetts", "Massachusetts", "worcester", "Worcester", [
    neighborhood("Canal District", "canal-district", [
      spot("Union Station Plaza", "union-station-plaza"),
      spot("Green Street Warehouses", "green-street-warehouses"),
    ]),
    neighborhood("West End", "west-end", [
      spot("Institute Park", "institute-park"),
      spot("Elm Park Drives", "elm-park-drives"),
    ]),
  ]),
  city("usa", "USA", "rhode-island", "Rhode Island", "providence", "Providence", [
    neighborhood("College Hill", "college-hill", [
      spot("Waterplace Park", "waterplace-park"),
      spot("Benefit Street Historic Row", "benefit-street-historic-row"),
    ]),
    neighborhood("Federal Hill", "federal-hill", [
      spot("Broadway Brick Blocks", "broadway-brick-blocks"),
      spot("State House Approach", "state-house-approach"),
    ]),
  ]),
  city("usa", "USA", "rhode-island", "Rhode Island", "newport", "Newport", [
    neighborhood("Thames Street Waterfront", "thames-street-waterfront", [
      spot("Bowens Wharf", "bowens-wharf"),
      spot("Harborfront Brick Lanes", "harborfront-brick-lanes"),
    ]),
    neighborhood("Bellevue Historic", "bellevue-historic", [
      spot("Ocean Drive Overlook", "ocean-drive-overlook"),
      spot("Cliff Walk Access Road", "cliff-walk-access-road"),
    ]),
  ]),
  city("usa", "USA", "connecticut", "Connecticut", "hartford", "Hartford", [
    neighborhood("Downtown Hartford", "downtown-hartford", [
      spot("Riverfront Plaza", "riverfront-plaza"),
      spot("Bushnell Park Edge", "bushnell-park-edge"),
    ]),
    neighborhood("West End", "west-end", [
      spot("Farmington Avenue Historic Stretch", "farmington-avenue-historic-stretch"),
      spot("Elizabeth Park Approach", "elizabeth-park-approach"),
    ]),
  ]),
  city("usa", "USA", "connecticut", "Connecticut", "new-haven", "New Haven", [
    neighborhood("Yale District", "yale-district", [
      spot("College Street Core", "college-street-core"),
      spot("Chapel Street Historic Facades", "chapel-street-historic-facades"),
    ]),
    neighborhood("East Rock", "east-rock", [
      spot("East Rock Summit View", "east-rock-summit-view"),
      spot("Long Wharf Harbor Edge", "long-wharf-harbor-edge"),
    ]),
  ]),
  city("usa", "USA", "connecticut", "Connecticut", "stamford", "Stamford", [
    neighborhood("Harbor Point", "harbor-point", [
      spot("Harbor Point Marina", "harbor-point-marina"),
      spot("Pacific Street Waterfront", "pacific-street-waterfront"),
    ]),
    neighborhood("Downtown Stamford", "downtown-stamford", [
      spot("Mill River Park", "mill-river-park"),
      spot("Atlantic Street Glass Towers", "atlantic-street-glass-towers"),
    ]),
  ]),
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
  city("usa", "USA", "new-york", "New York", "buffalo", "Buffalo", [
    neighborhood("Canalside", "canalside", [
      spot("Outer Harbor", "outer-harbor"),
      spot("Canalside Boardwalk", "canalside-boardwalk"),
    ]),
    neighborhood("Elmwood Village", "elmwood-village", [
      spot("Delaware Park Edge", "delaware-park-edge"),
      spot("Bidwell Parkway", "bidwell-parkway"),
    ]),
  ]),
  city("usa", "USA", "new-york", "New York", "albany", "Albany", [
    neighborhood("Capitol District", "capitol-district", [
      spot("Empire State Plaza", "empire-state-plaza"),
      spot("State Street Axis", "state-street-axis"),
    ]),
    neighborhood("Warehouse District", "warehouse-district", [
      spot("Corning Preserve Riverfront", "corning-preserve-riverfront"),
      spot("Broadway Warehouse Row", "broadway-warehouse-row"),
    ]),
  ]),
  city("usa", "USA", "new-jersey", "New Jersey", "jersey-city", "Jersey City", [
    neighborhood("Exchange Place", "exchange-place", [
      spot("Exchange Place Waterfront", "exchange-place-waterfront"),
      spot("Hudson River Esplanade", "hudson-river-esplanade"),
    ]),
    neighborhood("Liberty State Park", "liberty-state-park", [
      spot("Liberty State Park Waterfront", "liberty-state-park-waterfront"),
      spot("Morris Canal Promenade", "morris-canal-promenade"),
    ]),
  ]),
  city("usa", "USA", "new-jersey", "New Jersey", "princeton", "Princeton", [
    neighborhood("Palmer Square", "palmer-square", [
      spot("Palmer Square Brick Core", "palmer-square-brick-core"),
      spot("Nassau Street Historic Row", "nassau-street-historic-row"),
    ]),
    neighborhood("Lake Carnegie", "lake-carnegie", [
      spot("Lake Carnegie Overlook", "lake-carnegie-overlook"),
      spot("Princeton University Edge", "princeton-university-edge"),
    ]),
  ]),
  city("usa", "USA", "new-jersey", "New Jersey", "atlantic-city", "Atlantic City", [
    neighborhood("Boardwalk North", "boardwalk-north", [
      spot("Absecon Inlet Marina", "absecon-inlet-marina"),
      spot("Boardwalk Steel Pier Edge", "boardwalk-steel-pier-edge"),
    ]),
    neighborhood("Gardners Basin", "gardners-basin", [
      spot("Gardners Basin Waterfront", "gardners-basin-waterfront"),
      spot("Bungalow Park Stretch", "bungalow-park-stretch"),
    ]),
  ]),
  city("usa", "USA", "pennsylvania", "Pennsylvania", "philadelphia", "Philadelphia", [
    neighborhood("Old City", "old-city", [
      spot("Penns Landing Waterfront", "penns-landing-waterfront"),
      spot("Race Street Pier", "race-street-pier"),
    ]),
    neighborhood("Fairmount", "fairmount", [
      spot("Water Works", "water-works"),
      spot("Boathouse Row View", "boathouse-row-view"),
    ]),
  ]),
  city("usa", "USA", "pennsylvania", "Pennsylvania", "pittsburgh", "Pittsburgh", [
    neighborhood("Strip District", "strip-district", [
      spot("Roberto Clemente Bridge Approach", "roberto-clemente-bridge-approach"),
      spot("Allegheny Riverfront", "allegheny-riverfront"),
    ]),
    neighborhood("North Shore", "north-shore", [
      spot("Point State Park Fountain", "point-state-park-fountain"),
      spot("Riverfront Stadium Walk", "riverfront-stadium-walk"),
    ]),
  ]),
  city("usa", "USA", "delaware", "Delaware", "wilmington", "Wilmington", [
    neighborhood("Riverfront", "riverfront", [
      spot("Wilmington Riverwalk", "wilmington-riverwalk"),
      spot("Tubman Garrett Riverfront Park", "tubman-garrett-riverfront-park"),
    ]),
    neighborhood("Trolley Square", "trolley-square", [
      spot("Delaware Avenue Row", "delaware-avenue-row"),
      spot("Brandywine Park Edge", "brandywine-park-edge"),
    ]),
  ]),
  city("usa", "USA", "delaware", "Delaware", "rehoboth-beach", "Rehoboth Beach", [
    neighborhood("Downtown Rehoboth", "downtown-rehoboth", [
      spot("Rehoboth Boardwalk Edge", "rehoboth-boardwalk-edge"),
      spot("Lake Gerar Access Road", "lake-gerar-access-road"),
    ]),
    neighborhood("North Shore", "north-shore", [
      spot("Gordons Pond Approach", "gordons-pond-approach"),
      spot("Canal Bridge View", "canal-bridge-view"),
    ]),
  ]),
  city("usa", "USA", "maryland", "Maryland", "baltimore", "Baltimore", [
    neighborhood("Fells Point", "fells-point", [
      spot("Inner Harbor Promenade", "inner-harbor-promenade"),
      spot("Broadway Wharf", "broadway-wharf"),
    ]),
    neighborhood("Federal Hill", "federal-hill", [
      spot("Federal Hill Park Overlook", "federal-hill-park-overlook"),
      spot("Canton Waterfront", "canton-waterfront"),
    ]),
  ]),
  city("usa", "USA", "maryland", "Maryland", "annapolis", "Annapolis", [
    neighborhood("Historic District", "historic-district", [
      spot("City Dock", "city-dock"),
      spot("Main Street Harbor Axis", "main-street-harbor-axis"),
    ]),
    neighborhood("Eastport", "eastport", [
      spot("Annapolis Maritime Museum Edge", "annapolis-maritime-museum-edge"),
      spot("Back Creek Marina", "back-creek-marina"),
    ]),
  ]),
  city("usa", "USA", "district-of-columbia", "District of Columbia", "washington-dc", "Washington", [
    neighborhood("Georgetown", "georgetown", [
      spot("Georgetown Waterfront", "georgetown-waterfront"),
      spot("K Street Riverfront", "k-street-riverfront"),
    ]),
    neighborhood("Capitol Hill", "capitol-hill", [
      spot("Capitol Reflecting Pool Axis", "capitol-reflecting-pool-axis"),
      spot("East Capitol Street", "east-capitol-street"),
    ]),
  ]),
  city("usa", "USA", "virginia", "Virginia", "arlington", "Arlington", [
    neighborhood("Rosslyn", "rosslyn", [
      spot("Theodore Roosevelt Bridge View", "theodore-roosevelt-bridge-view"),
      spot("Georgetown Waterfront Outlook", "georgetown-waterfront-outlook"),
    ]),
    neighborhood("Crystal City", "crystal-city", [
      spot("Long Bridge Park", "long-bridge-park"),
      spot("Mount Vernon Trail Vista", "mount-vernon-trail-vista"),
    ]),
  ]),
  city("usa", "USA", "virginia", "Virginia", "richmond", "Richmond", [
    neighborhood("Shockoe Slip", "shockoe-slip", [
      spot("Canal Walk", "canal-walk"),
      spot("Main Street Station Edge", "main-street-station-edge"),
    ]),
    neighborhood("Scotts Addition", "scotts-addition", [
      spot("Belle Isle Bridge Context", "belle-isle-bridge-context"),
      spot("Scott's Addition Brick Core", "scotts-addition-brick-core"),
    ]),
  ]),
  city("usa", "USA", "virginia", "Virginia", "virginia-beach", "Virginia Beach", [
    neighborhood("Oceanfront", "oceanfront", [
      spot("Atlantic Avenue Palm Edge", "atlantic-avenue-palm-edge"),
      spot("Boardwalk Access Lane", "boardwalk-access-lane"),
    ]),
    neighborhood("Chesapeake Bay District", "chesapeake-bay-district", [
      spot("Rudee Inlet Marina", "rudee-inlet-marina"),
      spot("First Landing State Park Road", "first-landing-state-park-road"),
    ]),
  ]),
  city("usa", "USA", "virginia", "Virginia", "charlottesville", "Charlottesville", [
    neighborhood("Downtown Mall", "downtown-mall", [
      spot("Downtown Mall Brick Core", "downtown-mall-brick-core"),
      spot("West Main Arts Corridor", "west-main-arts-corridor"),
    ]),
    neighborhood("University District", "university-district", [
      spot("The Lawn Edge", "the-lawn-edge"),
      spot("Rivanna River Outlook", "rivanna-river-outlook"),
    ]),
  ]),
  city("usa", "USA", "west-virginia", "West Virginia", "charleston-wv", "Charleston", [
    neighborhood("East End", "east-end", [
      spot("Capitol Complex Grounds", "capitol-complex-grounds"),
      spot("Kanawha River Levee", "kanawha-river-levee"),
    ]),
    neighborhood("South Hills", "south-hills", [
      spot("Bridge Road Overlook", "bridge-road-overlook"),
      spot("Spring Hill Vista", "spring-hill-vista"),
    ]),
  ]),
  city("usa", "USA", "west-virginia", "West Virginia", "morgantown", "Morgantown", [
    neighborhood("Downtown Morgantown", "downtown-morgantown", [
      spot("High Street Brick Core", "high-street-brick-core"),
      spot("Mon River Rail Trail Edge", "mon-river-rail-trail-edge"),
    ]),
    neighborhood("Suncrest", "suncrest", [
      spot("Cheat Lake Marina", "cheat-lake-marina"),
      spot("University Town Centre Boulevard", "university-town-centre-boulevard"),
    ]),
  ]),
];
