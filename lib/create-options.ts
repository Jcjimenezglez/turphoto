/**
 * Options for the create flow - backgrounds, lighting, styles.
 * Used by both wizard UI and enhancement.
 */

import { Sun, SunMoon, Lamp, Moon, Cloud, Sunrise, type LucideIcon } from "lucide-react";
import { BACKGROUNDS, LIGHTING, STYLES } from "./turo-enhance";

export type BackgroundOption = {
  id: string;
  label: string;
  desc: string;
  gradient: string;
  icon: string;
  group?: string;
};

export type LightingOption = {
  id: string;
  label: string;
  icon: LucideIcon;
};

export type StyleOption = {
  id: string;
  label: string;
  desc: string;
};

// Flat list - each id must exist in BACKGROUNDS
export const BACKGROUND_OPTIONS: BackgroundOption[] = [
  { id: "none", label: "Keep same", desc: "Just improve", gradient: "from-slate-500 to-slate-600", icon: "📷" },
  { id: "south_beach", label: "South Beach", desc: "Art Deco", gradient: "from-pink-400 via-rose-300 to-amber-200", icon: "🏛️" },
  { id: "south_beach_ocean_drive", label: "Ocean Drive", desc: "Art Deco street", gradient: "from-pink-400 to-rose-400", icon: "🏛️", group: "south_beach" },
  { id: "south_beach_beachfront", label: "Beachfront", desc: "Ocean, palms", gradient: "from-cyan-400 to-amber-300", icon: "🌊", group: "south_beach" },
  { id: "rickenbacker", label: "Rickenbacker", desc: "Skyline, water", gradient: "from-sky-500 to-blue-600", icon: "🌉" },
  { id: "rickenbacker_skyline", label: "From bridge", desc: "Skyline view", gradient: "from-sky-600 to-blue-700", icon: "🌉", group: "rickenbacker" },
  { id: "rickenbacker_water", label: "Water view", desc: "Biscayne Bay", gradient: "from-blue-500 to-cyan-600", icon: "🌊", group: "rickenbacker" },
  { id: "brickell", label: "Brickell", desc: "Downtown", gradient: "from-indigo-600 to-slate-700", icon: "🏙️" },
  { id: "brickell_skyline", label: "Skyline", desc: "Blue hour", gradient: "from-indigo-700 to-slate-800", icon: "🏙️", group: "brickell" },
  { id: "brickell_street", label: "Street", desc: "Urban level", gradient: "from-slate-600 to-indigo-700", icon: "🛣️", group: "brickell" },
  { id: "venetian", label: "Venetian", desc: "Waterfront", gradient: "from-cyan-400 to-teal-600", icon: "🌊" },
  { id: "venetian_waterfront", label: "Waterfront", desc: "Calm water", gradient: "from-teal-500 to-cyan-500", icon: "🌊", group: "venetian" },
  { id: "old_cutler", label: "Old Cutler", desc: "Banyan trees", gradient: "from-emerald-600 to-green-800", icon: "🌳" },
  { id: "old_cutler_tunnel", label: "Banyan tunnel", desc: "Tree canopy", gradient: "from-emerald-700 to-green-900", icon: "🌳", group: "old_cutler" },
  { id: "miami_beach", label: "Miami Beach", desc: "Palms, ocean", gradient: "from-amber-400 via-orange-300 to-rose-300", icon: "☀️" },
  { id: "miami_beach_palms", label: "Palms", desc: "Tropical ocean", gradient: "from-amber-500 to-orange-400", icon: "☀️", group: "miami_beach" },
  { id: "miami_beach_boardwalk", label: "Boardwalk", desc: "Coastal", gradient: "from-rose-400 to-amber-400", icon: "🪵", group: "miami_beach" },
  { id: "studio", label: "Studio", desc: "White clean", gradient: "from-neutral-200 to-neutral-300", icon: "⬜" },
  { id: "studio_white", label: "White", desc: "Seamless", gradient: "from-neutral-100 to-neutral-200", icon: "⬜", group: "studio" },
  { id: "studio_grey", label: "Grey", desc: "Neutral", gradient: "from-neutral-300 to-neutral-400", icon: "🔲", group: "studio" },
].filter((o) => BACKGROUNDS[o.id] != null);

// Lighting - must exist in LIGHTING
export const LIGHTING_OPTIONS: LightingOption[] = [
  { id: "sunset", label: "Sunset", icon: Sun },
  { id: "daytime", label: "Day", icon: Sun },
  { id: "golden_hour", label: "Golden", icon: Sun },
  { id: "blue_hour", label: "Blue hour", icon: Moon },
  { id: "overcast", label: "Overcast", icon: Cloud },
  { id: "night", label: "Night", icon: Moon },
  { id: "dawn", label: "Dawn", icon: Sunrise },
  { id: "studio", label: "Studio", icon: Lamp },
].filter((o) => LIGHTING[o.id] != null);

// Style - must exist in STYLES
export const STYLE_OPTIONS: StyleOption[] = [
  { id: "turo", label: "Turo", desc: "Warm, pro listing" },
  { id: "natural", label: "Natural", desc: "Realistic" },
  { id: "cinematic", label: "Cinematic", desc: "Dramatic" },
  { id: "premium", label: "Premium", desc: "Luxury" },
].filter((o) => STYLES[o.id] != null);
