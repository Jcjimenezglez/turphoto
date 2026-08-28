import "server-only";

import { after } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  GARAGE_MAX_PHOTOS_PER_CAR,
  GARAGE_STORAGE_PREFIX,
  garageCoverPhotoIds,
  garageKnownCoverPhotoIds,
  garageMissingCoverPhotoIds,
  garageCarIdsNeedingCoverFallback,
  garageCoversToPersist,
  garageListCanCountFromPhotoIds,
  garageListRpcCoversToPersist,
  isMissingClerkToolRpc,
  isMissingGarageListRpc,
  mapGarageListRpcRows,
  type GarageIdentity,
  type GarageListRpcRow,
  type GarageSavePhotoInput,
} from "@/lib/garage";
import {
  garageCarQuotaError,
  garagePhotoQuotaError,
  garageQuotaForPlan,
  type GarageQuota,
} from "@/lib/garage-quota";
import { isTransientSupabaseEdgeError, sleepMs } from "@/lib/public-api-error";

const PHOTOS_BUCKET = "photos";
const MAX_COPY_BYTES = 10 * 1024 * 1024;
const COPY_TIMEOUT_MS = 30_000;

export type GarageCarRow = {
  id: string;
  user_id: string;
  title: string;
  make: string | null;
  model: string | null;
  year: number | null;
  listing_url: string | null;
  cover_photo_id: string | null;
  created_at: string;
  updated_at: string;
};

export type GaragePhotoRow = {
  id: string;
  car_id: string;
  user_id: string;
  original_url: string | null;
  enhanced_url: string | null;
  original_path: string | null;
  enhanced_path: string | null;
  source_original_url: string | null;
  source_enhanced_url: string | null;
  shot_id: string | null;
  analysis: unknown;
  sort_index: number;
  created_at: string;
};

function extensionForContentType(contentType: string) {
  if (contentType.includes("png")) return "png";
  if (contentType.includes("webp")) return "webp";
  if (contentType.includes("avif")) return "avif";
  return "jpg";
}

async function fetchImageBytes(url: string) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), COPY_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "image/*,*/*" },
    });
    if (!response.ok) {
      throw new Error(`Could not copy photo (${response.status})`);
    }
    const contentType = (response.headers.get("content-type") || "image/jpeg").split(";")[0]!.trim();
    const buffer = Buffer.from(await response.arrayBuffer());
    if (!buffer.length) throw new Error("Could not copy photo (empty file)");
    if (buffer.length > MAX_COPY_BYTES) {
      throw new Error("Photo is too large to keep in Garage (max 10 MB)");
    }
    return { buffer, contentType };
  } finally {
    clearTimeout(timer);
  }
}

async function copyUrlToGarage(options: {
  userId: string;
  carId: string;
  photoId: string;
  kind: "original" | "enhanced";
  sourceUrl: string;
}) {
  const { buffer, contentType } = await fetchImageBytes(options.sourceUrl);
  const ext = extensionForContentType(contentType);
  const path = `${GARAGE_STORAGE_PREFIX}${options.userId}/${options.carId}/${options.photoId}-${options.kind}.${ext}`;
  const supabase = createAdminClient();
  const { error } = await supabase.storage.from(PHOTOS_BUCKET).upload(path, buffer, {
    contentType,
    upsert: false,
  });
  if (error && !/already exists/i.test(error.message)) {
    throw new Error(error.message || "Failed to store Garage photo");
  }
  const { data } = supabase.storage.from(PHOTOS_BUCKET).getPublicUrl(path);
  return { path, publicUrl: data.publicUrl };
}

async function getUserGarageQuota(userId: string): Promise<GarageQuota> {
  const supabase = createAdminClient();
  const { data, error } = await supabase.from("users").select("plan").eq("id", userId).maybeSingle();
  if (error) throw new Error(error.message || "Failed to load plan");
  return garageQuotaForPlan(typeof data?.plan === "string" ? data.plan : null);
}

