import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import sharp from "sharp";

// Turo requirements: min 5000px wide, 3000px tall, JPEG max quality
const TURO_MIN_WIDTH = 5000;
const TURO_MIN_HEIGHT = 3000;

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { imageUrl, fileName } = (await req.json()) as {
      imageUrl: string;
      fileName: string;
    };
    if (!imageUrl) {
      return NextResponse.json({ error: "imageUrl required" }, { status: 400 });
    }

    const res = await fetch(imageUrl, {
      headers: { "User-Agent": "TurPhoto/1.0" },
      signal: AbortSignal.timeout(30000),
    });
    if (!res.ok) throw new Error(`Failed to fetch: ${res.status}`);

    const buffer = Buffer.from(await res.arrayBuffer());
    const image = sharp(buffer);

    // Turo: min 5000×3000. Use "outside" to upscale while keeping aspect ratio.
    const jpeg = await image
      .resize(TURO_MIN_WIDTH, TURO_MIN_HEIGHT, { fit: "outside" })
      .jpeg({ quality: 95 })
      .toBuffer();

    return new NextResponse(new Blob([new Uint8Array(jpeg)]), {
      headers: {
        "Content-Type": "image/jpeg",
        "Content-Disposition": `attachment; filename="${fileName || "photo.jpg"}"`,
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
