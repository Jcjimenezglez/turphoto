/**
 * Options for the create flow - backgrounds, lighting, styles.
 * Used by both wizard UI and enhancement.
 */

import { Sun, SunMoon, Lamp, Moon, Cloud, Sunrise, Sunset, Sparkles, MapPin, Waves, Building2, TreePine, Route, Sailboat, LayoutGrid, ImageIcon, type LucideIcon } from "lucide-react";
import { BACKGROUNDS, LIGHTING } from "./turo-enhance";

export type BackgroundOption = {
  id: string;
  label: string;
  desc: string;
  icon: string;
  gradient: string;
  group?: string;
  tags?: string[];
};

export type LocationPickerOption = {
  id: string;
  label: string;
  desc?: string;
  icon: LucideIcon;
  tags?: string[];
};

export const AUTO_LOCATION_ID = "auto";

const LOCATION_FILTERS = ["ocean", "urban", "nature", "bridge", "marina", "studio"] as const;
export type LocationFilter = (typeof LOCATION_FILTERS)[number];
export const LOCATION_FILTER_LABELS: Record<LocationFilter, string> = {
  ocean: "Ocean view",
  urban: "Urban",
  nature: "Nature",
  bridge: "Bridge",
  marina: "Marina",
  studio: "Studio",
};

export type LightingOption = {
  id: string;
  label: string;
  icon: LucideIcon;
};

