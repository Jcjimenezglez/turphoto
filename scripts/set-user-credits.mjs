#!/usr/bin/env node
/**
 * Set credits for a user by email.
 * Requires: .env.local with NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
 *
 * Usage: node scripts/set-user-credits.mjs <email> <credits>
 * Example: node scripts/set-user-credits.mjs jcjimenezglez@gmail.com 999
 */

import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
import { createClient } from "@supabase/supabase-js";

const email = process.argv[2];
const credits = Number.parseInt(process.argv[3], 10);

if (!email || !Number.isFinite(credits) || credits < 0) {
  console.error("Usage: node scripts/set-user-credits.mjs <email> <credits>");
  console.error("Example: node scripts/set-user-credits.mjs jcjimenezglez@gmail.com 999");
  process.exit(1);
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function main() {
  const { data: users, error } = await supabase
    .from("users")
    .select("id, email, credits")
    .ilike("email", email)
    .limit(1);

  if (error) {
    console.error("Error fetching user:", error.message);
    process.exit(1);
  }

  if (!users?.length) {
    console.error(`No user found with email: ${email}`);
    console.error("The user may need to sign in first so their record is created.");
    process.exit(1);
  }

  const user = users[0];
  const { error: updateError } = await supabase
    .from("users")
    .update({ credits })
    .eq("id", user.id);

  if (updateError) {
    console.error("Error updating credits:", updateError.message);
    process.exit(1);
  }

  console.log(`✓ Updated ${user.email}: ${user.credits ?? 0} → ${credits} photos`);
}

main().catch(console.error);
