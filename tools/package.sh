#!/bin/bash
# The game as one zip for itch.io or any other place that hosts static pages (ROADMAP M4-REL-04): bash tools/package.sh -> dist/stick-melee-<version>.zip, index.html at its root.
# Only what a player's browser asks for goes in: the page, src/, app/ (icons, manifest, music, languages without the English list), the service worker, the licence and the privacy page. The page is the one the deploy makes (tools/preload.js:
# every module named in its head, and tools/rescue.js), and it knows its commit (BUILD) and the fingerprint of src/ (SOURCE). dist/ is never committed.
set -e; cd "$(dirname "$0")/.."; V=$(sed -n "s/^export const VERSION = '\([^']*\)'.*/\1/p" src/data/const.js); [ -n "$V" ] || { echo "no VERSION in src/data/const.js"; exit 1; }
OUT=dist/stick-melee-$V.zip; mkdir -p dist; rm -f "$OUT"; node tools/preload.js . --out=dist/page.html > /dev/null; C=$(git rev-parse --short HEAD); T=$(git rev-parse --short=12 HEAD:src); git ls-files index.html sw.js src app LICENSE PRIVACY.md | grep -v '^app/lang/en.json$' | python3 -c "
import re, sys, zipfile
Q = chr(39); L = [l.strip() for l in sys.stdin if l.strip()]; z = zipfile.ZipFile('$OUT', 'w', zipfile.ZIP_DEFLATED); size = 0
for f in L:
    b = open('dist/page.html' if f == 'index.html' else f, 'rb').read(); b = re.sub(('SOURCE = ' + Q + '[^' + Q + ']*' + Q).encode(), ('SOURCE = ' + Q + '$T' + Q).encode(), re.sub(('BUILD = ' + Q + '[^' + Q + ']*' + Q).encode(), ('BUILD = ' + Q + '$C' + Q).encode(), b)) if f == 'src/data/const.js' else b; size += len(b); i = zipfile.ZipInfo(f, (2026, 1, 1, 0, 0, 0)); i.external_attr = 0o644 << 16; z.writestr(i, b, zipfile.ZIP_STORED if f.endswith(('.mp3', '.png', '.webp')) else zipfile.ZIP_DEFLATED)
z.close(); assert 'index.html' in L; assert len(L) < 1000 and size < 500e6, 'itch.io takes 1000 files and 500 MB'
print('$OUT', len(L), 'files', round(size / 1e6, 1), 'MB')"; rm -f dist/page.html
