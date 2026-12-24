#!/bin/bash
# The game as one zip for itch.io or any other place that hosts static pages (ROADMAP M4-REL-04): bash tools/package.sh -> dist/stick-melee-<version>.zip, index.html at its root.
# Only what a player's browser asks for goes in: the page, src/, app/ (icons, manifest, music), the service worker, the licence and the privacy page. dist/ is never committed.
set -e; cd "$(dirname "$0")/.."; V=$(sed -n "s/^export const VERSION = '\([^']*\)'.*/\1/p" src/data/const.js); [ -n "$V" ] || { echo "no VERSION in src/data/const.js"; exit 1; }
OUT=dist/stick-melee-$V.zip; mkdir -p dist; rm -f "$OUT"; git ls-files index.html sw.js src app LICENSE PRIVACY.md | python3 -c "
import sys, zipfile
L = [l.strip() for l in sys.stdin if l.strip()]; z = zipfile.ZipFile('$OUT', 'w', zipfile.ZIP_DEFLATED); size = 0
for f in L:
    b = open(f, 'rb').read(); size += len(b); i = zipfile.ZipInfo(f, (2026, 1, 1, 0, 0, 0)); i.external_attr = 0o644 << 16; z.writestr(i, b, zipfile.ZIP_STORED if f.endswith(('.mp3', '.png', '.webp')) else zipfile.ZIP_DEFLATED)
z.close(); assert 'index.html' in L; assert len(L) < 1000 and size < 500e6, 'itch.io takes 1000 files and 500 MB'
print('$OUT', len(L), 'files', round(size / 1e6, 1), 'MB')"
