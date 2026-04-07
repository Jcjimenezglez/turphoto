import { city, neighborhood, spot, type CuratedLocationCity } from "./shared";

export const CANADA_CITIES: CuratedLocationCity[] = [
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
  city("canada", "Canada", "british-columbia", "British Columbia", "victoria", "Victoria", [
    neighborhood("James Bay", "james-bay", [
      spot("Inner Harbour Causeway", "inner-harbour-causeway"),
      spot("Legislature Grounds", "legislature-grounds"),
    ]),
    neighborhood("Oak Bay", "oak-bay", [
      spot("Dallas Road Ocean Bluff", "dallas-road-ocean-bluff"),
      spot("Oak Bay Marina", "oak-bay-marina"),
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
  city("canada", "Canada", "saskatchewan", "Saskatchewan", "saskatoon", "Saskatoon", [
    neighborhood("Riversdale", "riversdale", [
      spot("River Landing", "river-landing"),
      spot("Meewasin Trail Edge", "meewasin-trail-edge"),
    ]),
    neighborhood("Nutana", "nutana", [
      spot("Broadway Avenue", "broadway-avenue"),
      spot("University Bridge View", "university-bridge-view"),
    ]),
  ]),
  city("canada", "Canada", "saskatchewan", "Saskatchewan", "regina", "Regina", [
    neighborhood("Cathedral", "cathedral", [
      spot("Wascana Lake Promenade", "wascana-lake-promenade"),
      spot("Legislative Building Approach", "legislative-building-approach"),
    ]),
    neighborhood("Warehouse District", "warehouse-district", [
      spot("Dewdney Avenue Brick Row", "dewdney-avenue-brick-row"),
      spot("Victoria Park Core", "victoria-park-core"),
    ]),
  ]),
  city("canada", "Canada", "manitoba", "Manitoba", "winnipeg", "Winnipeg", [
    neighborhood("Exchange District", "exchange-district", [
      spot("Exchange District Heritage Blocks", "exchange-district-heritage-blocks"),
      spot("Waterfront Drive", "waterfront-drive"),
    ]),
    neighborhood("Osborne Village", "osborne-village", [
      spot("The Forks", "the-forks"),
      spot("Assiniboine Park Footbridge", "assiniboine-park-footbridge"),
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
  city("canada", "Canada", "ontario", "Ontario", "hamilton-on", "Hamilton", [
    neighborhood("Downtown Hamilton", "downtown-hamilton", [
      spot("Bayfront Park", "bayfront-park"),
      spot("King Street Core", "king-street-core"),
    ]),
    neighborhood("West Harbour", "west-harbour", [
      spot("Pier 4 Park", "pier-4-park"),
      spot("Dundurn Castle Approach", "dundurn-castle-approach"),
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
  city("canada", "Canada", "quebec", "Quebec", "quebec-city", "Quebec City", [
    neighborhood("Old Quebec", "old-quebec", [
      spot("Dufferin Terrace", "dufferin-terrace"),
      spot("Chateau Frontenac Axis", "chateau-frontenac-axis"),
    ]),
    neighborhood("Saint-Roch", "saint-roch", [
      spot("Saint-Joseph Street", "saint-joseph-street"),
      spot("Plains of Abraham Edge", "plains-of-abraham-edge"),
    ]),
  ]),
  city("canada", "Canada", "new-brunswick", "New Brunswick", "fredericton", "Fredericton", [
    neighborhood("Downtown Fredericton", "downtown-fredericton", [
      spot("Officers Square", "officers-square"),
      spot("Garrison District", "garrison-district"),
    ]),
    neighborhood("Riverfront", "riverfront", [
      spot("Bill Thorpe Walking Bridge", "bill-thorpe-walking-bridge"),
      spot("Saint John River Trail", "saint-john-river-trail"),
    ]),
  ]),
  city("canada", "Canada", "new-brunswick", "New Brunswick", "moncton", "Moncton", [
    neighborhood("Downtown Moncton", "downtown-moncton", [
      spot("Main Street Civic Core", "main-street-civic-core"),
      spot("Petitcodiac Riverfront", "petitcodiac-riverfront"),
    ]),
    neighborhood("Dieppe", "dieppe", [
      spot("Riverfront Trail", "riverfront-trail"),
      spot("Champlain Place Frontage", "champlain-place-frontage"),
    ]),
  ]),
  city("canada", "Canada", "nova-scotia", "Nova Scotia", "halifax", "Halifax", [
    neighborhood("South End", "south-end", [
      spot("Halifax Waterfront Boardwalk", "halifax-waterfront-boardwalk"),
      spot("Point Pleasant Park Road", "point-pleasant-park-road"),
    ]),
    neighborhood("North End", "north-end", [
      spot("Citadel Hill Outlook", "citadel-hill-outlook"),
      spot("Barrington Street Heritage Row", "barrington-street-heritage-row"),
    ]),
  ]),
  city("canada", "Canada", "prince-edward-island", "Prince Edward Island", "charlottetown", "Charlottetown", [
    neighborhood("Downtown Charlottetown", "downtown-charlottetown", [
      spot("Victoria Row", "victoria-row"),
      spot("Province House Edge", "province-house-edge"),
    ]),
    neighborhood("Waterfront", "waterfront", [
      spot("Confederation Landing", "confederation-landing"),
      spot("Peakes Quay Marina", "peakes-quay-marina"),
    ]),
  ]),
  city(
    "canada",
    "Canada",
    "newfoundland-and-labrador",
    "Newfoundland and Labrador",
    "st-johns",
    "St. John's",
    [
      neighborhood("The Battery", "the-battery", [
        spot("Signal Hill Road Vista", "signal-hill-road-vista"),
        spot("Battery Road Colorful Row", "battery-road-colorful-row"),
      ]),
      neighborhood("Downtown St Johns", "downtown-st-johns", [
        spot("George Street Edge", "george-street-edge"),
        spot("Quidi Vidi Harbour", "quidi-vidi-harbour"),
      ]),
    ]
  ),
  city("canada", "Canada", "yukon", "Yukon", "whitehorse", "Whitehorse", [
    neighborhood("Downtown Whitehorse", "downtown-whitehorse", [
      spot("SS Klondike Waterfront", "ss-klondike-waterfront"),
      spot("Main Street Whitehorse", "main-street-whitehorse"),
    ]),
    neighborhood("Riverdale", "riverdale", [
      spot("Millennium Trail Riverbank", "millennium-trail-riverbank"),
      spot("Yukon River Outlook", "yukon-river-outlook"),
    ]),
  ]),
  city(
    "canada",
    "Canada",
    "northwest-territories",
    "Northwest Territories",
    "yellowknife",
    "Yellowknife",
    [
      neighborhood("Old Town", "old-town", [
        spot("Bush Pilots Monument", "bush-pilots-monument"),
        spot("Floatplane Dock", "floatplane-dock"),
      ]),
      neighborhood("Frame Lake", "frame-lake", [
        spot("Frame Lake Trail", "frame-lake-trail"),
        spot("Ingraham Trail Pullout", "ingraham-trail-pullout"),
      ]),
    ]
  ),
  city("canada", "Canada", "nunavut", "Nunavut", "iqaluit", "Iqaluit", [
    neighborhood("Downtown Iqaluit", "downtown-iqaluit", [
      spot("Apex Road Coastal Overlook", "apex-road-coastal-overlook"),
      spot("Downtown Tundra Edge", "downtown-tundra-edge"),
    ]),
    neighborhood("Apex", "apex", [
      spot("Sylvia Grinnell Approach", "sylvia-grinnell-approach"),
      spot("Frobisher Bay View", "frobisher-bay-view"),
    ]),
  ]),
];
