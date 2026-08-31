import {
  KEEP_BACKGROUND_ID,
  KEEP_LIGHTING_ID,
  TURO_LIGHTING_OPTIONS,
} from "@/lib/create-options";
import { isSelectableLocationId, type LocationSelectionMeta } from "@/lib/location-catalog";

export const LAST_EDIT_SELECTION_KEY = "shoturo-last-edit-selection";

export type LastEditSelection = {
  background: string;
  lighting: string;
  locationSelectionMeta: LocationSelectionMeta;
};

export function createDefaultLastEditMeta(
  selectionSource: LocationSelectionMeta["selectionSource"] = "manual"
): LocationSelectionMeta {
  return {
    countrySlug: "usa",
    citySlug: null,
    groupSlug: null,
    tagSlugs: [],
    query: null,
    sort: null,
    usedSearch: false,
    usedFilters: false,
    usedSort: false,
    selectionSource,
  };
}

export function getLastEditSelection(): LastEditSelection | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(LAST_EDIT_SELECTION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") return null;
    const { background, lighting, locationSelectionMeta } = parsed as Record<string, unknown>;
    if (typeof background !== "string" || typeof lighting !== "string") return null;
    const validBg = background === KEEP_BACKGROUND_ID || isSelectableLocationId(background);
    const validLight =
      lighting === KEEP_LIGHTING_ID || TURO_LIGHTING_OPTIONS.some((o) => o.id === lighting);
    if (!validBg || !validLight) return null;
    const meta = locationSelectionMeta as LocationSelectionMeta | undefined;
    return {
      background,
      lighting,
      locationSelectionMeta: meta ?? createDefaultLastEditMeta("manual"),
    };
  } catch {
    return null;
  }
}

export function saveLastEditSelection(selection: LastEditSelection) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LAST_EDIT_SELECTION_KEY, JSON.stringify(selection));
  } catch {
    // ignore localStorage full/disabled
  }
}

/** Survives /home → /c/[id] client navigation; localStorage is invisible during SSR. */
let pendingHomeStarterSelection: LastEditSelection | null = null;

export function queuePendingHomeStarterSelection(selection: LastEditSelection) {
  pendingHomeStarterSelection = selection;
}

export function peekPendingHomeStarterSelection(): LastEditSelection | null {
  return pendingHomeStarterSelection;
}

export function consumePendingHomeStarterSelection(): LastEditSelection | null {
  const value = pendingHomeStarterSelection;
  pendingHomeStarterSelection = null;
  return value;
}

export function getDefaultCreateEditSelection(): LastEditSelection {
  return {
    background: KEEP_BACKGROUND_ID,
    lighting: KEEP_LIGHTING_ID,
    locationSelectionMeta: createDefaultLastEditMeta("manual"),
  };
}

export function getPreferredCreateEditSelection(): LastEditSelection {
  return (
    peekPendingHomeStarterSelection() ??
    getLastEditSelection() ??
    getDefaultCreateEditSelection()
  );
}
