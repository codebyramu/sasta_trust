import fs from 'node:fs';
import path from 'node:path';

const IMAGE_RE = /\.(jpe?g|png|webp|gif|avif)$/i;
const NAT_SORT = (a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
const MANAGED_PARENTS = ['hero_images', 'annadhanam_slider', 'glimpse_gallery', 'seva_pillars'];

function titleFromFolder(name) {
  return String(name || '')
    .replace(/^\d+[-_]?/, '')
    .replace(/[-_](?:images?|imges|pics|photos)$/i, '')
    .replace(/[-_]+/g, ' ')
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase()) || 'Sasta Trust Seva';
}

function scanFolder(rootDir, relFolder) {
  const diskDir = path.join(rootDir, 'public', relFolder);
  if (!fs.existsSync(diskDir) || !fs.statSync(diskDir).isDirectory()) return null;

  const onDisk = fs
    .readdirSync(diskDir)
    .filter((name) => IMAGE_RE.test(name))
    .sort(NAT_SORT)
    .map((name) => `/public/${relFolder}/${name}`);

  const frames = [];
  if (relFolder === 'glimpse_gallery' || relFolder === 'annadhanam_slider') {
    const subDirs = fs
      .readdirSync(diskDir, { withFileTypes: true })
      .filter((ent) => ent.isDirectory())
      .map((ent) => ent.name)
      .sort(NAT_SORT);
    for (const subName of subDirs) {
      const subFiles = fs
        .readdirSync(path.join(diskDir, subName))
        .filter((name) => IMAGE_RE.test(name))
        .sort(NAT_SORT)
        .map((name) => `/public/${relFolder}/${subName}/${name}`);
      if (subFiles.length) {
        frames.push({
          folder: subName,
          title: titleFromFolder(subName),
          files: subFiles,
        });
      }
    }
  }

  const files = frames.length ? frames.map((f) => f.files[0]) : onDisk;
  return frames.length ? { dir: relFolder, files, frames } : { dir: relFolder, files };
}

function buildAllPayload(rootDir) {
  const folders = {};
  for (const parent of MANAGED_PARENTS) {
    const entry = scanFolder(rootDir, parent);
    if (entry) folders[parent] = entry;
    const parentDir = path.join(rootDir, 'public', parent);
    if (fs.existsSync(parentDir) && fs.statSync(parentDir).isDirectory()) {
      const subNames = fs
        .readdirSync(parentDir, { withFileTypes: true })
        .filter((e) => e.isDirectory())
        .map((e) => e.name)
        .sort(NAT_SORT);
      for (const sub of subNames) {
        const relSub = `${parent}/${sub}`;
        const subEntry = scanFolder(rootDir, relSub);
        if (subEntry) folders[relSub] = subEntry;
      }
    }
  }
  return { generatedAt: new Date().toISOString(), folders };
}

function syncDiskIndex(rootDir) {
  try {
    const payload = buildAllPayload(rootDir);
    const outFile = path.join(rootDir, 'assets', 'media-manifest.json');
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, JSON.stringify(payload, null, 2) + '\n');
  } catch {}
}

function attachMediaMiddleware(server, rootDir) {
  server.middlewares.use((req, res, next) => {
    const clean = decodeURIComponent((req.url || '').split('?')[0]);

    if (clean === '/assets/media-manifest.json') {
      const payload = buildAllPayload(rootDir);
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      res.end(JSON.stringify(payload, null, 2));
      return;
    }

    if (clean.startsWith('/public/') && clean.endsWith('/manifest.json')) {
      const relFolder = clean.slice('/public/'.length, -'/manifest.json'.length).replace(/^\/+|\/+$/g, '');
      if (relFolder && !relFolder.includes('..')) {
        const payload = scanFolder(rootDir, relFolder);
        if (payload) {
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end(JSON.stringify(payload, null, 2));
          return;
        }
      }
    }
    next();
  });
}

function liveMediaPlugin() {
  return {
    name: 'sasta-live-media-manifests',
    configureServer(server) {
      const rootDir = process.cwd();
      attachMediaMiddleware(server, rootDir);
      if (server.watcher) {
        const onFsChange = (filePath) => {
          if (String(filePath).includes(`${path.sep}public${path.sep}`)) {
            syncDiskIndex(rootDir);
          }
        };
        server.watcher.on('add', onFsChange);
        server.watcher.on('unlink', onFsChange);
        server.watcher.on('addDir', onFsChange);
        server.watcher.on('unlinkDir', onFsChange);
      }
    },
    configurePreviewServer(server) {
      attachMediaMiddleware(server, process.cwd());
    },
  };
}

export default {
  plugins: [liveMediaPlugin()],
};
