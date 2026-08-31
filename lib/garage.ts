import { sessionPath } from "@/lib/session-url";

export const GARAGE_STORAGE_PREFIX = "garage/";
export const GARAGE_MAX_CARS = 50;
/** Absolute per-car ceiling; plan quota (see garage-quota) is the real cap. */
export const GARAGE_MAX_PHOTOS_PER_CAR = 600;
export const GARAGE_LISTING_URL_MAX_LENGTH = 2048;

export type GarageIdentity = {
  title: string;
  make: string | null;
  model: string | null;
  year: number | null;
};

export type GarageSavePhotoInput = {
  originalUrl?: string | null;
  enhancedUrl?: string | null;
  shotId?: string | null;
  analysis?: unknown;
  width?: number | null;
  height?: number | null;
};

function trimText(value: string | null | undefined) {
  return typeof value === "string" ? value.trim() : "";
}

export function isGarageStoragePath(path: string | null | undefined): boolean {
  if (typeof path !== "string") return false;
  const normalized = path.replace(/^\/+/, "");
  return normalized === "garage" || normalized.startsWith(GARAGE_STORAGE_PREFIX);
}

export function garageStoragePrefixForUser(userId: string) {
  return `${GARAGE_STORAGE_PREFIX}${userId}/`;
}

export function garageIdentityKey(make?: string | null, model?: string | null): string | null {
  const m = trimText(make).toLowerCase();
  const d = trimText(model).toLowerCase().replace(/_/g, " ").replace(/\s+/g, " ");
  if (!m || !d) return null;
  return `${m}|${d}`;
}

export function normalizeListingUrl(value: string | null | undefined): string | null {
  const trimmed = trimText(value);
  if (!trimmed) return null;

  const candidates = /^https?:\/\//i.test(trimmed) ? [trimmed] : [`https://${trimmed}`];
  for (const candidate of candidates) {
    try {
      const url = new URL(candidate);
      if (url.protocol !== "http:" && url.protocol !== "https:") continue;
      if (!url.hostname.includes(".")) continue;
      if (url.href.length > GARAGE_LISTING_URL_MAX_LENGTH) return null;
      return url.href;
    } catch {
      // try next
    }
  }
  return null;
}

function readString(record: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return null;
}

function readYear(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value) && value >= 1980 && value <= 2035) {
    return Math.round(value);
  }
  if (typeof value === "string" && /^\d{4}$/.test(value.trim())) {
    const year = Number(value.trim());
    if (year >= 1980 && year <= 2035) return year;
  }
  return null;
}

function identityFromUnknown(value: unknown): GarageIdentity | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const nested =
    record.manual_identity && typeof record.manual_identity === "object"
      ? (record.manual_identity as Record<string, unknown>)
      : record.manualIdentity && typeof record.manualIdentity === "object"
        ? (record.manualIdentity as Record<string, unknown>)
        : record.analysis && typeof record.analysis === "object"
          ? (record.analysis as Record<string, unknown>)
          : record.set_context &&
              typeof record.set_context === "object" &&
              (record.set_context as { canonical_analysis?: unknown }).canonical_analysis &&
              typeof (record.set_context as { canonical_analysis?: unknown }).canonical_analysis === "object"
            ? ((record.set_context as { canonical_analysis: Record<string, unknown> }).canonical_analysis)
            : record;

  const make = readString(nested, ["make"]);
  const model = readString(nested, ["model", "modelLabel"]);
  const year =
    readYear(nested.year) ??
    readYear(nested.yearGuess) ??
    readYear(nested.exactYear);
  const title =
    readString(nested, ["carLabel", "title"]) ??
    [make, model?.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()), year ? String(year) : null]
      .filter(Boolean)
      .join(" ");

  if (!make && !model && !title) return null;
  return {
    title: title || "Untitled car",
    make,
    model,
    year,
  };
}

