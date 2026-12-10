import fs from "node:fs/promises";
import sharp from "sharp";

const publicDir = new URL("../public/", import.meta.url);
const appDir = new URL("../src/app/", import.meta.url);
const source = await fs.readFile(new URL("logo-mark.png", publicDir));

// Generate all browser, Apple, PWA, and Google Search (multiples of 48px) PNG icons
const sizes = [
  { size: 16, file: "icon-16.png", dir: publicDir },
  { size: 32, file: "icon-32.png", dir: publicDir },
  { size: 48, file: "icon-48.png", dir: publicDir },
  { size: 96, file: "icon-96.png", dir: publicDir },
  { size: 180, file: "apple-touch-icon.png", dir: publicDir },
  { size: 192, file: "icon-192.png", dir: publicDir },
  { size: 512, file: "icon-512.png", dir: publicDir },
  { size: 96, file: "icon.png", dir: appDir },
  { size: 180, file: "apple-icon.png", dir: appDir },
];

const icoFrames = new Map();

for (const entry of sizes) {
  const png = await sharp(source)
    .resize(entry.size, entry.size, {
      kernel: sharp.kernel.lanczos3,
      fit: "cover",
    })
    .png({ compressionLevel: 9 })
    .toBuffer();

  await fs.writeFile(new URL(entry.file, entry.dir), png);
  if (entry.dir === publicDir && (entry.size === 16 || entry.size === 32 || entry.size === 48)) {
    icoFrames.set(entry.size, png);
  }
}

// Build a valid multi-size ICO (16x16, 32x32, 48x48 PNG-compressed frames)
// Google Search requires square favicons in multiples of 48px (48, 96, 192, 512).
const frameSizes = [16, 32, 48];
const headerSize = 6;
const dirEntrySize = 16;
const header = Buffer.alloc(headerSize + dirEntrySize * frameSizes.length);
header.writeUInt16LE(0, 0); // Reserved
header.writeUInt16LE(1, 2); // ICO type
header.writeUInt16LE(frameSizes.length, 4); // Image count

let offset = header.length;
const buffers = [header];
frameSizes.forEach((size, idx) => {
  const png = icoFrames.get(size);
  const pos = headerSize + idx * dirEntrySize;
  header[pos] = size === 256 ? 0 : size; // width
  header[pos + 1] = size === 256 ? 0 : size; // height
  header[pos + 2] = 0; // color palette
  header[pos + 3] = 0; // reserved
  header.writeUInt16LE(1, pos + 4); // color planes
  header.writeUInt16LE(32, pos + 6); // bits per pixel
  header.writeUInt32LE(png.length, pos + 8); // image size
  header.writeUInt32LE(offset, pos + 12); // offset
  buffers.push(png);
  offset += png.length;
});

await fs.writeFile(new URL("favicon.ico", publicDir), Buffer.concat(buffers));
console.log("Generated SoulFlame browser, Apple, PWA, and Google Search icons + multi-size favicon.ico.");
