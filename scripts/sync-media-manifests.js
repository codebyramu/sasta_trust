#!/usr/bin/env node
/**
 * Regenerates manifest.json files for media folders used by the site.
 * Run: node scripts/sync-media-manifests.js (also runs automatically via Vercel buildCommand).
 *
 * Add/remove images in public/hero_images, public/annadhanam_slider, or public/glimpse_gallery
 * and deploy or run this script so the website picks them up automatically.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const MEDIA = path.join(ROOT, 'public');
const IMAGE_RE = /\.(jpe?g|png|webp|gif|avif)$/i;
const MANAGED_FOLDERS = ['hero_images', 'annadhanam_slider', 'glimpse_gallery'];

function natSort(a, b) {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
}

function walk(dir, out) {
  if (!fs.existsSync(dir)) return;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(full, out);
    else if (ent.isFile() && ent.name === 'manifest.json') out.add(path.dirname(full));
  }
}

function syncFolder(dir) {
  const rel = path.relative(MEDIA, dir).split(path.sep).join('/');
  if (!fs.existsSync(dir)) {
    console.warn('skip (missing):', rel);
    return;
  }
  const onDisk = fs.readdirSync(dir)
    .filter((name) => IMAGE_RE.test(name))
    .sort(natSort)
    .map((name) => '/public/' + rel + '/' + name);

  const out = path.join(dir, 'manifest.json');
  // Always use natural folder order so adding/renaming files plays in exact folder order.
  const files = onDisk;

  const manifest = { dir: rel, files };
  fs.writeFileSync(out, JSON.stringify(manifest, null, 2) + '\n');
  console.log('wrote', path.relative(ROOT, out), '(' + files.length + ' images)');
}

const dirs = new Set();
walk(MEDIA, dirs);
MANAGED_FOLDERS.forEach((folder) => dirs.add(path.join(MEDIA, folder)));

const pillarsDir = path.join(MEDIA, 'seva_pillars');
if (fs.existsSync(pillarsDir)) {
  for (const ent of fs.readdirSync(pillarsDir, { withFileTypes: true })) {
    if (ent.isDirectory()) dirs.add(path.join(pillarsDir, ent.name));
  }
}

Array.from(dirs).sort().forEach(syncFolder);
