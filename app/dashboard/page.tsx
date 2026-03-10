import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { buttonVariants } from "@/lib/button-variants";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Video, Plus } from "lucide-react";

export default async function DashboardPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  // TODO: Fetch videos from Supabase
  const videos: { id: string; title: string; status: string; created_at: string }[] = [];

  return (
    <div className="container px-4 py-8 md:px-6">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
            My Videos
          </h1>
          <p className="text-muted-foreground">
            Create and manage your AI-generated videos.
          </p>
        </div>
        <Link
          href="/create"
          className={buttonVariants({ size: "lg" }) + " min-h-[44px] w-full sm:w-auto inline-flex items-center justify-center gap-2"}
        >
          <Plus className="h-4 w-4" />
          Create Video
        </Link>
      </div>

      {videos.length === 0 ? (
        <Card className="mt-8">
          <CardHeader>
            <Video className="h-12 w-12 text-muted-foreground" />
            <CardTitle>No videos yet</CardTitle>
            <CardDescription>
              Create your first AI video. Describe an idea and we&apos;ll
              generate the script, voiceover, and visuals.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link
              href="/create"
              className={buttonVariants() + " inline-flex items-center gap-2"}
            >
              <Plus className="h-4 w-4" />
              Create your first video
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {videos.map((video) => (
            <Link key={video.id} href={`/create/${video.id}`}>
              <Card className="transition-colors hover:bg-muted/50">
                <CardHeader>
                  <CardTitle className="line-clamp-1">{video.title || "Untitled"}</CardTitle>
                  <CardDescription>
                    {video.status} · {new Date(video.created_at).toLocaleDateString()}
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