async function countGaragePhotos(userId: string, carId?: string) {
  const supabase = createAdminClient();
  let query = supabase.from("garage_photos").select("id", { count: "exact", head: true }).eq("user_id", userId);
  if (carId) query = query.eq("car_id", carId);
  const { count, error } = await query;
  if (error) throw new Error(error.message || "Failed to load Garage photos");
  return count ?? 0;
}

async function countGarageCars(userId: string) {
  const supabase = createAdminClient();
  const { count, error } = await supabase
    .from("garage_cars")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId);
  if (error) throw new Error(error.message || "Failed to load Garage");
  return count ?? 0;
}

export async function getGarageQuotaState(
  userId: string,
  listed?: { carCount: number; photoCount: number },
  knownPlan?: string | null
) {
  const quota =
    knownPlan !== undefined ? garageQuotaForPlan(knownPlan) : await getUserGarageQuota(userId);
  if (listed) {
    return { quota, carCount: listed.carCount, photoCount: listed.photoCount };
  }
  const [carCount, photoCount] = await Promise.all([countGarageCars(userId), countGaragePhotos(userId)]);
  return { quota, carCount, photoCount };
}

type GarageCarListRow = {
  id: string;
  title: string;
  make: string | null;
  model: string | null;
  year: number | null;
  listing_url: string | null;
  cover_photo_id?: string | null;
  created_at: string;
  updated_at: string;
};

async function selectGarageCars(userId: string): Promise<GarageCarListRow[]> {
  const supabase = createAdminClient();
  const fullSelect =
    "id, title, make, model, year, listing_url, cover_photo_id, created_at, updated_at";
  const legacySelect = "id, title, make, model, year, listing_url, created_at, updated_at";
  let lastError: { message?: string; details?: string } | null = null;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const full = await supabase
      .from("garage_cars")
      .select(fullSelect)
      .eq("user_id", userId)
      .order("updated_at", { ascending: false })
      .limit(50);
    let rows = (full.data ?? null) as GarageCarListRow[] | null;
    let error = full.error;
    if (error && /cover_photo_id/i.test(`${error.message} ${error.details ?? ""}`)) {
      const legacy = await supabase
        .from("garage_cars")
        .select(legacySelect)
        .eq("user_id", userId)
        .order("updated_at", { ascending: false })
        .limit(50);
      rows = (legacy.data ?? null) as GarageCarListRow[] | null;
      error = legacy.error;
    }
    if (!error) return rows ?? [];
    lastError = error;
    if (!isTransientSupabaseEdgeError(error) || attempt === 2) break;
    await sleepMs(300 * (attempt + 1));
  }
  throw new Error(lastError?.message || "Failed to load Garage");
}

type GaragePhotoIdRow = {
  id: string;
  car_id: string;
};

type GaragePhotoCoverRow = {
  id: string;
  original_url: string | null;
  enhanced_url: string | null;
};

function coverUrlFromRow(photo: GaragePhotoCoverRow): string | null {
  return photo.enhanced_url || photo.original_url || null;
}

async function selectGaragePhotoCarIds(userId: string, carIds: string[]): Promise<string[]> {
  if (!carIds.length) return [];
  const supabase = createAdminClient();
  let lastError: { message?: string } | null = null;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const result = await supabase
      .from("garage_photos")
      .select("car_id")
      .eq("user_id", userId)
      .in("car_id", carIds);
    if (!result.error) {
      return ((result.data ?? []) as Array<{ car_id: string }>).map((row) => row.car_id);
    }
    lastError = result.error;
    if (!isTransientSupabaseEdgeError(result.error) || attempt === 2) break;
    await sleepMs(300 * (attempt + 1));
  }
  throw new Error(lastError?.message || "Failed to load Garage photo counts");
}

