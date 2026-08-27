"server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { isGarageStoragePath } from "@/lib/garage";
import { getSupabasePhotoObjectPathFromUrl } from "@/lib/supabase-photo-url";

export const PHOTO_RETENTION_DAYS = 7;

/**
 * Egress / cost note: this module lists the whole `photos/{userId}/` prefix in Storage.
 * That only runs from `cleanupExpiredUserPhotoAssets`, which is called after **creating**
 * a new photo session (POST /api/photo-sets), not on every HTTP request.
 * New captures use fal URLs, so the bucket may be empty or small for many users.
 *
 * Set `SKIP_PHOTO_STORAGE_SWEEP=true` to skip Storage list/remove while still deleting
 * expired `photo_jobs` / `photo_sets` rows (avoids Storage API egress if you no longer
 * write originals to this bucket).
 *
 * Garage assets live under `garage/{userId}/` and are never swept here. History jobs
 * still expire; cars saved to Garage do not.
 */

type PhotoSetRow = {
  id: string;
  original_urls: string[] | null;
  created_at: string;
};

/**
 * Only Supabase Storage URLs produce paths (fal URLs are ignored). We intentionally omit
 * `photos_json` in retention queries to cut egress; originals should live in `original_urls`.
 */
function collectReferencedPaths(sets: PhotoSetRow[]) {
  const paths = new Set<string>();

  for (const set of sets) {
    for (const url of set.original_urls ?? []) {
      const path = getSupabasePhotoObjectPathFromUrl(url);
      if (path) paths.add(path);
    }
  }

  return paths;
}

function batch<T>(items: T[], size: number) {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    out.push(items.slice(i, i + size));
  }
  return out;
}

async function listStorageObjectsRecursive(prefix: string) {
  const supabase = createAdminClient();
  const objects: Array<{ path: string; created_at?: string | null }> = [];

  const walk = async (cursor: string) => {
    const { data, error } = await supabase.storage.from("photos").list(cursor, {
      limit: 1000,
      sortBy: { column: "name", order: "asc" },
    });
    if (error) throw new Error(error.message || "Failed to list storage objects");

    for (const item of data ?? []) {
      const path = cursor ? `${cursor}/${item.name}` : item.name;
      if (item.id === undefined) {
        await walk(path);
      } else {
        objects.push({
          path,
          created_at: typeof item.created_at === "string" ? item.created_at : null,
        });
      }
    }
  };

  await walk(prefix);
  return objects;
}

export async function cleanupExpiredUserPhotoAssets(userId: string, retentionDays = PHOTO_RETENTION_DAYS) {
  const supabase = createAdminClient();
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - retentionDays);
  const cutoffIso = cutoff.toISOString();

  const [{ data: activeSets, error: activeError }, { data: expiredSets, error: expiredError }] = await Promise.all([
    supabase
      .from("photo_sets")
      .select("id, original_urls, created_at")
      .eq("user_id", userId)
      .gte("created_at", cutoffIso),
    supabase
      .from("photo_sets")
      .select("id, original_urls, created_at")
      .eq("user_id", userId)
      .lt("created_at", cutoffIso),
  ]);

  if (activeError) throw new Error(activeError.message || "Failed to load active photo sets");
  if (expiredError) throw new Error(expiredError.message || "Failed to load expired photo sets");

  let deletedStorageObjects = 0;
  if (process.env.SKIP_PHOTO_STORAGE_SWEEP !== "true") {
    const activePaths = collectReferencedPaths((activeSets ?? []) as PhotoSetRow[]);
    const expiredPaths = collectReferencedPaths((expiredSets ?? []) as PhotoSetRow[]);

    const storageObjects = await listStorageObjectsRecursive(userId);
    const expiredStoragePaths = storageObjects
      .filter((item) => {
        if (isGarageStoragePath(item.path)) return false;
        if (activePaths.has(item.path)) return false;
        if (expiredPaths.has(item.path)) return true;
        return Boolean(item.created_at && item.created_at < cutoffIso);
      })
      .map((item) => item.path);

    const uniqueExpiredPaths = Array.from(new Set(expiredStoragePaths));
    for (const group of batch(uniqueExpiredPaths, 100)) {
      const { error } = await supabase.storage.from("photos").remove(group);
      if (error) throw new Error(error.message || "Failed to remove expired storage objects");
    }
    deletedStorageObjects = uniqueExpiredPaths.length;
  }

  const { error: deleteJobsError } = await supabase
    .from("photo_jobs")
    .delete()
    .eq("user_id", userId)
    .lt("created_at", cutoffIso);
  if (deleteJobsError) throw new Error(deleteJobsError.message || "Failed to delete expired photo jobs");

  const { error: deleteSetsError } = await supabase
    .from("photo_sets")
    .delete()
    .eq("user_id", userId)
    .lt("created_at", cutoffIso);
  if (deleteSetsError) throw new Error(deleteSetsError.message || "Failed to delete expired photo sets");

  return {
    deletedStorageObjects,
    deletedPhotoSets: (expiredSets ?? []).length,
  };
}

export async function deleteRemovedPhotoObjects(previousUrls: string[], nextUrls: string[]) {
  const prevPaths = new Set(previousUrls.map((url) => getSupabasePhotoObjectPathFromUrl(url)).filter(Boolean) as string[]);
  const nextPaths = new Set(nextUrls.map((url) => getSupabasePhotoObjectPathFromUrl(url)).filter(Boolean) as string[]);
  const toDelete = [...prevPaths].filter((path) => !nextPaths.has(path));
  if (!toDelete.length) return 0;

  const supabase = createAdminClient();
  for (const group of batch(toDelete, 100)) {
    const { error } = await supabase.storage.from("photos").remove(group);
    if (error) throw new Error(error.message || "Failed to remove replaced photo objects");
  }

  return toDelete.length;
}
