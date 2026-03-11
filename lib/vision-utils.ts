import sharp from "sharp";

export async function imageUrlToJpegDataUrl(imageUrl: string): Promise<string> {
  const res = await fetch(imageUrl, {
    headers: { "User-Agent": "TurPhoto/1.0" },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Could not fetch image: ${res.status}`);
  const buffer = Buffer.from(await res.arrayBuffer());
  const jpeg = await sharp(buffer)
    .rotate()
    .jpeg({ quality: 90 })
    .toBuffer();
  return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
}
