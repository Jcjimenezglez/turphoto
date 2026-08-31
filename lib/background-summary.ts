import type { LocationPickerOption } from "@/lib/create-options";
import { KEEP_BACKGROUND_ID } from "@/lib/create-options";
import {
  getStudioColorLabel,
  isColorBackgroundId,
  isTransparentBackgroundId,
  parseColorBackgroundHex,
  STUDIO_BLACK_LOCATION_ID,
  STUDIO_LOCATION_ID,
} from "@/lib/background-modes";
import { getLocationDisplayPath } from "@/lib/location-catalog";

export function getBackgroundSummaryLabel(
  selected: string | null,
  options: LocationPickerOption[] = []
): string {
  if (!selected) return "Choose";
  if (selected === KEEP_BACKGROUND_ID) return "Same background";
  if (selected === STUDIO_LOCATION_ID) return "White studio";
  if (selected === STUDIO_BLACK_LOCATION_ID) return "Black studio";
  if (isTransparentBackgroundId(selected)) return "No background PNG";
  if (isColorBackgroundId(selected)) {
    return getStudioColorLabel(selected) ?? parseColorBackgroundHex(selected) ?? "Custom color";
  }
  const selectedOption = options.find((option) => option.id === selected);
  if (selectedOption) {
    return selectedOption.kind === "spot" && selectedOption.neighborhoodName
      ? `${selectedOption.neighborhoodName} / ${selectedOption.label}`
      : selectedOption.label;
  }
  return getLocationDisplayPath(selected, { includeCountry: false });
}
