import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireToolApiAccess } from "@/lib/tool-access";

// Allow larger uploads for images
export const maxDuration = 60;

const IMAGE_EXTS = new Set(["jpg", "jpeg", "png", "webp", "avif"]);

function sanitizeName(value: string) {
  return value.replace(/[^a-zA-Z0-9._-]+/g, "-");
}

export async function POST(req: Request) {
  try {
    const access = await requireToolApiAccess();
    if (access instanceof NextResponse) return access;
    const supabase = createAdminClient();

    const formData = await req.formData();
    const files = formData.getAll("files") as File[];

    if (!files.length || files.length > 17) {
      return NextResponse.json(
        { error: "Upload 1–17 car photos" },
        { status: 400 }
      );
    }

    const paths: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      const ext = (f.name.split(".").pop() || "").toLowerCase();
      const isImage = f.type.startsWith("image/") || IMAGE_EXTS.has(ext);
      if (!isImage) continue;

      const fileExt = IMAGE_EXTS.has(ext) ? ext : "jpg";
      const objectPath =
        `${access.userId}/${new Date().toISOString().slice(0, 10)}/${randomUUID()}-${sanitizeName(f.name || "photo")}.${fileExt}`;
      const arrayBuffer = await f.arrayBuffer();
      const { error } = await supabase.storage
        .from("photos")
        .upload(objectPath, arrayBuffer, {
          contentType: f.type || `image/${fileExt === "jpg" ? "jpeg" : fileExt}`,
          upsert: false,
        });

      if (error) {
        throw new Error(error.message || "Upload failed");
      }

      const { data } = supabase.storage.from("photos").getPublicUrl(objectPath);
      if (!data?.publicUrl) {
        throw new Error("Upload succeeded but no public URL was returned");
      }
      paths.push(data.publicUrl);
    }

    if (!paths.length) {
      return NextResponse.json(
        { error: "No valid image files" },
        { status: 400 }
      );
    }

    return NextResponse.json({ urls: paths });
  } catch (err) {
    console.error("Upload error:", err);
    const msg = err instanceof Error ? err.message : "Upload failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