export function garageIdentityFromPhotos(
  photos: Array<{
    manualIdentity?: {
      make?: string | null;
      model?: string | null;
      year?: number | null;
    } | null;
    analysis?: unknown;
    analysisPayload?: unknown;
  }>
): GarageIdentity {
  for (const photo of photos) {
    const fromManual = identityFromUnknown(photo.manualIdentity);
    if (fromManual?.make && fromManual.model) {
      return fromManual;
    }
  }
  for (const photo of photos) {
    const fromPayload = identityFromUnknown(photo.analysisPayload) ?? identityFromUnknown(photo.analysis);
    if (fromPayload?.make && fromPayload.model) {
      return fromPayload;
    }
  }
  return {
    title: "Untitled car",
    make: null,
    model: null,
    year: null,
  };
}

export function garagePhotosToSave(
  photos: GarageSavePhotoInput[],
  options: { keepOriginal: boolean; keepEnhanced: boolean }
): GarageSavePhotoInput[] {
  if (!options.keepOriginal && !options.keepEnhanced) return [];
  const next: GarageSavePhotoInput[] = [];
  for (const photo of photos) {
    const originalUrl = options.keepOriginal ? trimText(photo.originalUrl) : "";
    const enhancedUrl = options.keepEnhanced ? trimText(photo.enhancedUrl) : "";
    if (!originalUrl && !enhancedUrl) continue;
    next.push({
      ...photo,
      originalUrl: originalUrl || null,
      enhancedUrl: enhancedUrl || null,
    });
  }
  return next;
}

export function matchGarageCarId(
  cars: Array<{ id: string; make?: string | null; model?: string | null }>,
  identity: GarageIdentity
): string | null {
  const key = garageIdentityKey(identity.make, identity.model);
  if (!key) return null;
  const match = cars.find((car) => garageIdentityKey(car.make, car.model) === key);
  return match?.id ?? null;
}

export type GarageCoverPhoto = {
  id: string;
  coverUrl: string | null;
};

/** Cover is the first photo unless the host picked another that still exists. */
export function resolveGarageCoverUrl(
  photos: GarageCoverPhoto[],
  coverPhotoId?: string | null
): string | null {
  if (coverPhotoId) {
    const picked = photos.find((photo) => photo.id === coverPhotoId);
    if (picked?.coverUrl) return picked.coverUrl;
  }
  return photos[0]?.coverUrl ?? null;
}

/** Cover ids already known from `garage_cars.cover_photo_id` — fetch those URLs in parallel with counts. */
export function garageKnownCoverPhotoIds(
  cars: Array<{ cover_photo_id?: string | null }>
): string[] {
  const ids: string[] = [];
  const seen = new Set<string>();
  for (const car of cars) {
    const id = typeof car.cover_photo_id === "string" ? car.cover_photo_id.trim() : "";
    if (!id || seen.has(id)) continue;
    seen.add(id);
    ids.push(id);
  }
  return ids;
}

export function garageMissingCoverPhotoIds(neededIds: string[], loadedIds: Iterable<string>): string[] {
  const have = new Set(loadedIds);
  return neededIds.filter((id) => !have.has(id));
}

/** Folders whose cover URL is not already loaded — only those need photo-id rows. */
export function garageCarIdsNeedingCoverFallback(
  cars: Array<{ id: string; cover_photo_id?: string | null }>,
  loadedCoverIds: Iterable<string>
): string[] {
  const have = new Set(loadedCoverIds);
  return cars
    .filter((car) => {
      const id = typeof car.cover_photo_id === "string" ? car.cover_photo_id.trim() : "";
      return !id || !have.has(id);
    })
    .map((car) => car.id);
}

/** When no folder has a stored cover, one photo-id query can count and resolve covers. */
export function garageListCanCountFromPhotoIds(
  cars: Array<{ cover_photo_id?: string | null }>
): boolean {
  return cars.length > 0 && garageKnownCoverPhotoIds(cars).length === 0;
}

/** Persist first-photo covers so the next Garage list skips the photo-id fallback query. */
export function garageCoversToPersist(
  cars: Array<{ id: string; cover_photo_id?: string | null }>,
  resolvedCoverByCarId: Map<string, string>
): Array<{ carId: string; coverPhotoId: string }> {
  const out: Array<{ carId: string; coverPhotoId: string }> = [];
  for (const car of cars) {
    const current = typeof car.cover_photo_id === "string" ? car.cover_photo_id.trim() : "";
    const resolved = resolvedCoverByCarId.get(car.id)?.trim() ?? "";
    if (!resolved || current === resolved || current) continue;
    out.push({ carId: car.id, coverPhotoId: resolved });
  }
  return out;
}

