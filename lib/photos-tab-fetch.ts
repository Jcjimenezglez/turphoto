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
