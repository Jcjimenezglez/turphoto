import "server-only";

import { getGarageCar, getGarageListPayload } from "@/lib/garage-persist";
import { listHistoryPhotoSets } from "@/lib/history-photo-sets";
import type { PhotosInitialData } from "@/lib/photos-initial";
import { photosTabFetchPlan, type PhotosTab } from "@/lib/photos-tab-fetch";
import { toPublicApiError } from "@/lib/public-api-error";
import type { ToolAccess } from "@/lib/tool-access";

export async function loadPhotosBootstrap(
  access: ToolAccess,
  tab: PhotosTab,
  folderId: string | null
): Promise<PhotosInitialData> {
  const plan = photosTabFetchPlan(tab, folderId);

  if (plan.folder && folderId) {
    try {
      const detail = await getGarageCar(access.userId, folderId, { fields: "grid" });
      return {
        kind: "folder",
        folderId,
        title: detail?.car?.title ?? null,
        photos: (detail?.photos ?? []).map((photo) => ({
          id: photo.id,
          original_url: photo.original_url,
          enhanced_url: photo.enhanced_url,
        })),
        coverPhotoId:
          typeof detail?.car?.cover_photo_id === "string" ? detail.car.cover_photo_id : null,
      };
    } catch (error) {
      return {
        kind: "folder",
        folderId,
        title: null,
        photos: [],
        coverPhotoId: null,
        error: toPublicApiError(error, "Could not load Garage"),
      };
    }
  }

  if (plan.history) {
    try {
      const sets = await listHistoryPhotoSets(access.userId);
      return { kind: "history", sets };
    } catch (error) {
      return {
        kind: "history",
        sets: [],
        error: toPublicApiError(error, "Could not load History"),
      };
    }
  }

  try {
    const { cars, quota } = await getGarageListPayload(access.userId, access.plan);
    return { kind: "garage", cars, quota };
  } catch (error) {
    return {
      kind: "garage",
      cars: [],
      quota: {},
      error: toPublicApiError(error, "Could not load Garage"),
    };
  }
}
