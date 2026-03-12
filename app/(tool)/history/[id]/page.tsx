import { auth } from "@clerk/nextjs/server";
import { notFound, redirect } from "next/navigation";
import { getOrCreateUser } from "@/lib/supabase/user";
import { createAdminClient } from "@/lib/supabase/admin";
import { SessionResultsView } from "@/components/session-results-view";

type Props = { params: Promise<{ id: string }> };

export default async function PhotoSetDetailPage({ params }: Props) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const { id } = await params;
  const user = await getOrCreateUser(userId);
  const supabase = createAdminClient();

  const { data: set } = await supabase
    .from("photo_sets")
    .select("id, title, original_urls, enhanced_urls, background_preset, photos_json, created_at")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (!set) notFound();

  return (
    <div className="flex flex-1 flex-col min-h-0 overflow-hidden">
      <SessionResultsView set={set} />
    </div>
  );
}
