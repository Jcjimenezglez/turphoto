import { NextResponse } from "next/server";
import JSZip from "jszip";
import sharp from "sharp";
import { requireToolApiAccess } from "@/lib/tool-access";

// Turo export target: 5000×3354 (≈3:2). Never upscale below this — export native if smaller.
const TURO_OUT_WIDTH = 5000;
const TURO_OUT_HEIGHT = 3354;

function sanitizeDownloadName(value: string | undefined, fallback: string) {
  const clean = (value ?? "")
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return clean || fallback;
}

async function buildExportJpeg(imageUrl: string) {
  const res = await fetch(imageUrl, {
    headers: { "User-Agent": "Shoturo/1.0" },
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) throw new Error(`Failed to fetch: ${res.status}`);

  const buffer = Buffer.from(await res.arrayBuffer());
  const image = sharp(buffer).rotate();
  const metadata = await image.metadata();
  const width = metadata.width ?? 0;
  const height = metadata.height ?? 0;

  // Never invent megapixels: only downscale/cover when the source is large enough.
  if (width >= TURO_OUT_WIDTH && height >= TURO_OUT_HEIGHT) {
    return image
      .resize(TURO_OUT_WIDTH, TURO_OUT_HEIGHT, { fit: "cover", position: "center" })
      .jpeg({ quality: 100, mozjpeg: true })
      .toBuffer();
  }

  return image.jpeg({ quality: 100, mozjpeg: true }).toBuffer();
}

export async function POST(req: Request) {
  try {
    const access = await requireToolApiAccess();
    if (access instanceof NextResponse) return access;
    void access;

    const { imageUrl, fileName, images, archiveName } = (await req.json()) as {
      imageUrl?: string;
      fileName?: string;
      images?: Array<{ imageUrl: string; fileName?: string }>;
      archiveName?: string;
    };
    if (Array.isArray(images) && images.length > 1) {
      const zip = new JSZip();
      await Promise.all(
        images.map(async (item, index) => {
          const jpeg = await buildExportJpeg(item.imageUrl);
          const safeName = sanitizeDownloadName(item.fileName, `photo-${index + 1}.jpg`);
          zip.file(safeName.endsWith(".jpg") ? safeName : `${safeName}.jpg`, jpeg);
        })
      );
      const archive = await zip.generateAsync({
        type: "nodebuffer",
        compression: "DEFLATE",
        compressionOptions: { level: 6 },
      });
      const safeArchiveName = sanitizeDownloadName(archiveName, "shoturo-export.zip");
      return new NextResponse(new Uint8Array(archive), {
        headers: {
          "Content-Type": "application/zip",
          "Content-Disposition": `attachment; filename="${safeArchiveName.endsWith(".zip") ? safeArchiveName : `${safeArchiveName}.zip`}"`,
        },
      });
    }

    if (!imageUrl) {
      return NextResponse.json({ error: "imageUrl required" }, { status: 400 });
    }
    const jpeg = await buildExportJpeg(imageUrl);
    const safeFileName = sanitizeDownloadName(fileName, "photo.jpg");

    return new NextResponse(new Blob([new Uint8Array(jpeg)]), {
      headers: {
        "Content-Type": "image/jpeg",
        "Content-Disposition": `attachment; filename="${safeFileName.endsWith(".jpg") ? safeFileName : `${safeFileName}.jpg`}"`,
      },
    });
  } catch (err) {
    console.error("Export error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Export failed" },
      { status: 500 }
    );
  }
}