// Flat list - each id must exist in BACKGROUNDS (except "auto")
// tags: ocean, urban, nature, bridge, marina, studio
const BACKGROUND_OPTIONS_RAW: (BackgroundOption & { tags?: string[] })[] = [
  { id: "none", label: "Keep same", desc: "Just improve", icon: "📷", gradient: "from-slate-500 to-slate-600", tags: [] },
  { id: "south_beach", label: "South Beach", desc: "Art Deco", icon: "🏛️", gradient: "from-pink-400 via-rose-300 to-amber-200", tags: ["ocean", "urban"] },
  { id: "south_beach_ocean_drive", label: "Ocean Drive", desc: "Art Deco street", icon: "🏛️", gradient: "from-pink-400 to-rose-400", group: "south_beach", tags: ["ocean", "urban"] },
  { id: "south_beach_beachfront", label: "Lummus Park", desc: "South Beach oceanfront", icon: "🌊", gradient: "from-cyan-400 to-amber-300", group: "south_beach", tags: ["ocean"] },
  { id: "rickenbacker", label: "Rickenbacker Causeway", desc: "Bridge to Key Biscayne", icon: "🌉", gradient: "from-sky-500 to-blue-600", tags: ["bridge", "ocean"] },
  { id: "rickenbacker_skyline", label: "Rickenbacker Bridge", desc: "Skyline from causeway", icon: "🌉", gradient: "from-sky-600 to-blue-700", group: "rickenbacker", tags: ["bridge", "ocean"] },
  { id: "rickenbacker_water", label: "Hobie Beach", desc: "Under Rickenbacker", icon: "🌊", gradient: "from-blue-500 to-cyan-600", group: "rickenbacker", tags: ["ocean"] },
  { id: "brickell", label: "Brickell", desc: "Financial district", icon: "🏙️", gradient: "from-indigo-600 to-slate-700", tags: ["urban"] },
  { id: "brickell_skyline", label: "Brickell Bay Drive", desc: "Waterfront skyline", icon: "🏙️", gradient: "from-indigo-700 to-slate-800", group: "brickell", tags: ["urban"] },
  { id: "brickell_street", label: "Brickell Avenue", desc: "Main boulevard", icon: "🛣️", gradient: "from-slate-600 to-indigo-700", group: "brickell", tags: ["urban"] },
  { id: "venetian", label: "Venetian Causeway", desc: "Islands, bay views", icon: "🌊", gradient: "from-cyan-400 to-teal-600", tags: ["ocean", "marina"] },
  { id: "venetian_waterfront", label: "Venetian Islands", desc: "Waterfront estates", icon: "🌊", gradient: "from-teal-500 to-cyan-500", group: "venetian", tags: ["ocean", "marina"] },
  { id: "old_cutler", label: "Old Cutler Road", desc: "Coral Gables", icon: "🌳", gradient: "from-emerald-600 to-green-800", tags: ["nature"] },
  { id: "old_cutler_tunnel", label: "Old Cutler Banyan Tunnel", desc: "Tree canopy road", icon: "🌳", gradient: "from-emerald-700 to-green-900", group: "old_cutler", tags: ["nature"] },
  { id: "miami_beach", label: "Miami Beach", desc: "Ocean, palms", icon: "☀️", gradient: "from-amber-400 via-orange-300 to-rose-300", tags: ["ocean"] },
  { id: "miami_beach_palms", label: "North Beach", desc: "Miami Beach north", icon: "☀️", gradient: "from-amber-500 to-orange-400", group: "miami_beach", tags: ["ocean"] },
  { id: "miami_beach_boardwalk", label: "Miami Beach Boardwalk", desc: "Ocean Drive boardwalk", icon: "🪵", gradient: "from-rose-400 to-amber-400", group: "miami_beach", tags: ["ocean"] },
  { id: "wynwood", label: "Wynwood", desc: "Arts district", icon: "🎨", gradient: "from-fuchsia-500 via-pink-400 to-orange-400", tags: ["urban"] },
  { id: "wynwood_mural", label: "Wynwood Walls", desc: "Mural park", icon: "🎨", gradient: "from-violet-500 to-pink-500", group: "wynwood", tags: ["urban"] },
  { id: "key_biscayne", label: "Key Biscayne", desc: "Island, Crandon Park", icon: "🏝️", gradient: "from-cyan-500 to-teal-600", tags: ["ocean"] },
  { id: "key_biscayne_lighthouse", label: "Bill Baggs Cape Florida", desc: "Lighthouse park", icon: "🗼", gradient: "from-cyan-600 to-blue-600", group: "key_biscayne", tags: ["ocean"] },
  { id: "coconut_grove", label: "Coconut Grove", desc: "Marina village", icon: "⛵", gradient: "from-blue-400 to-emerald-500", tags: ["marina", "ocean"] },
  { id: "coconut_grove_marina", label: "Dinner Key Marina", desc: "Coconut Grove", icon: "⛵", gradient: "from-blue-500 to-teal-500", group: "coconut_grove", tags: ["marina", "ocean"] },
  { id: "macarthur", label: "MacArthur Causeway", desc: "Bridge to Miami Beach", icon: "🌉", gradient: "from-slate-500 to-blue-600", tags: ["bridge", "ocean"] },
  { id: "macarthur_skyline", label: "Watson Island", desc: "MacArthur Causeway", icon: "🌉", gradient: "from-slate-600 to-indigo-600", group: "macarthur", tags: ["bridge", "ocean"] },
  { id: "design_district", label: "Design District", desc: "Miami", icon: "🏛️", gradient: "from-stone-400 to-neutral-600", tags: ["urban"] },
  { id: "little_havana", label: "Little Havana", desc: "Calle Ocho", icon: "🇨🇺", gradient: "from-amber-500 via-orange-400 to-rose-400", tags: ["urban"] },
  { id: "bayside", label: "Bayside Marketplace", desc: "Downtown marina", icon: "🛥️", gradient: "from-sky-500 to-blue-600", tags: ["marina", "ocean"] },
  { id: "museum_park", label: "Museum Park", desc: "Downtown waterfront", icon: "🏛️", gradient: "from-slate-500 to-cyan-600", tags: ["ocean", "urban"] },
  { id: "brickell_key", label: "Brickell Key", desc: "Brickell island", icon: "🏝️", gradient: "from-indigo-500 to-cyan-600", tags: ["ocean"] },
  { id: "virginia_key", label: "Virginia Key", desc: "Beach, park", icon: "🏖️", gradient: "from-amber-400 to-cyan-500", tags: ["ocean", "nature"] },
  { id: "collins_ave", label: "Collins Avenue", desc: "Miami Beach oceanfront", icon: "🛣️", gradient: "from-rose-400 to-amber-400", tags: ["ocean", "urban"] },
  { id: "downtown_miami", label: "Downtown Miami", desc: "Government Center", icon: "🏙️", gradient: "from-slate-600 to-indigo-700", tags: ["urban"] },
  { id: "studio", label: "Studio", desc: "White clean", icon: "⬜", gradient: "from-neutral-200 to-neutral-300", tags: ["studio"] },
];

