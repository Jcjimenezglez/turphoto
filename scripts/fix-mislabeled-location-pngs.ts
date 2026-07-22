import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

async function main() {
  const dir = path.join(process.cwd(), "public/locations");
  const files = fs.readdirSync(dir).filter((name) => name.endsWith(".png"));
  let fixed = 0;
  for (const name of files) {
    const full = path.join(dir, name);
    const buf = fs.readFileSync(full);
    // JPEG SOI marker — file is JPEG bytes under a .png path
    if (!(buf[0] === 0xff && buf[1] === 0xd8)) continue;
    const png = await sharp(buf).png({ compressionLevel: 8 }).toBuffer();
    fs.writeFileSync(full, png);
    fixed += 1;
    console.log(`fixed ${name}: ${buf.length} -> ${png.length}`);
  }
  console.log(`fixed count ${fixed}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
