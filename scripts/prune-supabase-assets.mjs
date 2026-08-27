#!/usr/bin/env node

import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const bucket = "photos";

function getArgValue(flag, fallback = null) {
  const index = process.argv.indexOf(flag);
  if (index === -1) return fallback;
  return process.argv[index + 1] ?? fallback;
}

function isFlagEnabled(flag) {
  return process.argv.includes(flag);
}

function batch(items, size) {
  const out = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

function getSupabasePhotoObjectPathFromUrl(value) {
  if (typeof value !== "string" || !value.includes("/storage/v1/object/public/photos/")) return null;
  try {
    const url = new URL(value);
    const marker = "/storage/v1/object/public/photos/";
    const idx = url.pathname.indexOf(marker);
    if (idx === -1) return null;
    return decodeURIComponent(url.pathname.slice(idx + marker.length));
  } catch {
    return null;
  }
}

function collectReferencedPaths(sets) {
  const paths = new Set();
  for (const set of sets ?? []) {
    for (const url of set.original_urls ?? []) {
      const path = getSupabasePhotoObjectPathFromUrl(url);
      if (path) paths.add(path);
    }
    for (const entry of set.photos_json ?? []) {
      const path = getSupabasePhotoObjectPathFromUrl(entry?.original_url);
      if (path) paths.add(path);
    }
  }
  return paths;
}

function getPathDateSegment(path) {
  if (typeof path !== "string") return null;
  const parts = path.split("/");
  if (parts.length < 3) return null;
  return /^\d{4}-\d{2}-\d{2}$/.test(parts[1]) ? parts[1] : null;
}

async function listStorageObjectsRecursive(supabase, prefix = "") {
  const objects = [];

  const walk = async (cursor) => {
    const { data, error } = await supabase.storage.from(bucket).list(cursor, {
      limit: 1000,
      sortBy: { column: "name", order: "asc" },
    });
    if (error) throw error;

    for (const item of data ?? []) {
      const fullPath = cursor ? `${cursor}/${item.name}` : item.name;
      if (item.id == null) {
        await walk(fullPath);
      } else {
        objects.push({ path: fullPath });
      }
    }
  };

  await walk(prefix);
  return objects;
}

async function main() {
  if (!supabaseUrl || !supabaseKey) {
    console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
    process.exit(1);
  }

  const retentionDays = Number(getArgValue("--days", "7"));
  const dryRun = isFlagEnabled("--dry-run");
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - retentionDays);
  const cutoffIso = cutoff.toISOString();
  const cutoffDate = cutoffIso.slice(0, 10);

  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const [{ data: activeSets, error: activeError }, { data: expiredSets, error: expiredError }] = await Promise.all([
    supabase
      .from("photo_sets")
      .select("id, user_id, original_urls, photos_json, created_at")
      .gte("created_at", cutoffIso),
    supabase
      .from("photo_sets")
      .select("id, user_id, original_urls, photos_json, created_at")
      .lt("created_at", cutoffIso),
  ]);
  if (activeError) throw activeError;
  if (expiredError) throw expiredError;

  const activePaths = collectReferencedPaths(activeSets);
  const expiredPaths = collectReferencedPaths(expiredSets);
  const storageObjects = await listStorageObjectsRecursive(supabase);

  const toDeleteObjects = storageObjects
    .filter((item) => {
      const path = typeof item.path === "string" ? item.path.replace(/^\/+/, "") : "";
      if (path === "garage" || path.startsWith("garage/")) return false;
      const dateSegment = getPathDateSegment(item.path);
      if (dateSegment && dateSegment < cutoffDate) return true;
      if (!dateSegment && !activePaths.has(item.path)) return true;
      return expiredPaths.has(item.path) && !activePaths.has(item.path);
    })
    .map((item) => item.path);

  const uniqueDeleteObjects = Array.from(new Set(toDeleteObjects));
  const expiredSetIds = (expiredSets ?? []).map((row) => row.id);

  console.log(`Retention cutoff: ${cutoffIso}`);
  console.log(`Active sets kept: ${(activeSets ?? []).length}`);
  console.log(`Expired sets: ${expiredSetIds.length}`);
  console.log(`Storage objects to delete: ${uniqueDeleteObjects.length}`);
  console.log(`Dry run: ${dryRun ? "yes" : "no"}`);

  if (dryRun) return;

  for (const group of batch(uniqueDeleteObjects, 100)) {
    const { error } = await supabase.storage.from(bucket).remove(group);
    if (error) throw error;
  }

  const { error: jobsError } = await supabase
    .from("photo_jobs")
    .delete()
    .lt("created_at", cutoffIso);
  if (jobsError) throw jobsError;

  const { error: setsError } = await supabase
    .from("photo_sets")
    .delete()
    .lt("created_at", cutoffIso);
  if (setsError) throw setsError;

  console.log(`Deleted ${uniqueDeleteObjects.length} storage objects.`);
  console.log(`Deleted ${expiredSetIds.length} expired photo_sets and matching old photo_jobs by date.`);
}

main().catch((error) => {
  console.error("Failed to prune Supabase assets.");
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
