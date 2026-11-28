#!/usr/bin/env node
// Generates browser and Apple touch icons for the website and web app from the approved
// VESPER S web icon (public/assets/VESPER S Web Icon.webp). Re-run after replacing it:
//   node scripts/generate-icons.mjs
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const source = join(root, 'public', 'assets', 'VESPER S Web Icon.webp');
const targets = ['apps/website/src/app', 'apps/web/src/app'];

// Trim the transparent margin, then keep a small even border around the rounded square.
const trimmed = await sharp(source).trim({ threshold: 1 }).png().toBuffer();
const square = async (size, background) =>
  sharp(trimmed)
    .resize(Math.round(size * 0.94), Math.round(size * 0.94), {
      fit: 'contain',
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .extend({
      top: Math.round(size * 0.03),
      bottom: size - Math.round(size * 0.94) - Math.round(size * 0.03),
      left: Math.round(size * 0.03),
      right: size - Math.round(size * 0.94) - Math.round(size * 0.03),
      background: background ?? { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .flatten(background ? { background } : false)
    .png({ compressionLevel: 9 })
    .toBuffer();

/** Minimal .ico container holding PNG-encoded images (supported by all modern browsers). */
function ico(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  const entries = [];
  let offset = 6 + 16 * images.length;
  for (const { size, data } of images) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    entries.push(entry);
    offset += data.length;
  }
  return Buffer.concat([header, ...entries, ...images.map((image) => image.data)]);
}

const icon512 = await square(512);
const apple180 = await square(180, { r: 247, g: 248, b: 246 }); // mineral-50, iOS needs opaque
const favicon = ico([
  { size: 16, data: await square(16) },
  { size: 32, data: await square(32) },
  { size: 48, data: await square(48) },
]);

for (const dir of targets) {
  writeFileSync(join(root, dir, 'icon.png'), icon512);
  writeFileSync(join(root, dir, 'apple-icon.png'), apple180);
  writeFileSync(join(root, dir, 'favicon.ico'), favicon);
  console.log(`icons → ${dir}`);
}
