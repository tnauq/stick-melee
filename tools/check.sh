#!/usr/bin/env bash
# Pre-commit safety check. Run from anywhere: bash tools/check.sh
# Exit code 0 = safe to commit. Anything else = do NOT commit.
set -uo pipefail
cd "$(dirname "$0")/.."
F=index.html
fail() { echo "FAIL: $*"; echo "Do not commit. If you can't fix it: git checkout -- $F"; exit 1; }

[ -s "$F" ] || fail "$F is empty."
grep -q '</html>' "$F" || fail "$F is truncated (no </html>)."
if grep -qi 'PLACEHOLDER' "$F"; then fail "$F contains placeholder text."; fi

new=$(wc -l < "$F")
old=$(git show HEAD:"$F" 2>/dev/null | wc -l)
if [ "${old:-0}" -gt 0 ] && [ "$new" -lt $(( old * 9 / 10 )) ]; then
  fail "$F shrank from $old to $new lines (more than 10%). Did you rewrite the file instead of editing it? See DEV_RULES.md."
fi

node -e '
const s = require("fs").readFileSync("index.html", "utf8");
const m = s.match(/<script>([\s\S]*)<\/script>/);
if (!m) { console.error("no <script> block"); process.exit(1); }
require("fs").writeFileSync("/tmp/stick-melee-check.js", m[1]);
' || fail "could not extract the game script."
node --check /tmp/stick-melee-check.js || fail "the game script does not parse."

out=$(node tests/sim.js 2>&1); code=$?
echo "$out" | tail -1
if [ $code -ne 0 ]; then echo "$out" | grep -E '^FAIL' | head -20; fail "tests failed."; fi

echo "OK: $F is $new lines (was $old), script parses, tests pass. Safe to commit."