async function selectGaragePhotoIds(userId: string, carIds: string[]): Promise<GaragePhotoIdRow[]> {
  if (!carIds.length) return [];
  const supabase = createAdminClient();
  let lastError: { message?: string } | null = null;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const result = await supabase
      .from("garage_photos")
      .select("id, car_id")
      .eq("user_id", userId)
      .in("car_id", carIds)
      .order("sort_index", { ascending: true });
    if (!result.error) return (result.data ?? []) as GaragePhotoIdRow[];
    lastError = result.error;
    if (!isTransientSupabaseEdgeError(result.error) || attempt === 2) break;
    await sleepMs(300 * (attempt + 1));
  }
  throw new Error(lastError?.message || "Failed to load Garage photos");
}

async function selectGarageCoverRows(userId: string, coverIds: string[]): Promise<GaragePhotoCoverRow[]> {
  if (!coverIds.length) return [];
  const supabase = createAdminClient();
  let lastError: { message?: string } | null = null;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const result = await supabase
      .from("garage_photos")
      .select("id, original_url, enhanced_url")
      .eq("user_id", userId)
      .in("id", coverIds);
    if (!result.error) return (result.data ?? []) as GaragePhotoCoverRow[];
    lastError = result.error;
    if (!isTransientSupabaseEdgeError(result.error) || attempt === 2) break;
    await sleepMs(300 * (attempt + 1));
  }
  throw new Error(lastError?.message || "Failed to load Garage covers");
}

async function listGarageCarsViaClerkRpc(clerkUserId: string): Promise<GarageListCar[] | null> {
  const supabase = createAdminClient();
  let lastError: { message?: string; details?: string; code?: string } | null = null;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const result = await supabase.rpc("list_garage_cars_for_clerk_user", {
      p_clerk_user_id: clerkUserId,
    });
    if (!result.error) {
      const rows = (result.data ?? []) as GarageListRpcRow[];
      const ownerId = rows.find((row) => typeof row.user_id === "string" && row.user_id)?.user_id;
      if (ownerId) persistResolvedGarageCovers(ownerId, garageListRpcCoversToPersist(rows));
      return mapGarageListRpcRows(rows);
    }
    lastError = result.error;
    if (isMissingGarageListRpc(result.error)) return null;
    if (!isTransientSupabaseEdgeError(result.error) || attempt === 2) break;
    await sleepMs(300 * (attempt + 1));
  }
  throw new Error(lastError?.message || "Failed to load Garage");
}

export async function listGarageCarsForClerkUser(clerkUserId: string): Promise<GarageListCar[] | null> {
  return listGarageCarsViaClerkRpc(clerkUserId);
}

async function listGarageCarsViaRpc(userId: string): Promise<GarageListCar[] | null> {
  const supabase = createAdminClient();
  let lastError: { message?: string; details?: string; code?: string } | null = null;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const result = await supabase.rpc("list_garage_cars_for_user", { p_user_id: userId });
    if (!result.error) {
      const rows = (result.data ?? []) as GarageListRpcRow[];
      persistResolvedGarageCovers(userId, garageListRpcCoversToPersist(rows));
      return mapGarageListRpcRows(rows);
    }
    lastError = result.error;
    if (isMissingGarageListRpc(result.error)) return null;
    if (!isTransientSupabaseEdgeError(result.error) || attempt === 2) break;
    await sleepMs(300 * (attempt + 1));
  }
  throw new Error(lastError?.message || "Failed to load Garage");
}

