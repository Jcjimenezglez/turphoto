import "server-only";

import {
  garageListPayloadForCars,
  getGarageCar,
  getGarageListPayload,
  listGarageCarsForClerkUser,
} from "@/lib/garage-persist";
import { listHistoryPhotoSets } from "@/lib/history-photo-sets";
import type { PhotosInitialData } from "@/lib/photos-initial";
import {
  photosGarageCanOverlapAccess,
  photosTabFetchPlan,
  type PhotosTab,
} from "@/lib/photos-tab-fetch";
import { toPublicApiError } from "@/lib/public-api-error";
import { requireToolPageAccess, type ToolAccess } from "@/lib/tool-access";

async function garageInitialFromAccess(
  access: { userId: string; plan: string | null }
): Promise<PhotosInitialData> {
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

export async function loadPhotosBootstrap(
  access: { userId: string; plan: string | null },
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

  return garageInitialFromAccess(access);
}

/** Default Garage tab: account lookup and car list start in the same round-trip. */
export async function loadPhotosGarageOverlapped(clerkUserId: string): Promise<{
  access: ToolAccess;
  initial: PhotosInitialData;
}> {
  const [access, cars] = await Promise.all([
    requireToolPageAccess(),
    listGarageCarsForClerkUser(clerkUserId).catch(() => null),
  ]);
  if (cars === null) {
    return { access, initial: await garageInitialFromAccess(access) };
  }
  try {
    const { cars: listed, quota } = await garageListPayloadForCars(access.userId, cars, access.plan);
    return { access, initial: { kind: "garage", cars: listed, quota } };
  } catch (error) {
    return {
      access,
      initial: {
        kind: "garage",
        cars: [],
        quota: {},
        error: toPublicApiError(error, "Could not load Garage"),
      },
    };
  }
}

export { photosGarageCanOverlapAccess };