export const BACKGROUND_OPTIONS: BackgroundOption[] = BACKGROUND_OPTIONS_RAW
  .filter((o) => BACKGROUNDS[o.id] != null)
  .map(({ tags, ...rest }) => ({ ...rest, tags }));

function getLocationIcon(id: string): LucideIcon {
  if (id === "none") return ImageIcon;
  if (id.startsWith("studio")) return LayoutGrid;
  if (["south_beach_beachfront", "south_beach", "miami_beach", "miami_beach_palms", "miami_beach_boardwalk", "key_biscayne", "key_biscayne_lighthouse", "virginia_key", "collins_ave", "brickell_key"].includes(id)) return Waves;
  if (["rickenbacker", "rickenbacker_skyline", "rickenbacker_water", "macarthur", "macarthur_skyline"].includes(id)) return Route;
  if (["coconut_grove", "coconut_grove_marina", "bayside", "venetian", "venetian_waterfront"].includes(id)) return Sailboat;
  if (["old_cutler", "old_cutler_tunnel"].includes(id)) return TreePine;
  return Building2;
}

export const TURO_BACKGROUND_OPTIONS: LocationPickerOption[] = [
  { id: AUTO_LOCATION_ID, label: "Pick for me", icon: Sparkles, tags: [] },
  ...BACKGROUND_OPTIONS_RAW.filter((o) => BACKGROUNDS[o.id] != null).map((o) => ({
    id: o.id,
    label: o.label,
    desc: o.desc,
    icon: getLocationIcon(o.id) as LucideIcon,
    tags: o.tags ?? [],
  })),
];

// Lighting - must exist in LIGHTING
// Turo recommends: sunrise, sunset, or total shade
export const LIGHTING_OPTIONS: LightingOption[] = [
  { id: "sunset", label: "Sunset", icon: Sunset },
  { id: "daytime", label: "Day", icon: Sun },
  { id: "golden_hour", label: "Golden", icon: Sun },
  { id: "blue_hour", label: "Blue hour", icon: Moon },
  { id: "overcast", label: "Cloudy", icon: Cloud },
  { id: "night", label: "Night", icon: Moon },
  { id: "dawn", label: "Sunrise", icon: Sunrise },
  { id: "studio", label: "Indoor", icon: Lamp },
].filter((o) => LIGHTING[o.id] != null);

// Turo-recommended lighting: auto first, then manual options (left-to-right, top-to-bottom)
export const AUTO_LIGHTING_ID = "auto";

export const TURO_LIGHTING_OPTIONS: LightingOption[] = [
  { id: AUTO_LIGHTING_ID, label: "Pick for me", icon: Sparkles },
  ...(["dawn", "daytime", "sunset", "overcast", "studio"] as const)
    .map((id) => LIGHTING_OPTIONS.find((o) => o.id === id))
    .filter((o): o is NonNullable<typeof o> => o != null),
];

const LIGHTING_DISPLAY_ID_MAP: Record<string, string> = {
  dawn: "dawn",
  daytime: "daytime",
  golden_hour: "sunset",
  sunset: "sunset",
  blue_hour: "sunset",
  night: "sunset",
  overcast: "overcast",
  studio: "studio",
};

export function getLightingDisplayLabel(lightingId: string | null | undefined): string {
  if (!lightingId || lightingId === AUTO_LIGHTING_ID) return "Pick for me";
  const normalizedId = LIGHTING_DISPLAY_ID_MAP[lightingId] ?? lightingId;
  const opt = TURO_LIGHTING_OPTIONS.find((o) => o.id === normalizedId);
  return opt?.label ?? "Sunset";
}