export async function listGarageCars(userId: string) {
  const fromRpc = await listGarageCarsViaRpc(userId);
  if (fromRpc !== null) return fromRpc;

  const cars = await selectGarageCars(userId);
  const carIds = cars.map((car) => car.id);
  if (!carIds.length) return [];

  const knownCoverIds = garageKnownCoverPhotoIds(cars);
  let photoCarIds: string[] = [];
  let knownCoverRows: GaragePhotoCoverRow[] = [];
  let fallbackPhotoIds: GaragePhotoIdRow[] = [];

  if (garageListCanCountFromPhotoIds(cars)) {
    fallbackPhotoIds = await selectGaragePhotoIds(userId, carIds);
    photoCarIds = fallbackPhotoIds.map((row) => row.car_id);
  } else {
    [photoCarIds, knownCoverRows] = await Promise.all([
      selectGaragePhotoCarIds(userId, carIds),
      selectGarageCoverRows(userId, knownCoverIds),
    ]);
    const fallbackCarIds = garageCarIdsNeedingCoverFallback(
      cars,
      knownCoverRows.map((row) => row.id)
    );
    fallbackPhotoIds = fallbackCarIds.length
      ? await selectGaragePhotoIds(userId, fallbackCarIds)
      : [];
  }

  const countByCar = new Map<string, number>();
  for (const carId of photoCarIds) {
    countByCar.set(carId, (countByCar.get(carId) ?? 0) + 1);
  }

  const coverById = new Map<string, string | null>();
  for (const photo of knownCoverRows) {
    coverById.set(photo.id, coverUrlFromRow(photo));
  }

  const idsByCar = new Map<string, string[]>();
  for (const photo of fallbackPhotoIds) {
    const list = idsByCar.get(photo.car_id) ?? [];
    list.push(photo.id);
    idsByCar.set(photo.car_id, list);
  }

  const missingCoverIds = garageMissingCoverPhotoIds(
    garageCoverPhotoIds(cars, fallbackPhotoIds),
    coverById.keys()
  );
  if (missingCoverIds.length) {
    const extraCoverRows = await selectGarageCoverRows(userId, missingCoverIds);
    for (const photo of extraCoverRows) {
      coverById.set(photo.id, coverUrlFromRow(photo));
    }
  }

  const resolvedCoverByCarId = new Map<string, string>();
  const listed = (cars ?? []).map((car) => {
    const ids = idsByCar.get(car.id) ?? [];
    const preferredCoverId =
      typeof car.cover_photo_id === "string" && (coverById.has(car.cover_photo_id) || ids.includes(car.cover_photo_id))
        ? car.cover_photo_id
        : ids[0];
    if (preferredCoverId) resolvedCoverByCarId.set(car.id, preferredCoverId);
    return {
      ...car,
      photoCount: countByCar.get(car.id) ?? ids.length,
      coverUrl: preferredCoverId ? coverById.get(preferredCoverId) ?? null : null,
    };
  });

  persistResolvedGarageCovers(userId, garageCoversToPersist(cars, resolvedCoverByCarId));
  return listed;
}

function persistResolvedGarageCovers(
  userId: string,
  assignments: Array<{ carId: string; coverPhotoId: string }>
) {
  if (!assignments.length) return;
  const run = async () => {
    const supabase = createAdminClient();
    await Promise.all(
      assignments.map((row) =>
        supabase
          .from("garage_cars")
          .update({ cover_photo_id: row.coverPhotoId })
          .eq("id", row.carId)
          .eq("user_id", userId)
      )
    );
  };
  try {
    after(() => {
      void run().catch((error) => {
        console.error("persistResolvedGarageCovers failed:", error);
      });
    });
  } catch {
    void run().catch((error) => {
      console.error("persistResolvedGarageCovers failed:", error);
    });
  }
}

export type GarageListCar = {
  id: string;
  title: string;
  make: string | null;
  model: string | null;
  year: number | null;
  coverUrl: string | null;
  photoCount: number;
};

async function garageListPayloadFromCars(userId: string, cars: GarageListCar[], plan: string | null) {
  const photoCount = cars.reduce((sum, car) => sum + (car.photoCount ?? 0), 0);
  const { quota, carCount } = await getGarageQuotaState(
    userId,
    {
      carCount: cars.length,
      photoCount,
    },
    plan
  );
  return {
    cars: cars.map((car) => ({
      id: car.id,
      title: car.title,
      make: car.make,
      model: car.model,
      year: car.year,
      coverUrl: car.coverUrl,
      photoCount: car.photoCount,
    })) as GarageListCar[],
    quota: {
      ...quota,
      carCount,
      photoCount,
    },
  };
}

export async function getGarageListPayload(userId: string, plan: string | null) {
  return garageListPayloadFromCars(userId, await listGarageCars(userId), plan);
}

export async function garageListPayloadForCars(
  userId: string,
  cars: GarageListCar[],
  plan: string | null
) {
  return garageListPayloadFromCars(userId, cars, plan);
}

