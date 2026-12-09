# Sasta Trust website

This is a static site. Each public route has its own folder with an `index.html` file, so the browser uses a clean address such as `/about-us/`. The file name is an implementation detail and does not appear in site navigation.

## Layout

- `index.html` — home page.
- `about-us/`, `our-initiatives/`, `events/`, `gallery/`, and other route folders — public pages. Nested folders use page-name slugs, such as `/our-initiatives/anna-prasadam/`.
- `assets/css/` — site layout (`main.css`) and theme picker (`theme.css`).
- `assets/js/` — site interactions (`site.js`), theme picker (`theme.js`), and event/gallery/receipt portal (`portal.js`).
- `assets/fonts/` — fonts used by the custom site styles.
- `public/` — folder-wise organized photographs, logos, video, and banners (`hero_images/`, `annadhanam_slider/`, `glimpse_gallery/`, `seva_pillars/`, `initiatives/`, `guru_lineage/`, `about_media/`, `banners/`, `brand/`, `pages/`, `receipts/`, `updates/`). Adding images to `public/hero_images/`, `public/annadhanam_slider/`, or `public/glimpse_gallery/` automatically includes them locally (via directory listing) and on Vercel (via `node scripts/sync-media-manifests.js` during build).
- `vendor/`, `fonts/`, `wp-content/`, and `wp-includes/` — dependencies retained from the original WordPress export. The pages still load files from these folders.
- `vercel.json` — static hosting settings and permanent redirects from older addresses.
- `sitemap.xml` and `robots.txt` — public route discovery.
- `scripts/check_site.py` — checks page links, assets, and clean URL settings.

## Preview and checks

From this directory:

```sh
python3 -m http.server 8765
python3 scripts/check_site.py
```

Open `http://localhost:8765/`. A route such as `http://localhost:8765/about-us/` loads its folder's `index.html` automatically. Vercel applies the redirects in `vercel.json` for old bookmarks; Python's basic local server does not apply those redirects.

## Deployment

The repository is deployed as a static site on Vercel. Page links use trailing slashes, and `trailingSlash: true` keeps one public URL per page. When adding a page, create a new route folder with `index.html`, link to its clean folder URL, then add the route to `sitemap.xml` and a redirect for its explicit `/index.html` address in `vercel.json`.
