import { auth } from "@clerk/nextjs/server";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { getOrCreateUser } from "@/lib/supabase/user";
import { createAdminClient } from "@/lib/supabase/admin";
import { ChevronLeft, Download } from "lucide-react";
import { buttonVariants } from "@/lib/button-variants";

type Props = { params: Promise<{ id: string }> };

export default async function PhotoSetDetailPage({ params }: Props) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const { id } = await params;
  const user = await getOrCreateUser(userId);
  const supabase = createAdminClient();

  const { data: set } = await supabase
    .from("photo_sets")
    .select("id, title, original_urls, enhanced_urls, background_preset, created_at")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (!set) notFound();

  const urls = set.enhanced_urls?.length
    ? set.enhanced_urls
    : set.original_urls ?? [];

  return (
    <div className="flex flex-1 flex-col min-h-0">
      <div className="px-4 py-4 sm:px-6 border-b border-border/60 flex items-center justify-between gap-4">
        <Link
          href="/history"
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          <ChevronLeft className="h-4 w-4 mr-1" />
          Back
        </Link>
        <h1 className="text-lg font-semibold truncate flex-1 text-center">
          {set.title || "Untitled"}
        </h1>
        <div className="w-20" />
      </div>
      <div className="flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {urls.map((url: string, i: number) => (
            <a
              key={i}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-border overflow-hidden bg-muted/30 aspect-square block"
            >
              <img
                src={url}
                alt={`${set.title} ${i + 1}`}
                className="w-full h-full object-cover hover:opacity-90 transition-opacity"
              />
            </a>
          ))}
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          {new Date(set.created_at).toLocaleDateString()} · {urls.length} photos
        </p>
      </div>
    </div>
  );
}