export async function getGarageCar(
  userId: string,
  carId: string,
  options?: { fields?: "grid" | "full" }
) {
  const supabase = createAdminClient();
  const carQuery = supabase
    .from("garage_cars")
    .select("id, title, make, model, year, listing_url, cover_photo_id, created_at, updated_at")
    .eq("user_id", userId)
    .eq("id", carId)
    .maybeSingle();

  const photosQuery =
    options?.fields === "grid"
      ? supabase
          .from("garage_photos")
          .select("id, car_id, original_url, enhanced_url, sort_index, created_at")
          .eq("user_id", userId)
          .eq("car_id", carId)
          .order("sort_index", { ascending: true })
          .order("created_at", { ascending: true })
      : supabase
          .from("garage_photos")
          .select(
            "id, car_id, original_url, enhanced_url, original_path, enhanced_path, source_original_url, source_enhanced_url, shot_id, analysis, sort_index, created_at"
          )
          .eq("user_id", userId)
          .eq("car_id", carId)
          .order("sort_index", { ascending: true })
          .order("created_at", { ascending: true });

  const [carResult, photosResult] = await Promise.all([carQuery, photosQuery]);
  if (carResult.error) throw new Error(carResult.error.message || "Failed to load car");
  if (!carResult.data) return null;
  if (photosResult.error) throw new Error(photosResult.error.message || "Failed to load car photos");
  return { car: carResult.data, photos: (photosResult.data ?? []) as GaragePhotoRow[] };
}

export async function getGarageCarForClerkUser(
  clerkUserId: string,
  carId: string
): Promise<{
  car: { id: string; title: string | null; cover_photo_id: string | null } | null;
  photos: Array<{ id: string; original_url: string | null; enhanced_url: string | null }>;
} | null> {
  const supabase = createAdminClient();
  const result = await supabase.rpc("get_garage_folder_for_clerk_user", {
    p_clerk_user_id: clerkUserId,
    p_car_id: carId,
  });
  if (result.error) {
    if (isMissingClerkToolRpc(result.error)) return null;
    throw new Error(result.error.message || "Failed to load car");
  }
  const payload = result.data as {
    car?: { id?: string; title?: string | null; cover_photo_id?: string | null } | null;
    photos?: Array<{ id?: string; original_url?: string | null; enhanced_url?: string | null }>;
  } | null;
  if (!payload?.car?.id) return { car: null, photos: [] };
  return {
    car: {
      id: payload.car.id,
      title: payload.car.title ?? null,
      cover_photo_id: payload.car.cover_photo_id ?? null,
    },
    photos: (payload.photos ?? []).flatMap((photo) =>
      typeof photo.id === "string"
        ? [{ id: photo.id, original_url: photo.original_url ?? null, enhanced_url: photo.enhanced_url ?? null }]
        : []
    ),
  };
}

export async function updateGarageCar(
  userId: string,
  carId: string,
  patch: { title?: string; listingUrl?: string | null; coverPhotoId?: string | null }
) {
  const supabase = createAdminClient();
  const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (typeof patch.title === "string" && patch.title.trim()) {
    updates.title = patch.title.trim().slice(0, 120);
  }
  if (patch.listingUrl !== undefined) {
    updates.listing_url = patch.listingUrl;
  }
  if (patch.coverPhotoId !== undefined) {
    if (patch.coverPhotoId === null) {
      updates.cover_photo_id = null;
    } else {
      const { data: photo, error: photoError } = await supabase
        .from("garage_photos")
        .select("id")
        .eq("id", patch.coverPhotoId)
        .eq("car_id", carId)
        .eq("user_id", userId)
        .maybeSingle();
      if (photoError) throw new Error(photoError.message || "Failed to load cover photo");
      if (!photo) throw new Error("Cover photo must belong to this folder");
      updates.cover_photo_id = photo.id;
    }
  }

  const { data, error } = await supabase
    .from("garage_cars")
    .update(updates)
    .eq("id", carId)
    .eq("user_id", userId)
    .select("id, title, make, model, year, listing_url, cover_photo_id, created_at, updated_at")
    .maybeSingle();

  if (error) throw new Error(error.message || "Failed to update car");
  return data as GarageCarRow | null;
}

