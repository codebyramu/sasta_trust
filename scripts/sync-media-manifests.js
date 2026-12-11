#!/usr/bin/env node
/**
 * Builds the single root index assets/media-manifest.json by scanning public/ folders.
 * Photo folders inside public/ stay 100% clean (images only, zero .json files).
 *
 * Run manually if deploying statically: node scripts/sync-media-manifests.js
 * Also runs automatically via Vercel buildCommand and live Vite dev middleware.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const MEDIA = path.join(ROOT, 'public');
const OUT_FILE = path.join(ROOT, 'assets', 'media-manifest.json');
const IMAGE_RE = /\.(jpe?g|png|webp|gif|avif)$/i;
const MANAGED_PARENTS = ['hero_images', 'annadhanam_slider', 'glimpse_gallery', 'seva_pillars'];

function natSort(a, b) {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
}

function titleFromFolder(name) {
  return String(name || '')
    .replace(/^\d+[-_]?/, '')
    .replace(/[-_](?:images?|imges|pics|photos)$/i, '')
    .replace(/[-_]+/g, ' ')
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase()) || 'Sasta Trust Seva';
}

function removeFolderJsonFiles(dir) {
  if (!fs.existsSync(dir)) return 0;
  let removed = 0;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      removed += removeFolderJsonFiles(full);
    } else if (ent.isFile() && ent.name === 'manifest.json') {
      fs.unlinkSync(full);
      removed += 1;
    }
  }
  return removed;
}

function scanFolderEntry(relFolder) {
  const diskDir = path.join(MEDIA, relFolder);
  if (!fs.existsSync(diskDir) || !fs.statSync(diskDir).isDirectory()) return null;

  const onDisk = fs
    .readdirSync(diskDir)
    .filter((name) => IMAGE_RE.test(name))
    .sort(natSort)
    .map((name) => '/public/' + relFolder + '/' + name);

  const subFrames = [];
  if (relFolder === 'glimpse_gallery' || relFolder === 'annadhanam_slider') {
    const subDirs = fs
      .readdirSync(diskDir, { withFileTypes: true })
      .filter((ent) => ent.isDirectory())
      .map((ent) => ent.name)
      .sort(natSort);
    for (const subName of subDirs) {
      const subDisk = fs
        .readdirSync(path.join(diskDir, subName))
        .filter((name) => IMAGE_RE.test(name))
        .sort(natSort)
        .map((name) => '/public/' + relFolder + '/' + subName + '/' + name);
      if (subDisk.length) {
        subFrames.push({
          folder: subName,
          title: titleFromFolder(subName),
          files: subDisk,
        });
      }
    }
  }

  const files = subFrames.length ? subFrames.map((f) => f.files[0]) : onDisk;
  return subFrames.length ? { dir: relFolder, files, frames: subFrames } : { dir: relFolder, files };
}

function buildAllManifests() {
  const removed = removeFolderJsonFiles(MEDIA);
  const folders = {};

  for (const parent of MANAGED_PARENTS) {
    const entry = scanFolderEntry(parent);
    if (entry) folders[parent] = entry;

    const parentDir = path.join(MEDIA, parent);
    if (fs.existsSync(parentDir) && fs.statSync(parentDir).isDirectory()) {
      const subNames = fs
        .readdirSync(parentDir, { withFileTypes: true })
        .filter((e) => e.isDirectory())
        .map((e) => e.name)
        .sort(natSort);
      for (const sub of subNames) {
        const relSub = parent + '/' + sub;
        const subEntry = scanFolderEntry(relSub);
        if (subEntry) folders[relSub] = subEntry;
      }
    }
  }

  const payload = { generatedAt: new Date().toISOString(), folders };
  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, JSON.stringify(payload, null, 2) + '\n');
  console.log(
    'wrote',
    path.relative(ROOT, OUT_FILE),
    `(${Object.keys(folders).length} folders` + (removed ? `, cleaned ${removed} subfolder manifest.json files)` : ')')
  );
  return payload;
}

if (require.main === module) {
  buildAllManifests();
}

module.exports = { buildAllManifests, scanFolderEntry };
