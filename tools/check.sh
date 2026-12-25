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
  # Review a45eca0 (R0812): cec4734 added <script type="module" src="src/main.js">, a stub game that drew over the real one on the
  # live page for ~35 hours. M2-ENG-01 (spec run 2026-12-18 14:30): index.html holds exactly ONE <script> element and it is inline
  # (no src=); from M2-ENG-01a it may be type="module" and import src/ modules (tools/game-source.js checks those below).
  [ "$(grep -oiE '<script\b' "$f" | wc -l)" -eq 1 ] || fail "$F must hold exactly one <script> element (found $(grep -oiE '<script\b' "$f" | wc -l)): a second script is a second game on the same canvas."
  if grep -qiE '<script[^>]*[[:space:]]src[[:space:]]*=' "$f"; then fail "$F loads its <script> from a file (src=). The game script stays inline in index.html; it may import src/ modules (M2-ENG-01)."; fi
  for fn in 'function sampleP1Input' 'function update' 'function render' 'function startMatch' 'function hitTest' 'function meleeKB' 'function startAttack'; do
    grep -qF "$fn" "$f" || { [ -d src ] && grep -rqF --include='*.js' "$fn" src; } || fail "$F (and src/) is missing '$fn' (core game code gone)."
  done
  local n; n=$(( $(wc -l < "$f") + $(srclines) ))
  [ "$n" -ge 1500 ] || fail "$F (with its src/ modules) has only $n lines (the game is ~3700). Restore with git, don't rewrite it."
}
# M2-ENG-01: line counts are index.html plus every src/*.js file, so moving code into a module is not a shrink.
srclines() { if [ -d src ]; then find src -type f -name '*.js' -exec cat {} + 2>/dev/null | wc -l; else echo 0; fi; }
lines_at() { local c=$1 n m; n=$(git show "$c:$F" 2>/dev/null | wc -l); m=$(git ls-tree -r --name-only "$c" -- src 2>/dev/null | grep '\.js$' | while read -r s; do git show "$c:$s"; done | wc -l); echo $(( n + m )); }

if [ "${1:-}" = "--after-push" ]; then
  git fetch -q origin main || fail "git fetch failed."
  tmp=$(mktemp); git show origin/main:"$F" > "$tmp" 2>/dev/null
  structure "$tmp"
  echo "OK: origin/main:$F is $(wc -l < "$tmp") lines and structurally intact."
  rm -f "$tmp"; exit 0
fi

structure "$F"

# Stale clone: work on top of the newest origin/main (review 7d80480: bfad055 was written in a clone made before review
# be41d8f, rebased afterwards, and its CHANGELOG entry landed below the [REVIEW] entry; it was also item 2 committed before item 1).
if [ "${REVIEWER:-0}" != "1" ]; then
  # review 717728e: a failed fetch used to skip this guard silently. You must push anyway, so the fetch has to work.
  git fetch -q origin main 2>/dev/null || fail "git fetch origin main failed: cannot confirm your clone is current. Fix the network / remote first; commit nothing until this check runs."
  git merge-base --is-ancestor origin/main HEAD 2>/dev/null || fail "your clone is behind origin/main (a review or another commit landed). Run: git stash && git pull --rebase && git stash pop, re-read REVIEW.md, then run this check again."
fi

new=$(( $(wc -l < "$F") + $(srclines) ))
old=$(lines_at HEAD)
if [ "${old:-0}" -gt 0 ] && [ "$new" -lt $(( old * 9 / 10 )) ]; then
  fail "$F + src/ shrank from $old to $new lines (more than 10%). Did you rewrite a file instead of editing it? See DEV_RULES.md."
fi

# Floor: never below 90% of the longest game (index.html + src/) in the last 30 commits (catches a blank HEAD too).
max=0
for c in $(git rev-list -n 30 HEAD -- "$F" src 2>/dev/null); do
  n=$(lines_at "$c"); [ "$n" -gt "$max" ] && max=$n
done
if [ "$max" -gt 0 ] && [ "$new" -lt $(( max * 9 / 10 )) ]; then
  fail "$F + src/ has $new lines; the longest recent version had $max. Restore it with git, don't rewrite it."
fi

# Reviewer-owned files must not be changed by the implementer (reviewer runs with REVIEWER=1).
if [ "${REVIEWER:-0}" != "1" ]; then
  owned=$(git status --porcelain -- tests tools GDD.md DEV_RULES.md REVIEW.md ROADMAP.md 2>/dev/null)
  [ -z "$owned" ] || fail "reviewer-owned files changed (tests/, tools/, GDD.md, DEV_RULES.md, REVIEW.md, ROADMAP.md): $owned  -> git checkout -- those files."
