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

async function buildExportImage(
  imageUrl: string,
  options?: {
    format?: "jpeg" | "png";
    width?: number;
    height?: number;
    fit?: "cover" | "contain" | "inside";
  }
) {
  const format = options?.format ?? "jpeg";
  const res = await fetch(imageUrl, {
    headers: { "User-Agent": "Shoturo/1.0" },
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) throw new Error(`Failed to fetch: ${res.status}`);

  const buffer = Buffer.from(await res.arrayBuffer());
  let image = sharp(buffer).rotate();
  const metadata = await image.metadata();
  const width = metadata.width ?? 0;
  const height = metadata.height ?? 0;

  const targetWidth = options?.width ?? TURO_OUT_WIDTH;
  const targetHeight = options?.height ?? TURO_OUT_HEIGHT;
  const fit = options?.fit ?? "cover";

  if (options?.width || options?.height) {
    image = image.resize(targetWidth, targetHeight, {
      fit,
      position: "center",
      background: format === "png" ? { r: 0, g: 0, b: 0, alpha: 0 } : { r: 255, g: 255, b: 255, alpha: 1 },
    });
  } else if (format === "jpeg" && width >= TURO_OUT_WIDTH && height >= TURO_OUT_HEIGHT) {
    image = image.resize(TURO_OUT_WIDTH, TURO_OUT_HEIGHT, { fit: "cover", position: "center" });
  }

  if (format === "png") {
    return {
      buffer: await image.png().toBuffer(),
      contentType: "image/png" as const,
      extension: "png" as const,
    };
  }

  return {
    buffer: await image.jpeg({ quality: 100, mozjpeg: true }).toBuffer(),
    contentType: "image/jpeg" as const,
    extension: "jpg" as const,
  };
}

export async function POST(req: Request) {
  try {
    const access = await requireToolApiAccess();
    if (access instanceof NextResponse) return access;
    void access;

    const body = (await req.json()) as {
      imageUrl?: string;
      fileName?: string;
      images?: Array<{ imageUrl: string; fileName?: string }>;
      archiveName?: string;
      format?: "jpeg" | "png";
      width?: number;
      height?: number;
      fit?: "cover" | "contain" | "inside";
    };
    const format = body.format === "png" ? "png" : "jpeg";

    if (Array.isArray(body.images) && body.images.length > 1) {
      const extension = format === "png" ? "png" : "jpg";
      const usedNames = new Map<string, number>();
      const fileNames = body.images.map((item, index) => {
        const fallback = `photo-${index + 1}.${extension}`;
        const safeName = sanitizeDownloadName(item.fileName, fallback);
        const withExt = safeName.toLowerCase().endsWith(`.${extension}`)
          ? safeName
          : `${safeName.replace(/\.(jpg|jpeg|png)$/i, "")}.${extension}`;
        const key = withExt.toLowerCase();
        const seen = usedNames.get(key) ?? 0;
        usedNames.set(key, seen + 1);
        if (seen === 0) return withExt;
        return withExt.replace(new RegExp(`\\.${extension}$`, "i"), `-${seen + 1}.${extension}`);
      });
      const zip = new JSZip();
      await Promise.all(
        body.images.map(async (item, index) => {
          const exported = await buildExportImage(item.imageUrl, {
            format,
            width: body.width,
            height: body.height,
            fit: body.fit,
          });
          zip.file(fileNames[index]!, exported.buffer);
        })
      );
      const archive = await zip.generateAsync({
        type: "nodebuffer",
        compression: "DEFLATE",
        compressionOptions: { level: 6 },
      });
      const safeArchiveName = sanitizeDownloadName(body.archiveName, "shoturo-export.zip");
      return new NextResponse(new Uint8Array(archive), {
        headers: {
          "Content-Type": "application/zip",
          "Content-Disposition": `attachment; filename="${safeArchiveName.endsWith(".zip") ? safeArchiveName : `${safeArchiveName}.zip`}"`,
        },
      });
    }

    if (!body.imageUrl) {
      return NextResponse.json({ error: "imageUrl required" }, { status: 400 });
    }
    const exported = await buildExportImage(body.imageUrl, {
      format,
      width: body.width,
      height: body.height,
      fit: body.fit,
    });
    const safeFileName = sanitizeDownloadName(body.fileName, `photo.${exported.extension}`);
    const withExt = safeFileName.endsWith(`.${exported.extension}`)
      ? safeFileName
      : `${safeFileName.replace(/\.(jpg|jpeg|png)$/i, "")}.${exported.extension}`;

    return new NextResponse(new Blob([new Uint8Array(exported.buffer)]), {
      headers: {
        "Content-Type": exported.contentType,
        "Content-Disposition": `attachment; filename="${withExt}"`,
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
