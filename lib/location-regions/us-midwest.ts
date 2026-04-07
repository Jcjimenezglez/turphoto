import { city, neighborhood, spot, type CuratedLocationCity } from "./shared";

export const US_MIDWEST_CITIES: CuratedLocationCity[] = [
  city("usa", "USA", "ohio", "Ohio", "columbus", "Columbus", [
    neighborhood("Short North", "short-north", [
      spot("Scioto Mile", "scioto-mile"),
      spot("Goodale Park Edge", "goodale-park-edge"),
    ]),
    neighborhood("German Village", "german-village", [
      spot("Schiller Park", "schiller-park"),
      spot("Brick Alley Row", "brick-alley-row"),
    ]),
  ]),
  city("usa", "USA", "ohio", "Ohio", "cleveland", "Cleveland", [
    neighborhood("Ohio City", "ohio-city", [
      spot("Edgewater Park", "edgewater-park"),
      spot("West Side Market Edge", "west-side-market-edge"),
    ]),
    neighborhood("Tremont", "tremont", [
      spot("Professor Avenue", "professor-avenue"),
      spot("Playhouse Square", "playhouse-square"),
    ]),
  ]),
  city("usa", "USA", "ohio", "Ohio", "cincinnati", "Cincinnati", [
    neighborhood("Over-the-Rhine", "over-the-rhine", [
      spot("Washington Park", "washington-park"),
      spot("Vine Street Historic Core", "vine-street-historic-core"),
    ]),
    neighborhood("Hyde Park", "hyde-park", [
      spot("Smale Riverfront Park", "smale-riverfront-park"),
      spot("Eden Park Overlook", "eden-park-overlook"),
    ]),
  ]),
  city("usa", "USA", "michigan", "Michigan", "detroit", "Detroit", [
    neighborhood("Corktown", "corktown", [
      spot("Michigan Avenue Brick Row", "michigan-avenue-brick-row"),
      spot("Detroit Riverwalk", "detroit-riverwalk"),
    ]),
    neighborhood("Midtown", "midtown", [
      spot("Belle Isle Bridge Approach", "belle-isle-bridge-approach"),
      spot("Woodward Avenue Cultural Row", "woodward-avenue-cultural-row"),
    ]),
  ]),
  city("usa", "USA", "michigan", "Michigan", "grand-rapids", "Grand Rapids", [
    neighborhood("Heritage Hill", "heritage-hill", [
      spot("Medical Mile Glass Frontage", "medical-mile-glass-frontage"),
      spot("Fulton Street Hill", "fulton-street-hill"),
    ]),
    neighborhood("East Hills", "east-hills", [
      spot("Ah-Nab-Awen Park", "ah-nab-awen-park"),
      spot("Bridge Street Riverfront", "bridge-street-riverfront"),
    ]),
  ]),
  city("usa", "USA", "michigan", "Michigan", "ann-arbor", "Ann Arbor", [
    neighborhood("Kerrytown", "kerrytown", [
      spot("Detroit Street Market Row", "detroit-street-market-row"),
      spot("Nichols Arboretum Edge", "nichols-arboretum-edge"),
    ]),
    neighborhood("Old West Side", "old-west-side", [
      spot("Main Street Core", "main-street-core"),
      spot("Law Quad Approach", "law-quad-approach"),
    ]),
  ]),
  city("usa", "USA", "indiana", "Indiana", "indianapolis", "Indianapolis", [
    neighborhood("Mass Ave", "mass-ave", [
      spot("Mass Ave Cultural Trail", "mass-ave-cultural-trail"),
      spot("Monument Circle", "monument-circle"),
    ]),
    neighborhood("Fletcher Place", "fletcher-place", [
      spot("Canal Walk", "canal-walk"),
      spot("White River State Park", "white-river-state-park"),
    ]),
  ]),
  city("usa", "USA", "indiana", "Indiana", "bloomington", "Bloomington", [
    neighborhood("Downtown Bloomington", "downtown-bloomington", [
      spot("Kirkwood Avenue", "kirkwood-avenue"),
      spot("Sample Gates", "sample-gates"),
    ]),
    neighborhood("Bryan Park", "bryan-park", [
      spot("Bryan Park Drives", "bryan-park-drives"),
      spot("Griffy Lake Outlook", "griffy-lake-outlook"),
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
  city("usa", "USA", "illinois", "Illinois", "springfield-il", "Springfield", [
    neighborhood("Capitol District", "capitol-district", [
      spot("Illinois State Capitol", "illinois-state-capitol"),
      spot("Capitol Avenue Axis", "capitol-avenue-axis"),
    ]),
    neighborhood("Historic West Side", "historic-west-side", [
      spot("Washington Park", "washington-park"),
      spot("Old State Capitol Edge", "old-state-capitol-edge"),
    ]),
  ]),
  city("usa", "USA", "wisconsin", "Wisconsin", "milwaukee", "Milwaukee", [
    neighborhood("Third Ward", "third-ward", [
      spot("Milwaukee Riverwalk", "milwaukee-riverwalk"),
      spot("Historic Third Ward Brick Core", "historic-third-ward-brick-core"),
    ]),
    neighborhood("East Side", "east-side", [
      spot("Discovery World Lakefront", "discovery-world-lakefront"),
      spot("Milwaukee Art Museum Wing", "milwaukee-art-museum-wing"),
    ]),
  ]),
  city("usa", "USA", "wisconsin", "Wisconsin", "madison", "Madison", [
    neighborhood("Capitol Square", "capitol-square", [
      spot("State Street Core", "state-street-core"),
      spot("Wisconsin State Capitol", "wisconsin-state-capitol"),
    ]),
    neighborhood("Near West", "near-west", [
      spot("Monona Terrace", "monona-terrace"),
      spot("Olbrich Botanical Gardens", "olbrich-botanical-gardens"),
    ]),
  ]),
  city("usa", "USA", "minnesota", "Minnesota", "minneapolis", "Minneapolis", [
    neighborhood("North Loop", "north-loop", [
      spot("Stone Arch Bridge Context", "stone-arch-bridge-context"),
      spot("Washington Avenue Lofts", "washington-avenue-lofts"),
    ]),
    neighborhood("Uptown", "uptown", [
      spot("Bde Maka Ska Shoreline", "bde-maka-ska-shoreline"),
      spot("Walker Art Center Edge", "walker-art-center-edge"),
    ]),
  ]),
  city("usa", "USA", "minnesota", "Minnesota", "st-paul", "St. Paul", [
    neighborhood("Summit Avenue", "summit-avenue", [
      spot("Summit Avenue Mansions", "summit-avenue-mansions"),
      spot("Cathedral of Saint Paul", "cathedral-of-saint-paul"),
    ]),
    neighborhood("Lowertown", "lowertown", [
      spot("Harriet Island", "harriet-island"),
      spot("Union Depot Edge", "union-depot-edge"),
    ]),
  ]),
  city("usa", "USA", "minnesota", "Minnesota", "duluth", "Duluth", [
    neighborhood("Canal Park", "canal-park", [
      spot("Lakewalk Edge", "lakewalk-edge"),
      spot("Aerial Lift Bridge View", "aerial-lift-bridge-view"),
    ]),
    neighborhood("Lincoln Park", "lincoln-park", [
      spot("Enger Tower Road", "enger-tower-road"),
      spot("Park Point Horizon", "park-point-horizon"),
    ]),
  ]),
  city("usa", "USA", "iowa", "Iowa", "des-moines", "Des Moines", [
    neighborhood("East Village", "east-village", [
      spot("Principal Riverwalk", "principal-riverwalk"),
      spot("State Capitol Outlook", "state-capitol-outlook"),
    ]),
    neighborhood("Sherman Hill", "sherman-hill", [
      spot("Pappajohn Sculpture Park", "pappajohn-sculpture-park"),
      spot("Ingersoll Avenue", "ingersoll-avenue"),
    ]),
  ]),
  city("usa", "USA", "iowa", "Iowa", "iowa-city", "Iowa City", [
    neighborhood("Downtown Iowa City", "downtown-iowa-city", [
      spot("Old Capitol", "old-capitol"),
      spot("Clinton Street Core", "clinton-street-core"),
    ]),
    neighborhood("Northside", "northside", [
      spot("Terry Trueblood Lake", "terry-trueblood-lake"),
      spot("Burlington Street Stretch", "burlington-street-stretch"),
    ]),
  ]),
  city("usa", "USA", "missouri", "Missouri", "kansas-city-mo", "Kansas City", [
    neighborhood("Crossroads", "crossroads", [
      spot("Crossroads Brick Core", "crossroads-brick-core"),
      spot("Kauffman Center Edge", "kauffman-center-edge"),
    ]),
    neighborhood("Country Club Plaza", "country-club-plaza", [
      spot("Country Club Plaza Drive", "country-club-plaza-drive"),
      spot("Liberty Memorial Overlook", "liberty-memorial-overlook"),
    ]),
  ]),
  city("usa", "USA", "missouri", "Missouri", "st-louis", "St. Louis", [
    neighborhood("Central West End", "central-west-end", [
      spot("Forest Park Grand Basin", "forest-park-grand-basin"),
      spot("Lindell Boulevard", "lindell-boulevard"),
    ]),
    neighborhood("Soulard", "soulard", [
      spot("Gateway Arch Grounds", "gateway-arch-grounds"),
      spot("Lafayette Square", "lafayette-square"),
    ]),
  ]),
  city("usa", "USA", "kansas", "Kansas", "wichita", "Wichita", [
    neighborhood("Riverside", "riverside", [
      spot("Keeper of the Plains", "keeper-of-the-plains"),
      spot("Arkansas River Bridges", "arkansas-river-bridges"),
    ]),
    neighborhood("Old Town", "old-town", [
      spot("Old Town Brick Row", "old-town-brick-row"),
      spot("Douglas Avenue Core", "douglas-avenue-core"),
    ]),
  ]),
  city("usa", "USA", "kansas", "Kansas", "kansas-city-ks", "Kansas City", [
    neighborhood("Strawberry Hill", "strawberry-hill", [
      spot("Kaw Point", "kaw-point"),
      spot("Summit Street View", "summit-street-view"),
    ]),
    neighborhood("Westheight", "westheight", [
      spot("Downtown KCK Warehouse Row", "downtown-kck-warehouse-row"),
      spot("State Avenue Core", "state-avenue-core"),
    ]),
  ]),
  city("usa", "USA", "nebraska", "Nebraska", "omaha", "Omaha", [
    neighborhood("Old Market", "old-market", [
      spot("Old Market Brick Streets", "old-market-brick-streets"),
      spot("Gene Leahy Mall", "gene-leahy-mall"),
    ]),
    neighborhood("Blackstone", "blackstone", [
      spot("Heartland of America Park", "heartland-of-america-park"),
      spot("Blackstone District", "blackstone-district"),
    ]),
  ]),
  city("usa", "USA", "nebraska", "Nebraska", "lincoln", "Lincoln", [
    neighborhood("Haymarket", "haymarket", [
      spot("Haymarket Brick Blocks", "haymarket-brick-blocks"),
      spot("Pinnacle Bank Arena Edge", "pinnacle-bank-arena-edge"),
    ]),
    neighborhood("Near South", "near-south", [
      spot("Nebraska State Capitol", "nebraska-state-capitol"),
      spot("Pioneers Park", "pioneers-park"),
    ]),
  ]),
  city("usa", "USA", "south-dakota", "South Dakota", "sioux-falls", "Sioux Falls", [
    neighborhood("Downtown Sioux Falls", "downtown-sioux-falls", [
      spot("Falls Park", "falls-park"),
      spot("Phillips Avenue", "phillips-avenue"),
    ]),
    neighborhood("McKennan Park", "mckennan-park", [
      spot("McKennan Park Drives", "mckennan-park-drives"),
      spot("Sertoma Riverfront", "sertoma-riverfront"),
    ]),
  ]),
  city("usa", "USA", "south-dakota", "South Dakota", "rapid-city", "Rapid City", [
    neighborhood("Historic Downtown", "historic-downtown", [
      spot("Main Street Square", "main-street-square"),
      spot("Memorial Park Promenade", "memorial-park-promenade"),
    ]),
    neighborhood("West Boulevard", "west-boulevard", [
      spot("Dinosaur Park Ridge", "dinosaur-park-ridge"),
      spot("Skyline Drive Overlook", "skyline-drive-overlook"),
    ]),
  ]),
  city("usa", "USA", "north-dakota", "North Dakota", "fargo", "Fargo", [
    neighborhood("Downtown Fargo", "downtown-fargo", [
      spot("Broadway Core", "broadway-core"),
      spot("Red River Greenway", "red-river-greenway"),
    ]),
    neighborhood("Hawthorne", "hawthorne", [
      spot("Lindenwood Drive", "lindenwood-drive"),
      spot("North Broadway Archway", "north-broadway-archway"),
    ]),
  ]),
  city("usa", "USA", "north-dakota", "North Dakota", "bismarck", "Bismarck", [
    neighborhood("Cathedral District", "cathedral-district", [
      spot("North Dakota State Capitol", "north-dakota-state-capitol"),
      spot("Downtown Broadway", "downtown-broadway"),
    ]),
    neighborhood("Riverfront", "riverfront", [
      spot("Missouri River Overlook", "missouri-river-overlook"),
      spot("Steamboat Park Edge", "steamboat-park-edge"),
    ]),
  ]),
];
