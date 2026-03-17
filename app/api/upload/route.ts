import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireToolApiAccess } from "@/lib/tool-access";

const IMAGE_EXTS = new Set(["jpg", "jpeg", "png", "webp", "avif"]);

type UploadRequestFile = {
  name?: string;
  type?: string;
  size?: number;
};

function sanitizeName(value: string) {
  return value.replace(/[^a-zA-Z0-9._-]+/g, "-");
}

function getFileExt(file: UploadRequestFile) {
  const ext = (file.name?.split(".").pop() || "").toLowerCase();
  return IMAGE_EXTS.has(ext) ? ext : "jpg";
}

function isValidImage(file: UploadRequestFile) {
  const ext = (file.name?.split(".").pop() || "").toLowerCase();
  return Boolean(file.type?.startsWith("image/")) || IMAGE_EXTS.has(ext);
}

export async function POST(req: Request) {
  try {
    const access = await requireToolApiAccess();
    if (access instanceof NextResponse) return access;
    const supabase = createAdminClient();

    const body = (await req.json().catch(() => null)) as
      | { files?: UploadRequestFile[] }
      | null;
    const files = body?.files ?? [];

    if (!files.length || files.length > 17) {
      return NextResponse.json(
        { error: "Upload 1–17 car photos" },
        { status: 400 }
      );
    }

    const uploads = [];

    for (const file of files) {
      if (!isValidImage(file)) continue;

      const fileExt = getFileExt(file);
      const objectPath =
        `${access.userId}/${new Date().toISOString().slice(0, 10)}/${randomUUID()}-${sanitizeName(file.name || "photo")}.${fileExt}`;

      const { data: signedUpload, error } = await supabase.storage
        .from("photos")
        .createSignedUploadUrl(objectPath);

      if (error || !signedUpload?.token) {
        throw new Error(error?.message || "Failed to prepare upload");
      }

      const { data: publicUrlData } = supabase.storage
        .from("photos")
        .getPublicUrl(objectPath);

      uploads.push({
        path: objectPath,
        token: signedUpload.token,
        publicUrl: publicUrlData.publicUrl,
        contentType: file.type || `image/${fileExt === "jpg" ? "jpeg" : fileExt}`,
      });
    }

    if (!uploads.length) {
      return NextResponse.json(
        { error: "No valid image files" },
        { status: 400 }
      );
    }

    return NextResponse.json({ uploads });
  } catch (err) {
    console.error("Upload preparation error:", err);
    const msg = err instanceof Error ? err.message : "Upload failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
