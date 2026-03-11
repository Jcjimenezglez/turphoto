import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

// Allow larger uploads for images
export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const formData = await req.formData();
    const files = formData.getAll("files") as File[];

    if (!files.length || files.length > 17) {
      return NextResponse.json(
        { error: "Upload 1–17 car photos" },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();
    const bucket = "photos";
    const paths: string[] = [];

    const allowedMimeTypes = ["image/jpeg", "image/png", "image/webp", "image/avif"];

    // Ensure bucket exists and supports avif (create or update)
    const { data: buckets } = await supabase.storage.listBuckets();
    const bucketExists = buckets?.some((b) => b.name === bucket);
    if (!bucketExists) {
      await supabase.storage.createBucket(bucket, {
        public: true,
        fileSizeLimit: "10MB",
        allowedMimeTypes,
      });
    } else {
      await supabase.storage.updateBucket(bucket, {
        public: true,
        fileSizeLimit: "10MB",
        allowedMimeTypes,
      });
    }

    const imageExts = new Set(["jpg", "jpeg", "png", "webp", "avif"]);
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      const ext = (f.name.split(".").pop() || "").toLowerCase();
      const isImage = f.type.startsWith("image/") || imageExts.has(ext);
      if (!isImage) continue;
      const path = `${userId}/${Date.now()}-${i}.${ext || "jpg"}`;

      const { error } = await supabase.storage
        .from(bucket)
        .upload(path, f, { upsert: false, contentType: f.type });

      if (error) {
        console.error("Upload error:", error);
        return NextResponse.json(
          { error: error.message || "Upload failed" },
          { status: 500 }
        );
      }

      const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(path);
      paths.push(urlData.publicUrl);
    }

    return NextResponse.json({ urls: paths });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