export async function deleteGarageCar(userId: string, carId: string) {
  const supabase = createAdminClient();
  const { data: photos, error: photosError } = await supabase
    .from("garage_photos")
    .select("original_path, enhanced_path")
    .eq("user_id", userId)
    .eq("car_id", carId);

  if (photosError) throw new Error(photosError.message || "Failed to load car photos");

  const paths = (photos ?? [])
    .flatMap((photo) => [photo.original_path, photo.enhanced_path])
    .filter((path): path is string => typeof path === "string" && path.startsWith(GARAGE_STORAGE_PREFIX));

  if (paths.length) {
    const { error: removeError } = await supabase.storage.from(PHOTOS_BUCKET).remove(paths);
    if (removeError) throw new Error(removeError.message || "Failed to remove Garage photos");
  }

  await supabase
    .from("garage_cars")
    .update({ cover_photo_id: null })
    .eq("id", carId)
    .eq("user_id", userId);

  const { error } = await supabase.from("garage_cars").delete().eq("id", carId).eq("user_id", userId);
  if (error) throw new Error(error.message || "Failed to delete car");
}

export async function savePhotosToGarage(options: {
  userId: string;
  carId?: string | null;
  identity: GarageIdentity;
  listingUrl?: string | null;
  photos: GarageSavePhotoInput[];
}) {
  const supabase = createAdminClient();
  const photos = options.photos.filter(
    (photo) =>
      (typeof photo.originalUrl === "string" && photo.originalUrl.trim()) ||
      (typeof photo.enhancedUrl === "string" && photo.enhancedUrl.trim())
  );
  if (!photos.length) {
    throw new Error("Pick at least one photo to keep");
  }
  const quota = await getUserGarageQuota(options.userId);
  const totalPhotos = await countGaragePhotos(options.userId);
  if (photos.length > GARAGE_MAX_PHOTOS_PER_CAR) {
    throw new Error(`Garage can keep up to ${GARAGE_MAX_PHOTOS_PER_CAR} photos per car`);
  }

  let carId = options.carId?.trim() || "";
  let existingCoverPhotoId: string | null = null;
  if (carId) {
    const { data: existing, error } = await supabase
      .from("garage_cars")
      .select("id, cover_photo_id")
      .eq("id", carId)
      .eq("user_id", options.userId)
      .maybeSingle();
    if (error) throw new Error(error.message || "Failed to load car");
    if (!existing) throw new Error("Car not found");
    existingCoverPhotoId =
      typeof existing.cover_photo_id === "string" && existing.cover_photo_id.trim()
        ? existing.cover_photo_id.trim()
        : null;
  } else {
    if (totalPhotos + photos.length > quota.maxPhotos) {
      throw new Error(garagePhotoQuotaError(quota));
    }
    const carCount = await countGarageCars(options.userId);
    if (carCount >= quota.maxCars) {
      throw new Error(garageCarQuotaError(quota));
    }

    const { data: created, error } = await supabase
      .from("garage_cars")
      .insert({
        user_id: options.userId,
        title: options.identity.title.slice(0, 120) || "Untitled car",
        make: options.identity.make,
        model: options.identity.model,
        year: options.identity.year,
        listing_url: options.listingUrl ?? null,
      })
      .select("id")
      .single();
    if (error || !created) throw new Error(error?.message || "Failed to create car");
    carId = created.id;
  }

  const { count: photoCount, error: photoCountError } = await supabase
    .from("garage_photos")
    .select("id", { count: "exact", head: true })
    .eq("user_id", options.userId)
    .eq("car_id", carId);
  if (photoCountError) throw new Error(photoCountError.message || "Failed to load car photos");

  const { data: existingPhotos, error: existingError } = await supabase
    .from("garage_photos")
    .select("id, source_original_url, source_enhanced_url, sort_index")
    .eq("user_id", options.userId)
    .eq("car_id", carId);
  if (existingError) throw new Error(existingError.message || "Failed to load car photos");

  const existingEnhanced = new Set(
    (existingPhotos ?? [])
      .map((row) => row.source_enhanced_url)
      .filter((url): url is string => typeof url === "string" && url.length > 0)
  );
  const existingOriginal = new Set(
    (existingPhotos ?? [])
      .map((row) => row.source_original_url)
      .filter((url): url is string => typeof url === "string" && url.length > 0)
  );

  const nextSort =
    (existingPhotos ?? []).reduce((max, row) => Math.max(max, row.sort_index ?? 0), -1) + 1;

  const toInsert = photos.filter((photo) => {
    const enhanced = photo.enhancedUrl?.trim() || "";
    const original = photo.originalUrl?.trim() || "";
    if (enhanced && existingEnhanced.has(enhanced)) return false;
    if (!enhanced && original && existingOriginal.has(original)) return false;
    return true;
  });

  if ((photoCount ?? 0) + toInsert.length > GARAGE_MAX_PHOTOS_PER_CAR) {
    throw new Error(`Garage can keep up to ${GARAGE_MAX_PHOTOS_PER_CAR} photos per car`);
  }
  if (totalPhotos + toInsert.length > quota.maxPhotos) {
    throw new Error(garagePhotoQuotaError(quota));
  }

  const inserted: GaragePhotoRow[] = [];
  for (const [index, photo] of toInsert.entries()) {
    const photoId = crypto.randomUUID();
    const sourceOriginal = photo.originalUrl?.trim() || null;
    const sourceEnhanced = photo.enhancedUrl?.trim() || null;
    let originalUrl: string | null = null;
    let originalPath: string | null = null;
    let enhancedUrl: string | null = null;
    let enhancedPath: string | null = null;

    if (sourceOriginal) {
      const copied = await copyUrlToGarage({
        userId: options.userId,
        carId,
        photoId,
        kind: "original",
        sourceUrl: sourceOriginal,
      });
      originalUrl = copied.publicUrl;
      originalPath = copied.path;
    }
    if (sourceEnhanced) {
      const copied = await copyUrlToGarage({
        userId: options.userId,
        carId,
        photoId,
        kind: "enhanced",
        sourceUrl: sourceEnhanced,
      });
      enhancedUrl = copied.publicUrl;
      enhancedPath = copied.path;
    }

    const { data: row, error } = await supabase
      .from("garage_photos")
      .insert({
        id: photoId,
        car_id: carId,
        user_id: options.userId,
        original_url: originalUrl,
        enhanced_url: enhancedUrl,
        original_path: originalPath,
        enhanced_path: enhancedPath,
        source_original_url: sourceOriginal,
        source_enhanced_url: sourceEnhanced,
        shot_id: photo.shotId ?? null,
        analysis: photo.analysis ?? null,
        sort_index: nextSort + index,
      })
      .select(
        "id, car_id, user_id, original_url, enhanced_url, original_path, enhanced_path, source_original_url, source_enhanced_url, shot_id, analysis, sort_index, created_at"
      )
      .single();

    if (error) throw new Error(error.message || "Failed to save photo to Garage");
    inserted.push(row as GaragePhotoRow);
  }

  const firstPhotoId =
    inserted[0]?.id ??
    (existingPhotos ?? [])
      .slice()
      .sort((a, b) => (a.sort_index ?? 0) - (b.sort_index ?? 0))[0]?.id ??
    null;
  const carPatch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (!existingCoverPhotoId && firstPhotoId) {
    carPatch.cover_photo_id = firstPhotoId;
  }
  await supabase.from("garage_cars").update(carPatch).eq("id", carId).eq("user_id", options.userId);

  const detail = await getGarageCar(options.userId, carId, { fields: "grid" });
  return {
    car: detail?.car ?? null,
    photos: detail?.photos ?? [],
    addedCount: inserted.length,
    skippedCount: photos.length - inserted.length,
  };
}
