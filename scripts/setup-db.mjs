#!/usr/bin/env node
/**
 * Setup TurPhoto DB: create storage bucket + photo_sets table.
 * Requires: .env.local with Supabase vars + DATABASE_URL (from Supabase Dashboard → Database → Connection string)
 */

import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { createClient } from "@supabase/supabase-js";
import postgres from "postgres";

const __dirname = dirname(fileURLToPath(import.meta.url));

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const databaseUrl = process.env.DATABASE_URL;

async function createBucket() {
  if (!supabaseUrl || !supabaseKey) {
    console.log("⏭️  Saltando bucket (falta NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY)");
    return;
  }
  const supabase = createClient(supabaseUrl, supabaseKey);
  const { data, error } = await supabase.storage.createBucket("photos", {
    public: true,
    fileSizeLimit: "10MB",
    allowedMimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif"],
  });
  if (error) {
    if (error.message?.includes("already exists")) {
      console.log("✓ Bucket 'photos' ya existe");
    } else {
      console.error("❌ Error creando bucket:", error.message);
    }
  } else {
    console.log("✓ Bucket 'photos' creado");
  }
}

async function runMigration() {
  if (!databaseUrl) {
    console.log("\n⏭️  Saltando tabla photo_sets (falta DATABASE_URL)");
    console.log("   Opción A: Añade DATABASE_URL a .env.local (Supabase → Project Settings → Database → URI)");
    console.log("   Opción B: Pega el SQL en Supabase → SQL Editor → New query:");
    console.log(`\n   ${join(__dirname, "../supabase/migrations/002_photo_sets.sql").replace(/.*Supabase\//, "")}\n`);
    return;
  }
  const sql = postgres(databaseUrl, { max: 1 });
  const migrationPath = join(__dirname, "../supabase/migrations/002_photo_sets.sql");
  const content = readFileSync(migrationPath, "utf-8");
  // Skip storage.buckets block (created via API above)
  const tablePart = content
    .replace(/^-- Storage bucket[\s\S]*?;\s*\n+/m, "")
    .trim();
  try {
    await sql.unsafe(tablePart);
    console.log("✓ Tabla photo_sets creada");
  } catch (err) {
    if (err?.message?.includes("already exists")) {
      console.log("✓ Tabla photo_sets ya existe");
    } else {
      console.error("❌ Error en migración:", err?.message);
    }
  } finally {
    await sql.end();
  }
}

async function main() {
  console.log("TurPhoto DB setup...\n");
  await createBucket();
  await runMigration();
  console.log("\n✅ Listo");
}

main().catch(console.error);