export type GarageListRpcRow = {
  id: string;
  title: string;
  make: string | null;
  model: string | null;
  year: number | null;
  cover_photo_id: string | null;
  resolved_cover_photo_id: string | null;
  photo_count: number;
  cover_url: string | null;
  user_id?: string | null;
};

export function isMissingClerkToolRpc(error: {
  message?: string;
  details?: string;
  code?: string;
} | null) {
  const message = `${error?.code ?? ""} ${error?.message ?? ""} ${error?.details ?? ""}`.toLowerCase();
  return (
    message.includes("list_garage_cars_for_user") ||
    message.includes("list_garage_cars_for_clerk_user") ||
    message.includes("list_history_photo_sets_for_clerk_user") ||
    message.includes("load_photo_set_for_clerk_user") ||
    message.includes("list_photo_jobs_client_for_clerk_user") ||
    message.includes("get_garage_folder_for_clerk_user") ||
    message.includes("pgrst202") ||
    message.includes("42883")
  );
}

export function isMissingGarageListRpc(error: {
  message?: string;
  details?: string;
  code?: string;
} | null) {
  return isMissingClerkToolRpc(error);
}

export function mapGarageListRpcRows(
  rows: GarageListRpcRow[]
): Array<{
  id: string;
  title: string;
  make: string | null;
  model: string | null;
  year: number | null;
  coverUrl: string | null;
  photoCount: number;
}> {
  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    make: row.make,
    model: row.model,
    year: row.year,
    coverUrl: typeof row.cover_url === "string" && row.cover_url.trim() ? row.cover_url : null,
    photoCount: Number(row.photo_count) || 0,
  }));
}

export function garageListRpcCoversToPersist(
  rows: GarageListRpcRow[]
): Array<{ carId: string; coverPhotoId: string }> {
  return garageCoversToPersist(
    rows.map((row) => ({ id: row.id, cover_photo_id: row.cover_photo_id })),
    new Map(
      rows
        .filter((row) => typeof row.resolved_cover_photo_id === "string" && row.resolved_cover_photo_id)
        .map((row) => [row.id, row.resolved_cover_photo_id as string])
    )
  );
}

/** Photo ids needed to render Garage folder cards — one cover per car, not every URL. */
export function garageCoverPhotoIds(
  cars: Array<{ id: string; cover_photo_id?: string | null }>,
  photos: Array<{ id: string; car_id: string }>
): string[] {
  const idsByCar = new Map<string, string[]>();
  for (const photo of photos) {
    const list = idsByCar.get(photo.car_id) ?? [];
    list.push(photo.id);
    idsByCar.set(photo.car_id, list);
  }

  const coverIds: string[] = [];
  const seen = new Set<string>();
  for (const car of cars) {
    const ids = idsByCar.get(car.id) ?? [];
    const preferred =
      typeof car.cover_photo_id === "string" && ids.includes(car.cover_photo_id)
        ? car.cover_photo_id
        : ids[0];
    if (preferred && !seen.has(preferred)) {
      seen.add(preferred);
      coverIds.push(preferred);
    }
  }
  return coverIds;
}

export function historyPhotoResultsPath(setId: string) {
  return sessionPath(setId);
}

export function garageCarResultsPath(carId: string) {
  return sessionPath(carId);
}

export function garagePhotosToResults(photos: Array<{
  original_url?: string | null;
  enhanced_url?: string | null;
  source_original_url?: string | null;
  source_enhanced_url?: string | null;
  shot_id?: string | null;
}>) {
  return photos.flatMap((photo) => {
    const original = (
      photo.source_original_url ||
      photo.original_url ||
      photo.source_enhanced_url ||
      photo.enhanced_url ||
      ""
    ).trim();
    const enhanced = (photo.source_enhanced_url || photo.enhanced_url || "").trim();
    if (!original && !enhanced) return [];
    return [
      {
        url: original || enhanced,
        enhanced: enhanced || undefined,
        shotId: photo.shot_id ?? undefined,
      },
    ];
  });
}
