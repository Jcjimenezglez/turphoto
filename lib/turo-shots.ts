/**
 * Turo required shots - from official photographer guidelines.
 * https://turo.com/us/en/car-rental/united-states/photographers
 */

export type ShotGroup = "exterior" | "interior" | "extras";

export type TuroShot = {
  id: string;
  label: string;
  group: ShotGroup;
};

export const TURO_REQUIRED_SHOTS: TuroShot[] = [
  // Exterior* (all required)
  { id: "front_3_4", label: "Front 3/4 angle", group: "exterior" },
  { id: "rear_3_4", label: "Rear 3/4 angle", group: "exterior" },
  { id: "front", label: "Front", group: "exterior" },
  { id: "driverside", label: "Driver's side", group: "exterior" },
  { id: "rear", label: "Rear", group: "exterior" },
  { id: "passengerside", label: "Passenger's side", group: "exterior" },
  // Interior
  { id: "fromfrontdoor", label: "View from front door", group: "interior" },
  { id: "frontseats", label: "Front seats", group: "interior" },
  { id: "dashboardbackseat", label: "Dashboard, from mid-backseat", group: "interior" },
  { id: "dashboardcloseup", label: "Dashboard, close-up", group: "interior" },
  { id: "backseats", label: "Back seats, from front side", group: "interior" },
  { id: "trunk", label: "Trunk", group: "interior" },
  // Extras (1-5)
  { id: "hero1", label: "Extra 1", group: "extras" },
  { id: "hero2", label: "Extra 2", group: "extras" },
  { id: "hero3", label: "Extra 3", group: "extras" },
  { id: "hero4", label: "Extra 4", group: "extras" },
  { id: "hero5", label: "Extra 5", group: "extras" },
];

// Turo lighting: "shooting at sunrise, sunset, or total shade"
export const TURO_LIGHTING_IDS = ["sunset", "dawn", "overcast", "studio"] as const;

/**
 * Turo export filename format: {first initial}{last name}_{photo name}.jpg
 * Maps internal shot IDs to Turo-expected export names.
 */
export const TURO_EXPORT_SHOT_NAMES: Record<string, string> = {
  front_3_4: "frontangle",
  rear_3_4: "rearangle",
  front: "front",
  driverside: "driverside",
  rear: "rear",
  passengerside: "passengerside",
  fromfrontdoor: "fromfrontdoor",
  frontseats: "frontseats",
  dashboardbackseat: "dashboardbackseat",
  dashboardcloseup: "dashboardcloseup",
  backseats: "backseats",
  trunk: "trunk",
  hero1: "hero1",
  hero2: "hero2",
  hero3: "hero3",
  hero4: "hero4",
  hero5: "hero5",
};

export function getTuroExportShotName(shotId: string): string {
  return TURO_EXPORT_SHOT_NAMES[shotId] ?? shotId;
}
