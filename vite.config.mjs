import fs from 'node:fs';
import path from 'node:path';

const IMAGE_RE = /\.(jpe?g|png|webp|gif|avif)$/i;
const NAT_SORT = (a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });

function liveMediaPlugin() {
  return {
    name: 'sasta-live-media-manifests',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const clean = decodeURIComponent((req.url || '').split('?')[0]);
        if (!clean.startsWith('/public/') || !clean.endsWith('/manifest.json')) {
          return next();
        }
        const relFolder = clean.slice('/public/'.length, -'/manifest.json'.length).replace(/^\/+|\/+$/g, '');
        if (!relFolder || relFolder.includes('..')) return next();
        const diskDir = path.join(process.cwd(), 'public', relFolder);
        if (!fs.existsSync(diskDir) || !fs.statSync(diskDir).isDirectory()) {
          return next();
        }
        const files = fs
          .readdirSync(diskDir)
          .filter((name) => IMAGE_RE.test(name))
          .sort(NAT_SORT)
          .map((name) => `/public/${relFolder}/${name}`);
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        res.end(JSON.stringify({ dir: relFolder, files }, null, 2));
      });
    },
  };
}

export default {
  plugins: [liveMediaPlugin()],
};
