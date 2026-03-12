#!/usr/bin/env node
/**
 * Delete all files from Supabase "photos" bucket.
 * Run after switching to fal.ai storage for uploads.
 *
 * Usage: node scripts/delete-photos-bucket.mjs
 * Requires: .env.local with NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
 */

import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

async function main() {
  if (!supabaseUrl || !supabaseKey) {
    console.error("❌ Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, supabaseKey);
  const bucket = "photos";
  let totalDeleted = 0;

  console.log(`Deleting all files from bucket "${bucket}"...`);

  const listAll = async (prefix = "") => {
    const { data, error } = await supabase.storage.from(bucket).list(prefix, { limit: 1000 });
    if (error) throw error;
    return data ?? [];
  };

  const deleteRecursive = async (prefix) => {
    const items = await listAll(prefix);
    for (const item of items) {
      const path = prefix ? `${prefix}/${item.name}` : item.name;
      if (item.id === undefined) {
        await deleteRecursive(path);
      } else {
        const { error } = await supabase.storage.from(bucket).remove([path]);
        if (error) {
          console.error(`  Failed to delete ${path}:`, error.message);
        } else {
          totalDeleted++;
          if (totalDeleted % 50 === 0) process.stdout.write(`  Deleted ${totalDeleted} files...\r`);
        }
      }
    }
  };

  try {
    await deleteRecursive("");
    console.log(`\n✅ Deleted ${totalDeleted} files from bucket "${bucket}"`);
  } catch (err) {
    console.error("❌ Error:", err.message);
    process.exit(1);
  }
}

main().catch(console.error);
