#!/usr/bin/env node
/**
 * npm run images: turns the photos in docs/photos/ into WebP files in public/img/ (NFR-06).
 * Name the source like the slot it fills (docs/PHOTOS.md): profile.jpg -> public/img/profile.webp.
 * Long side at most 1600 px, quality 78, EXIF (GPS, camera) stripped.
 */
import { readdirSync, mkdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'docs', 'photos');
const out = path.join(root, 'public', 'img');
mkdirSync(out, { recursive: true });

const files = readdirSync(src).filter((f) => /\.(jpe?g|png|heic|webp|tiff?)$/i.test(f));
if (!files.length) {
  console.log('No photos in docs/photos/ yet. See docs/PHOTOS.md for the file names.');
  process.exit(0);
}
for (const file of files) {
  const target = path.join(out, `${path.parse(file).name}.webp`);
  await sharp(path.join(src, file))
    .rotate() // respect the camera's orientation, then drop EXIF
    .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 78 })
    .toFile(target);
  const kb = Math.round(statSync(target).size / 1024);
  console.log(`  ${file} -> public/img/${path.basename(target)}  ${kb} KB`);
}