fi

# CHANGELOG.md: entries are prepended at line 1, never appended or inserted elsewhere (776cd87 appended at the bottom).
if [ "${REVIEWER:-0}" != "1" ]; then
  hunks=$( { git diff -U0 HEAD -- CHANGELOG.md; git diff -U0 --cached HEAD -- CHANGELOG.md; } 2>/dev/null | grep '^@@' | sort -u)
  if [ -n "$hunks" ]; then
    bad=$(printf '%s\n' "$hunks" | grep -vE '^@@ -[0-9]+(,[0-9]+)? \+1(,[0-9]+)? @@' || true)
    dels=$( { git diff HEAD -- CHANGELOG.md; } 2>/dev/null | grep -E '^-[^-]' | head -1)
    [ -z "$bad" ] && [ -z "$dels" ] || fail "CHANGELOG.md must only gain lines at the very top (line 1), never elsewhere, and no old line may change: $bad $dels"
  fi
fi

# CHANGELOG.md timestamps: a new entry's ISO time must be the real time (America/Chicago) within 90 minutes. Review eb6e746:
# the implementer labelled UTC clock times "-06:00" two passes in a row (e.g. "2026-12-06T00:28:00-06:00" for a commit made at
# 18:26 Chicago). Write the time with: TZ=America/Chicago date -Iseconds
if [ "${REVIEWER:-0}" != "1" ]; then
  now=$(date +%s)
  while IFS= read -r ts; do
    [ -z "$ts" ] && continue
    t=$(date -d "$ts" +%s 2>/dev/null) || fail "CHANGELOG.md entry time '$ts' is not a valid ISO time. Use: TZ=America/Chicago date -Iseconds"
    d=$(( t > now ? t - now : now - t ))
    [ "$d" -le 5400 ] || fail "CHANGELOG.md entry time '$ts' is $(( d / 60 )) minutes away from the real time. Use: TZ=America/Chicago date -Iseconds (not a UTC clock time with a -06:00 label)."
  done < <(git diff HEAD -- CHANGELOG.md 2>/dev/null | grep -E '^\+## ' | sed -E 's/^\+## ([^ ]+) .*/\1/')
fi

# One item, one commit, one entry (review 717728e): 721d12b was titled M1-HIT-11 (already committed as 2425be7) but its
# diff was the M1-DEF-03 powershield code, and 4489381 "M1-DEF-03" changed only CHANGELOG.md. So: a new [IMPLEMENT] entry
# needs an index.html change unless it says SKIPPED, and an item ID may get only one [IMPLEMENT] entry per pass.
if [ "${REVIEWER:-0}" != "1" ]; then
  newhdr=$(git diff HEAD -- CHANGELOG.md 2>/dev/null | grep -E '^\+## .*\[IMPLEMENT\]' | sed 's/^+//')
  if [ -n "$newhdr" ]; then
    newtxt=$(git diff HEAD -- CHANGELOG.md 2>/dev/null | grep -E '^\+' | grep -vE '^\+\+\+')
    if git diff --quiet HEAD -- "$F" src 2>/dev/null && [ -z "$(git status --porcelain --untracked-files=all -- src 2>/dev/null)" ] && ! printf '%s' "$newtxt" | grep -q 'SKIPPED'; then
      fail "your new CHANGELOG [IMPLEMENT] entry comes with no index.html or src/ change. Commit the item's code and its entry together (one commit per item); a CHANGELOG-only entry must say SKIPPED <ID>."
    fi
    pend=$(git show HEAD:CHANGELOG.md 2>/dev/null | awk '/^## .*\[REVIEW\]/{exit} {print}' | grep -E '^## .*\[IMPLEMENT\]')
    for id in $(printf '%s\n' "$newhdr" | grep -oE '\b(M[0-9P]|R[0-9]+)-[A-Z0-9]+(-[0-9]+[a-z]*)?\b' | sort -u); do
      if printf '%s\n' "$pend" | grep -qE "(^|[^A-Za-z0-9-])$id([^A-Za-z0-9]|$)"; then
        fail "$id already has an [IMPLEMENT] entry in this pass. Never commit an item twice; if two runs are working in the same clone, stop this one."
      fi
    done
  fi
fi

