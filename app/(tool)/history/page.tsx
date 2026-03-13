import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getOrCreateUser } from "@/lib/supabase/user";
import { createAdminClient } from "@/lib/supabase/admin";
import { ImageIcon, Plus } from "lucide-react";

const HISTORY_RETENTION_DAYS = 7;

export default async function HistoryPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const user = await getOrCreateUser(userId);
  const supabase = createAdminClient();

  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - HISTORY_RETENTION_DAYS);

  const { data: sets } = await supabase
    .from("photo_sets")
    .select("id, title, original_urls, enhanced_urls, background_preset, status, created_at")
    .eq("user_id", user.id)
    .gte("created_at", cutoff.toISOString())
    .order("created_at", { ascending: false });

  return (
    <div className="flex flex-1 flex-col min-h-0">
      <div className="px-4 py-4 sm:px-6 border-b border-border/60">
        <h1 className="text-lg font-semibold">History</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Your improved photos for Turo from the last {HISTORY_RETENTION_DAYS} days.
        </p>
      </div>
      <div className="flex-1 overflow-y-auto scrollbar-hide">
        {(sets ?? []).length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 px-4 py-12">
            <ImageIcon className="h-12 w-12 text-muted-foreground" />
            <p className="text-sm text-muted-foreground text-center">
              No improved photos yet
            </p>
            <Link
              href="/create"
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-muted/50 px-4 py-2 text-sm font-medium hover:bg-muted transition-colors"
            >
              <Plus className="h-4 w-4" />
              Upload photos
            </Link>
          </div>
        ) : (
          <div className="py-2">
            {(sets ?? []).map((set, i) => {
              const thumb =
                set.enhanced_urls?.[0] || set.original_urls?.[0];
              const count = set.enhanced_urls?.length ?? set.original_urls?.length ?? 0;
              const isAboveFold = i < 5;
              return (
                <Link
                  key={set.id}
                  href={`/history/${set.id}`}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-muted/50 transition-colors border-b border-border/40 last:border-0"
                >
                  <div className="h-12 w-12 shrink-0 rounded-lg overflow-hidden bg-muted">
                    {thumb ? (
                      <img
                        src={`/api/thumb?url=${encodeURIComponent(thumb)}&v=5`}
                        alt=""
                        className="h-full w-full object-cover"
                        loading={isAboveFold ? "eager" : "lazy"}
                        fetchPriority={isAboveFold ? "high" : "low"}
                        decoding="async"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center">
                        <ImageIcon className="h-6 w-6 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">
                      {set.title || "Untitled"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {count} photos · {new Date(set.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
