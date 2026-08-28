export type PhotosTab = "garage" | "history";

export type PhotosTabFetchPlan = {
  garage: boolean;
  history: boolean;
  folder: boolean;
};

/**
 * Which list APIs the Photos screen should hit for a given tab/folder.
 * Garage and History are not fetched together on first paint.
 */
export function photosTabFetchPlan(
  tab: PhotosTab,
  folderId: string | null | undefined
): PhotosTabFetchPlan {
  if (folderId) {
    return { garage: false, history: false, folder: true };
  }
  if (tab === "history") {
    return { garage: false, history: true, folder: false };
  }
  return { garage: true, history: false, folder: false };
}

/** Default Garage tab can start from Clerk id while account access is still loading. */
export function photosGarageCanOverlapAccess(
  tab: PhotosTab,
  folderId: string | null | undefined
): boolean {
  const plan = photosTabFetchPlan(tab, folderId);
  return plan.garage && !plan.folder && !plan.history;
}

/** History tab and folder views can also start from Clerk id beside access. */
export function photosDataCanOverlapAccess(
  tab: PhotosTab,
  folderId: string | null | undefined
): boolean {
  const plan = photosTabFetchPlan(tab, folderId);
  return plan.garage || plan.history || plan.folder;
}

/** After RSC/cache hydrate, tab switches must not refetch lists already in memory. */
export function photosTabNeedsClientFetch(input: {
  tab: PhotosTab;
  folderId: string | null | undefined;
  skipGarage: boolean;
  skipHistory: boolean;
  garageLoaded: boolean;
  historyLoaded: boolean;
}): { garage: boolean; history: boolean } {
  const plan = photosTabFetchPlan(input.tab, input.folderId);
  return {
    garage: plan.garage && !input.skipGarage && !input.garageLoaded,
    history: plan.history && !input.skipHistory && !input.historyLoaded,
  };
}