# M2-ENG-01: tools/game-source.js bundles the inline script and the src/ modules it imports (the harness runs the same bundle).
mods=$(node tools/game-source.js /tmp/stick-melee-check.js) || fail "could not build the game script (tools/game-source.js, errors above): index.html needs one inline <script>; every import must be one line 'import { a, b } from './src/x.js';' of a src/ module that exists and exports something."
node --check /tmp/stick-melee-check.js || fail "the game script does not parse."
for mod in $mods; do cp "$mod" /tmp/stick-melee-mod.mjs; node --check /tmp/stick-melee-mod.mjs || fail "$mod does not parse as a module."; done
node --expose-internals tools/names.js || fail "a module uses a name it does not know (see above): every test passes, because the tests run all modules in one scope, but the page would break. Import it; a variable that belongs to another module is changed with its <name>To(value) (DEV_RULES 'Modules')."
if [ -d src ]; then
  for s in $(find src -type f -name '*.js' | LC_ALL=C sort); do
    printf '%s\n' "$mods" | grep -qxF "$s" || fail "$s is not imported by the game (index.html's script and its imports). A module nobody imports is dead code or a second game: import it or delete it."
  done
fi

# M4-DET-05 (DEV_RULES "The same match everywhere"): whatever plays a match rolls no dice of its own, reads no clock and counts only with functions that give the same digits in every browser. Comments do not count.
dice=$(for s in $(find src/sim src/modes src/fighters -type f -name '*.js' 2>/dev/null | LC_ALL=C sort); do
  [ "$s" = src/sim/exact.js ] && continue
  sed -E 's#(^|[^:])//.*$#\1#' "$s" | grep -nE 'Math\.(random|cbrt|log2|log1p|asin|asinh|acosh|atanh|sinh|cosh|tanh|expm1|fround)|\bDate\b|performance\.now|\bcrypto\b|\*\*' | cut -c1-140 | sed "s#^#$s:#"
  if sed -E 's#(^|[^:])//.*$#\1#' "$s" | grep -qE 'Math\.(sin|cos|tan|atan|atan2|acos|pow|exp|log|hypot)\(' && ! grep -qE "^import \{ Math \} from '\.\.?/(sim/)?exact\.js';" "$s"; then echo "$s: counts with the browser's own Math (import { Math } from exact.js)"; fi
done)
[ -z "$dice" ] || fail "the simulation would differ from device to device (an online match or a replay would fall apart). Dice: cpuRand, itemRng, roll(p, n) or S.roll; time: matchFrames, frame; numbers: src/sim/exact.js. Found: $dice"

out=$(node tests/sim.js 2>&1); code=$?
echo "$out" | tail -1
if [ $code -ne 0 ]; then echo "$out" | grep -E '^FAIL' | head -20; fail "tests failed."; fi

