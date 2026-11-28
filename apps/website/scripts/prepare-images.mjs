#!/usr/bin/env node
// Converts the approved source artwork in /public/assets (repository root) into optimised
// website assets in apps/website/public/images. Re-run after replacing source artwork:
//   node apps/website/scripts/prepare-images.mjs
// Device mockups have their flat white backdrop removed (flood fill from the edges) so they
// can sit over photography; light-grey drop shadows become soft translucent shadows.
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, '..', '..', '..', 'public', 'assets');
const out = join(here, '..', 'public', 'images');
mkdirSync(out, { recursive: true });

// Names containing a file extension are used as-is; others are ChatGPT export timestamps.
const src = (name) =>
  join(source, /\.\w+$/.test(name) ? name : `ChatGPT Image Nov 28, 2026, ${name}.png`);

const photos = [
  ['03_18_35 PM-1', 'hero-worker-truck', 1672],
  ['03_10_13 PM-3', 'worker-truck-wide', 1672],
  ['03_10_11 PM-1', 'auth-worker-portrait', 1086],
  ['03_18_37 PM-2', 'truck-dust-diagonal', 1672],
  ['03_18_38 PM-3', 'service-vehicle-diagonal', 1672],
  ['03_18_40 PM-5', 'truck-diagonal-right', 1672],
  ['03_18_41 PM-6', 'cta-emerald-rock', 1672],
  ['03_18_47 PM-10', 'worker-truck-diagonal', 1672],
  ['Technician Machinery Repair.webp', 'technician-machinery', 1672],
  ['Mining Pit Sunset Panorama.webp', 'mining-pit-sunset', 2000],
];

const mockups = [['03_18_44 PM-8', 'mockup-phone-jobs', 1086]];

// Mockups supplied with a transparent background: trim the empty margin and convert.
const transparentMockups = [
  ['VESPER Operations Overview Mockup-1 (1).png', 'mockup-laptop-phone-overview', 1600],
  ['Mockup Laptop Overview Workflow.webp', 'mockup-laptop-overview', 1600],
];

for (const [name, file, width] of transparentMockups) {
  await sharp(src(name))
    .trim({ threshold: 1 })
    .resize({ width })
    .webp({ quality: 84, alphaQuality: 90 })
    .toFile(join(out, `${file}.webp`));
  console.log(`mockup ${file}.webp`);
}

for (const [name, file, width] of photos) {
  await sharp(src(name))
    .resize({ width })
    .webp({ quality: 78 })
    .toFile(join(out, `${file}.webp`));
  console.log(`photo  ${file}.webp`);
}

for (const [name, file, width] of mockups) {
  const { data, info } = await sharp(src(name))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const lum = (i) => 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
  const isBackdrop = (i) => {
    const max = Math.max(data[i], data[i + 1], data[i + 2]);
    const min = Math.min(data[i], data[i + 1], data[i + 2]);
    return lum(i) >= 228 && max - min < 18;
  };
  const seen = new Uint8Array(w * h);
  const stack = [];
  for (let x = 0; x < w; x++) stack.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1);
  while (stack.length) {
    const p = stack.pop();
    if (seen[p]) continue;
    const i = p * 4;
    if (!isBackdrop(i)) continue;
    seen[p] = 1;
    const l = lum(i);
    data[i] = 23;
    data[i + 1] = 26;
    data[i + 2] = 24;
    data[i + 3] = Math.max(0, Math.min(255, Math.round((255 - l) * 2.2)));
    const x = p % w;
    if (x > 0) stack.push(p - 1);
    if (x < w - 1) stack.push(p + 1);
    if (p >= w) stack.push(p - w);
    if (p < w * (h - 1)) stack.push(p + w);
  }
  await sharp(data, { raw: { width: w, height: h, channels: 4 } })
    .trim({ threshold: 1 })
    .resize({ width })
    .webp({ quality: 82, alphaQuality: 90 })
    .toFile(join(out, `${file}.webp`));
  console.log(`mockup ${file}.webp`);
}

// Open Graph card (1200x630).
await sharp(src('03_18_35 PM-1'))
  .resize(1200, 630, { fit: 'cover', position: 'right' })
  .jpeg({ quality: 80 })
  .toFile(join(out, 'og-default.jpg'));
console.log('og     og-default.jpg');
