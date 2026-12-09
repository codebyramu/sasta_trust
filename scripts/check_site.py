"""Check static navigation and asset paths before publishing."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import json
import sys
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]

class References(HTMLParser):
    def __init__(self):
        super().__init__()
        self.urls = []
    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key in {'href', 'src', 'poster'} and value:
                self.urls.append(value)

errors = []
checked = 0
for page in sorted(ROOT.rglob('index.html')):
    if any(part in {'.git', 'wp-content', 'wp-includes', 'vendor', 'assets', 'public'} for part in page.relative_to(ROOT).parts):
        continue
    parser = References()
    parser.feed(page.read_text(errors='replace'))
    for url in parser.urls:
        if not url.startswith('/') or url.startswith('//'):
            continue
        path = unquote(urlsplit(url).path)
        if '/index.html' in path:
            errors.append(f'{page.relative_to(ROOT)}: non-canonical link {path}')
        target = ROOT / path.lstrip('/')
        if path.endswith('/'):
            target = target / 'index.html'
        if not target.is_file():
            errors.append(f'{page.relative_to(ROOT)}: missing {path}')
        checked += 1

config = json.loads((ROOT / 'vercel.json').read_text())
if config.get('trailingSlash') is not True:
    errors.append('vercel.json: trailingSlash must be true')
sources = set()
for redirect in config.get('redirects', []):
    if not redirect['source'].startswith('/') or not redirect['destination'].startswith('/'):
        errors.append(f'invalid redirect: {redirect}')
    if redirect['source'] in sources:
        errors.append(f'duplicate redirect: {redirect["source"]}')
    sources.add(redirect['source'])
    dest = redirect['destination']
    if ':path*' not in dest:
        target = ROOT / dest.lstrip('/')
        if dest.endswith('/'):
            target = target / 'index.html'
        if not target.is_file():
            errors.append(f'redirect target missing: {dest}')
for script in (ROOT / 'assets/js').glob('*.js'):
    if '/index.html' in script.read_text():
        errors.append(f'non-canonical route in {script.relative_to(ROOT)}')
for loc in ET.parse(ROOT / 'sitemap.xml').iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc'):
    route = urlsplit(loc.text).path
    if not (ROOT / route.lstrip('/') / 'index.html').is_file():
        errors.append(f'sitemap route missing: {route}')
for old in ('sastafinal-mix.css', 'sasta-customizer.css', 'sasta-crochet-frame.js', 'sasta-supabase.js', 'sasta-customizer.js', 'sasta-fonts'):
    if (ROOT / old).exists():
        errors.append(f'old root asset remains: {old}')

if errors:
    print('\n'.join(errors), file=sys.stderr)
    sys.exit(1)
print(f'Checked {checked} internal page and asset references across {len(list(ROOT.rglob("index.html")))} route files.')
