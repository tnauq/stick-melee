#!/usr/bin/env bash
# Pre-commit safety check. Run from anywhere: bash tools/check.sh
# Exit code 0 = safe to commit. Anything else = do NOT commit.
#   bash tools/check.sh              check the working tree (before committing)
#   bash tools/check.sh --after-push fetch origin and check origin/main:index.html (after pushing)
set -uo pipefail
cd "$(dirname "$0")/.."
F=index.html
fail() { echo "FAIL: $*"; echo "Do not commit. If you can't fix it: git checkout -- $F"; exit 1; }

# Structural checks on one copy of index.html ($1 = path to the file).
structure() {
  local f=$1
  [ -s "$f" ] || fail "$f is empty."
  head -c 200 "$f" | grep -qi '^[[:space:]]*<!doctype html>' || fail "$F does not start with <!DOCTYPE html> (first line: $(head -1 "$f" | cut -c1-80))."
  grep -q '</html>' "$f" || fail "$F is truncated (no </html>)."
  if grep -qi 'PLACEHOLDER' "$f"; then fail "$F contains placeholder text."; fi
  if git diff HEAD -- "$f" 2>/dev/null | grep '^+' | grep -qiE '//.*\b(tests?|measurements?|todo-?(pass|fail))\b'; then fail "$F has code commented as written for a test or measurement (DEV_RULES rule 8: make the behavior, not the number; c1e2162 overwrote the CPU wall-jump kick 'for the measurement', 97daeb3 applied DI on the hit frame 'in case ... (old tests)'). If you think a test is wrong, say so in CHANGELOG.md instead."; fi
  if grep -qE '\$\((cat|<)[[:space:]]' "$f"; then fail "$F contains an unexpanded shell substitution like \$(cat ...). You passed a shell command as file content to an API. Commit with local git only (DEV_RULES.md)."; fi
  for fn in 'function sampleP1Input' 'function update' 'function render' 'function startMatch' 'function hitTest' 'function meleeKB' 'function startAttack'; do
    grep -qF "$fn" "$f" || fail "$F is missing '$fn' (core game code gone)."
  done
  local n; n=$(wc -l < "$f")
  [ "$n" -ge 1500 ] || fail "$F has only $n lines (the game is ~1960). Restore with: git checkout 4c03816 -- $F"
}

if [ "${1:-}" = "--after-push" ]; then
  git fetch -q origin main || fail "git fetch failed."
  tmp=$(mktemp); git show origin/main:"$F" > "$tmp" 2>/dev/null
  structure "$tmp"
  echo "OK: origin/main:$F is $(wc -l < "$tmp") lines and structurally intact."
  rm -f "$tmp"; exit 0
fi

structure "$F"

new=$(wc -l < "$F")
old=$(git show HEAD:"$F" 2>/dev/null | wc -l)
if [ "${old:-0}" -gt 0 ] && [ "$new" -lt $(( old * 9 / 10 )) ]; then
  fail "$F shrank from $old to $new lines (more than 10%). Did you rewrite the file instead of editing it? See DEV_RULES.md."
fi

# Floor: never below 90% of the longest index.html in the last 30 commits (catches a blank HEAD too).
max=0
for c in $(git rev-list -n 30 HEAD -- "$F" 2>/dev/null); do
  n=$(git show "$c:$F" 2>/dev/null | wc -l); [ "$n" -gt "$max" ] && max=$n
done
if [ "$max" -gt 0 ] && [ "$new" -lt $(( max * 9 / 10 )) ]; then
  fail "$F has $new lines; the longest recent version had $max. Restore it with git, don't rewrite it."
fi

# Reviewer-owned files must not be changed by the implementer (reviewer runs with REVIEWER=1).
if [ "${REVIEWER:-0}" != "1" ]; then
  owned=$(git status --porcelain -- tests tools GDD.md DEV_RULES.md REVIEW.md ROADMAP.md 2>/dev/null)
  [ -z "$owned" ] || fail "reviewer-owned files changed (tests/, tools/, GDD.md, DEV_RULES.md, REVIEW.md, ROADMAP.md): $owned  -> git checkout -- those files."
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
