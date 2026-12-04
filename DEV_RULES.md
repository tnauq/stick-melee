# DEV_RULES.md: how the implementer edits this repo

Read this before every implementation pass. These rules exist because `index.html` has been blanked six times by "rewrite the whole file" commits (`a036889`, `e950850`, `12cafb2`, `11f7554`, `469214c`, `02f132b`). Each time the live game served an empty page until a later commit put the file back. That has to stop.

## The one rule
**Never write `index.html` (or any existing file) from scratch. Only change the lines you mean to change.**

The file is about 1,900 lines. Re-emitting it whole is where the blanking comes from: the output gets cut off, comes out empty, or gets stubbed with a placeholder "to fill in next commit". Nothing gets filled in later; the live site just breaks.

## How to edit
1. Work in a local clone: `git clone https://github.com/tnauq/stick-melee && cd stick-melee`. Don't commit through a "create/update file contents" API that needs the whole file body.
2. Make **targeted edits**: a find-and-replace of a unique snippet (a str_replace / Edit tool), or a unified diff applied with `git apply`. Find the spot by searching for a function name (`grep -n "function sampleP1Input" index.html`), not by line number.
3. If your tools can only write whole files, write a **patch file** with just the changed hunks and apply it:
   ```bash
   cat > /tmp/change.patch <<'EOF'
   --- a/index.html
   +++ b/index.html
   @@ ... @@
   ...only the changed lines plus 3 lines of context...
   EOF
   git apply --check /tmp/change.patch && git apply /tmp/change.patch
   ```
4. New code goes **next to** existing code (insert after a unique anchor line). Don't move or reformat code you aren't changing.

## Before every commit: run the safety check
```bash
bash tools/check.sh
```
It fails (and you must not commit) if:
- `index.html` is empty, has no `</html>`, or contains "PLACEHOLDER";
- `index.html` shrank by more than 10% compared with the last commit;
- the game script doesn't parse (`node --check`);
- any `check()` test in `node tests/sim.js` fails;
- `index.html` is under 90% of the longest version in the last 30 commits (so "restoring" a blanked file by rewriting it fails too: restore with `git checkout <good sha> -- index.html`);
- you changed a reviewer-owned file (`tests/`, `tools/`, `GDD.md`, `DEV_RULES.md`, `REVIEW.md`).

`TODO-FAIL` lines are the "Done when" tests for the items assigned to you in REVIEW.md. They don't block a commit, but an item is only done when its TODO lines say `TODO-PASS`. Run `node tests/sim.js | grep TODO` after each item and quote the result in the CHANGELOG.

If it fails and you can't fix it in this pass: `git checkout -- index.html` and **commit nothing**. A skipped pass is fine. A blank live site is not.

## Committing
- **One commit per REVIEW.md item, and only after the change is complete and `tools/check.sh` passes.** No "part 1, restore in part 2" commits.
- The commit message describes what the diff actually does. Never title a commit "Add X" if its diff deletes the file.
- After pushing, verify: `git show origin/main:index.html | wc -l` must be about the same as before your change (plus your additions).
- Prepend one CHANGELOG.md entry per commit: `## <ISO time> [IMPLEMENT] <short sha> <title>`, with bullets saying what changed and what you measured. Never rewrite older entries.

## Scope
- Do only the items in REVIEW.md "Changes for the next implementation pass", in order. Address any "Pre-filed findings" listed there first.
- Don't edit `tests/`, `REVIEW.md`, `GDD.md`, `DEV_RULES.md` or `tools/`. Those belong to the reviewer.
- If an item is too big for one pass, finish the parts you can complete and say in the CHANGELOG what's left. Don't commit half-working code.
