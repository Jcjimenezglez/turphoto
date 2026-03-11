import { createAdminClient } from "@/lib/supabase/admin";

export async function getOrCreateUser(clerkUserId: string) {
  const supabase = createAdminClient();

  const { data: user, error } = await supabase
    .from("users")
    .upsert({ clerk_user_id: clerkUserId }, { onConflict: "clerk_user_id" })
    .select("id")
    .single();

  if (error || !user) {
    console.error("getOrCreateUser error:", error);
    throw new Error(error?.message || "Failed to create user");
  }

  return user;
}