# DEV_RULES 4a: items in order. A later item (or a backlog item) may pass only if every earlier unfinished
# assigned item is named "SKIPPED <ID>" (with its TODO output) in the CHANGELOG text above the newest [REVIEW] entry.
if [ "${REVIEWER:-0}" != "1" ] && [ -f tools/pass-order.txt ]; then
  ord=$(printf '%s\n' "$out" | node -e '
const fs = require("fs");
const items = fs.readFileSync("tools/pass-order.txt", "utf8").split("\n").filter(l => l && !l.startsWith("#")).map(l => { const [id, pre, after] = l.split("\t"); return { id, pre, after: after === undefined ? null : after.trim() }; });
// deps(k): the earlier items item k must wait for. No 3rd column = every earlier item (the old rule); "-" = none;
// "ID1,ID2" = those items and, transitively, their own deps. Owner decision 2026-12-08 (parallel lanes).
const deps = (k, seen = new Set()) => { const it = items[k]; const list = it.after === null ? items.slice(0, k).map(x => x.id) : it.after === "-" || it.after === "" ? [] : it.after.split(",").map(x => x.trim());
  for (const id of list) { if (seen.has(id)) continue; seen.add(id); const j = items.findIndex(x => x.id === id); if (j >= 0) deps(j, seen); } return seen; };
const log = fs.readFileSync("CHANGELOG.md", "utf8"); const cut = log.search(/^## .*\[REVIEW\]/m); const pending = cut < 0 ? log : log.slice(0, cut);
const todos = fs.readFileSync(0, "utf8").split("\n").filter(l => /^TODO-(PASS|FAIL)  /.test(l)).map(l => ({ pass: l.startsWith("TODO-PASS"), name: l.slice(11) }));
const idx = t => items.findIndex(it => t.name.startsWith(it.pre));
const open = items.map((it, i) => todos.some(t => idx(t) === i && !t.pass));
const bad = [];
for (const t of todos) { if (!t.pass) continue; const k = idx(t), need = k < 0 ? new Set(items.map(x => x.id)) : deps(k);
  items.forEach((it, i) => { if (need.has(it.id) && open[i] && !pending.includes("SKIPPED " + it.id) && !bad.includes(it.id)) bad.push(it.id); }); }
if (bad.length) console.log(bad.join(" "));
')
  [ -z "$ord" ] || fail "an item passes while item(s) it depends on are unfinished: $ord (tools/pass-order.txt column 3). Do dependent items in REVIEW.md order. If you really cannot finish one, write \"SKIPPED <ID>\" with its TODO output and what you tried in your CHANGELOG entry (DEV_RULES 4a)."
fi

# Review 85452f3: the pass after review 717728e again looks like two runs in one clone (EDGE-10 and HIT-06 committed twice,
# b997444 "M1-EDGE-10" carries the M1-GRAB-01 code, 82fc2f8 / 85452f3 change only CHANGELOG.md, b997444 inserted its entry at
# line 6). Those commits were never checked: check.sh passed on another tree. So check.sh now stamps exactly what it checked
# (HEAD + index.html + CHANGELOG.md) and installs a git pre-commit hook that refuses any commit whose staged files or HEAD differ
# from the last successful check, or that repeats an item entry / has an entry without index.html. Never use --no-verify.
if [ "${REVIEWER:-0}" != "1" ] && [ -d .git ]; then
  # owner decision 37: src/*.js files (M2-ENG-01) are stamped too, as "path blob" lines after the first line
  { printf '%s %s %s\n' "$(git rev-parse HEAD)" "$(git hash-object "$F")" "$(git hash-object CHANGELOG.md)"
    [ -d src ] && find src -type f -name '*.js' | LC_ALL=C sort | while read -r s; do printf '%s %s\n' "$s" "$(git hash-object "$s")"; done; } > .git/stick-checked
  mkdir -p .git/hooks
  cat > .git/hooks/pre-commit <<'HOOK'
#!/usr/bin/env bash
# Installed by tools/check.sh (reviewer-owned). Do not edit or bypass (no --no-verify): DEV_RULES rule 9.
cd "$(git rev-parse --show-toplevel)" || exit 1
no() { echo "pre-commit REFUSED: $*"; exit 1; }
[ -f .git/stick-checked ] || no "run bash tools/check.sh first."
read -r h fi ch < <(head -1 .git/stick-checked)
[ "$h" = "$(git rev-parse HEAD)" ] || no "HEAD moved since your last bash tools/check.sh. Run the check again right before every commit. If the new HEAD commit is not yours, another run is working in this clone: stop and commit nothing."
[ "$fi" = "$(git rev-parse :index.html)" ] && [ "$ch" = "$(git rev-parse :CHANGELOG.md)" ] || no "the staged index.html / CHANGELOG.md are not what bash tools/check.sh checked. Stage exactly the checked files (git add index.html CHANGELOG.md) or run the check again."
[ "$(tail -n +2 .git/stick-checked)" = "$(git ls-files -s -- src | awk '{print $4, $2}' | LC_ALL=C sort)" ] || no "the staged src/ files are not what bash tools/check.sh checked. Stage exactly the checked files (git add index.html CHANGELOG.md src) or run the check again."
git diff --cached --name-only | grep -qvE '^(index\.html|CHANGELOG\.md|src/.*\.js)$' && no "only index.html, CHANGELOG.md and src/*.js may be committed by the implementer: $(git diff --cached --name-only | tr '\n' ' ')"
newhdr=$(git diff --cached HEAD -- CHANGELOG.md | grep -E '^\+## .*\[IMPLEMENT\]')
if [ -n "$newhdr" ]; then
  [ "$(printf '%s\n' "$newhdr" | wc -l)" -eq 1 ] || no "one [IMPLEMENT] entry per commit."
  if git diff --cached --quiet HEAD -- index.html src && ! git diff --cached HEAD -- CHANGELOG.md | grep -q '^+.*SKIPPED'; then no "an [IMPLEMENT] entry without an index.html or src/ change (unless it says SKIPPED <ID>)."; fi
  pend=$(git show HEAD:CHANGELOG.md | awk '/^## .*\[REVIEW\]/{exit} {print}' | grep -E '^## .*\[IMPLEMENT\]')
  for id in $(printf '%s\n' "$newhdr" | grep -oE '\b(M[0-9P]|R[0-9]+)-[A-Z0-9]+(-[0-9]+[a-z]*)?\b' | sort -u); do
    printf '%s\n' "$pend" | grep -qE "(^|[^A-Za-z0-9-])$id([^A-Za-z0-9]|$)" && no "$id already has an [IMPLEMENT] entry in this pass."
  done
fi
exit 0
HOOK
  chmod +x .git/hooks/pre-commit
fi

echo "OK: $F + src/ is $new lines (was $old), script parses, tests pass. Safe to commit."
