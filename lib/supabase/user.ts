import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Idempotent user bootstrap. New accounts start with zero credits until purchase.
 * Existing rows are never reset or topped up on login.
 */
export async function getOrCreateUser(clerkUserId: string) {
  const supabase = createAdminClient();

  const { data: existing, error: existingError } = await supabase
    .from("users")
    .select("id, credits, plan")
    .eq("clerk_user_id", clerkUserId)
    .maybeSingle();

  if (existingError) {
    console.error("getOrCreateUser lookup error:", existingError);
    throw new Error(existingError.message || "Failed to load user");
  }

  if (existing) {
    return existing;
  }

  const { data: created, error: createError } = await supabase
    .from("users")
    .insert({
      clerk_user_id: clerkUserId,
      credits: 0,
      trial_granted: false,
    })
    .select("id, credits, plan")
    .single();

  if (createError) {
    // Race: another request created the row — load it (do not re-grant credits).
    if (createError.code === "23505") {
      const { data: raced, error: racedError } = await supabase
        .from("users")
        .select("id, credits, plan")
        .eq("clerk_user_id", clerkUserId)
        .single();

      if (racedError || !raced) {
        console.error("getOrCreateUser race lookup error:", racedError);
        throw new Error(racedError?.message || "Failed to create user");
      }
      return raced;
    }

    console.error("getOrCreateUser create error:", createError);
    throw new Error(createError.message || "Failed to create user");
  }

  if (!created) {
    throw new Error("Failed to create user");
  }

  return created;
}
