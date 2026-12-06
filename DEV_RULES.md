# DEV_RULES.md: how the implementer edits this repo

Read this before every implementation pass. These rules exist because `index.html` has been blanked seven times (`a036889`, `e950850`, `12cafb2`, `11f7554`, `469214c`, `02f132b`, `9760800`). The last three blanking commits (`02f132b`, `4cb150b`, `9760800`) and the stub `580416f` were all written through a GitHub file API (committer `39442924+tnauq@users.noreply.github.com`); the clean commit `18ffe70` was a local `git commit`. `9760800` replaced the game with the literal text `$(cat /tmp/stick-melee/index.html)`: a shell command passed as file content, never run. Each time the live game served an empty page until a later commit put the file back. That has to stop.

## Rule zero: commit index.html with local git only
**Never change `index.html` through a GitHub file API** (MCP `create_or_update_file` / `push_files`, `gh api .../contents/...`, the web editor). Those need the whole file body as a string, and every blanking since `02f132b` came from them. The only allowed path is: local clone -> targeted edit -> `bash tools/check.sh` -> `git commit` -> `git push` -> `bash tools/check.sh --after-push`. If you can't run git locally, commit nothing. No test or experiment commits on `main` (`580416f` "temp restore test" left the live game as one line of text).

## Server-side guard (since 2026-12-04)
`.github/workflows/guard-and-deploy.yml` runs `tools/check.sh` on every push to `main`. If it fails, the workflow restores the newest earlier `index.html` that passes, commits that as `Guard: restore index.html ...` with a `[GUARD]` CHANGELOG entry, and deploys only that checked version to GitHub Pages. Your broken commit never goes live, and your work is thrown away. A `[GUARD]` entry counts as a DEV_RULES violation in the next review.

## The one rule
**Never write `index.html` (or any existing file) from scratch. Only change the lines you mean to change.**

The file is about 2,300 lines. Re-emitting it whole is where the blanking comes from: the output gets cut off, comes out empty, or gets stubbed with a placeholder "to fill in next commit". Nothing gets filled in later; the live site just breaks.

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

## How a pass works (since 2026-12-04: you write the code, the reviewer writes the tests)
The reviewer no longer hands you ready-made patches. REVIEW.md gives each item a spec (where: function names and search strings; what: exact names, constants and numbers; pitfalls) and `tests/sim.js` already holds its "Done when" tests as `TODO-FAIL` lines. Those TODO lines are the contract: an item is done when all of its TODO lines say `TODO-PASS` and every `check()` still passes.

0. Start every pass from a fresh `git clone` (or `git pull --rebase`) made **after** the newest `[REVIEW]` commit, and read REVIEW.md from that clone. `bfad055` (pass after review eb6e746) was written in a clone from before the review (its CHANGELOG quotes 521 checks and "[READY]" names), was committed before item 1, and after the rebase its CHANGELOG entry sat below the `[REVIEW]` entry instead of at line 1. Since review 7d80480 `tools/check.sh` fails when `origin/main` is not an ancestor of your `HEAD`. If you have to rebase after committing, run `bash tools/check.sh` again on the rebased tree before pushing.
1. Work through **all** items in "Changes for the next implementation pass", in order. Items are sized so the whole list fits one pass; don't stop after the first one.
2. For each item: read the spec, `grep -n` the anchors it names, make targeted edits, then run `node tests/sim.js | grep -E "^FAIL|TODO"`. Iterate until that item's TODO lines pass and no `FAIL` line appears. Then `bash tools/check.sh` and commit that item alone.
3. Use the exact names the spec gives (state fields, `ACTIONS` keys, `SONGS` keys, function names): the tests look them up by name.
4. If a TODO line still fails after 3 honest attempts, `git checkout -- index.html` for that item only, write in the CHANGELOG what you tried and the TODO output, and move on to the next item. If you believe a test itself is wrong, say so in the CHANGELOG with the measured numbers; don't work around it and don't edit `tests/`.
4a. **Never skip an assigned item silently, and never jump ahead.** Items go in order. If you stop before the end of the list (an item is too hard, time runs out), the last CHANGELOG entry of your pass must name every assigned item you did not commit, with its TODO output and what you tried. `8dcf8db` (pass after review 9a5dc91) committed only item 3 and said nothing about items 1 and 2; the review then can't tell "too hard" from "never read". A pass that does only the easiest item without a word on the others is reported as a violation. `ad91fee` (pass after review 7394cf4) did it again: only item 5 of 5, CHANGELOG silent on items 1-4. Since review 590135f `tools/check.sh` enforces the order: it reads `tools/pass-order.txt` (the assigned items in order) and refuses a commit in which a TODO line of a later item, or of any backlog item, passes while an earlier assigned item still has a `TODO-FAIL` line, unless your CHANGELOG entry (the text above the newest `[REVIEW]` entry) contains `SKIPPED <ID>` for that earlier item, followed by its TODO output and what you tried.
5. When every assigned item is committed and time is left, continue with the Backlog items marked **[READY]** in REVIEW.md, in order, under the same rules. Never start a Backlog item that isn't marked [READY].
6. Use the whole pass if you need it: play-test headless with the harness, check edge cases the TODO lines don't cover, and fix what you find in the same item.
7. You may write throwaway experiment scripts outside the repo (e.g. `/tmp/try.js`) to measure things; never commit them.
8. **Make the behavior, not the number.** A TODO line is a measurement of the behavior the spec describes. Never set a state field, flag or constant only so a test reads it (`e80a01b` set `p2.wallJumped = true` "flag for test" while the CPU never actually kicked off the wall). The reviewer re-measures the behavior itself; an item whose TODO passes without the behavior is FAILED and its commit is reported as a DEV_RULES violation (message doesn't match the diff). If you can't make the behavior work, say so in the CHANGELOG and leave the TODO failing. `c1e2162` did it again: after calling `wallJump(p2)` it overwrote the kick with `p2.vx = -p2.wallDir * 6; // ensure towards velocity for the measurement`. The test had a sign bug (the reviewer's), and the right move was to report it, not to code around it. Since 2026-12-05 `tools/check.sh` refuses an uncommitted `index.html` change that adds a comment like "for the test" / "for the measurement"; renaming the comment to get past it is the same violation. `97daeb3` did it a third time: it kept DI on the hit frame "in case the stick is already held (old tests)" on top of the last-hitlag-frame DI the spec asked for. Since 2026-12-05 (review 9a5dc91) `tools/check.sh` refuses any new `index.html` comment that contains the word "test(s)" or "measurement(s)". Every deviation from a spec goes into the CHANGELOG with its reason. `97daeb3` silently changed how `diPending` is set and how the vector is rebuilt, and that broke crouch cancel.

9. **One run, one clone, one commit per item.** The pass after review 7d80480 looks like two runs working in one clone: M1-HIT-11 was committed twice (`2425be7`, then `721d12b`), `721d12b`'s diff was really the M1-DEF-03 powershield code, `4489381` "M1-DEF-03" changed only CHANGELOG.md, four entries carry UTC clock times labelled `-06:00` (which `tools/check.sh` refuses, so it did not run on those commits although each entry says "check.sh: OK"), and the M1-EDGE-15 entry quotes "530 passed" and the old "[READY]" test name, output that tree never produced. Quote only output you got from the tree you commit. Since review 717728e `tools/check.sh` fails when `git fetch` fails, when a new `[IMPLEMENT]` entry comes without an `index.html` change (unless it says `SKIPPED <ID>`), and when an item ID already has an `[IMPLEMENT]` entry in this pass. If `git log` shows commits you did not make since your clone, another run is active: stop and commit nothing. The pass after review 717728e did it again (M1-EDGE-10 and M1-HIT-06 committed twice, `b997444` "M1-EDGE-10" carried the M1-GRAB-01 code, `82fc2f8` and `85452f3` changed only CHANGELOG.md, `b997444` inserted its entry at line 6): those commits never went through `tools/check.sh`. **Never split a pass across parallel agents, subagents or forks that share the clone; one agent does every item, one after another.** Since review 85452f3 `tools/check.sh` installs a git pre-commit hook: a commit is refused unless `bash tools/check.sh` passed right before it on exactly the staged `index.html` and `CHANGELOG.md` at the same HEAD, with exactly one new `[IMPLEMENT]` entry for an ID not yet in this pass. Run the check before every commit; never use `git commit --no-verify` and never edit or delete `.git/hooks/pre-commit` (both are violations).

10. **Run `bash tools/check.sh` before your first commit of every pass, and before every commit after that; it installs the pre-commit hook.** The pass after review 993c207 committed without it: no hook ran, every `[IMPLEMENT]` entry still says "check.sh: OK (573 passed)", and check.sh would have refused all of it. Each new entry *replaced* line 1 of CHANGELOG.md instead of inserting above it, so the `[REVIEW] reviewed 993c207` heading and the headings of the R993, M1-CPU-01, M1-CPU-03 and M1-ATK-01 entries were deleted (`3725f73`, `16a5a53`, `557003d`, `dbd8aee`, `55d98f2`); M1-CPU-03 and M1-ATK-01 were each split into a CHANGELOG-only commit (`557003d`, `dbd8aee`) and a code-only commit with no entry (`ce29a14`, `6040e77`); five entry times were UTC clock times labelled `-06:00`; and the M1-CPU-01 entry claims "call site uses cpuThink(p2, p1)" while the diff never calls `cpuThink`. Prepend an entry like this, never with a tool that overwrites line 1:
   ```bash
   { printf '## %s [IMPLEMENT] <ID>: <title>\n- ...\n\n' "$(TZ=America/Chicago date -Iseconds)"; cat CHANGELOG.md; } > /tmp/cl && mv /tmp/cl CHANGELOG.md
   git diff CHANGELOG.md | grep '^-[^-]'   # must print nothing
   ```
   Then `git add index.html CHANGELOG.md` and commit both in **one** commit. The reviewer audits every pass for deleted CHANGELOG lines and for commits that touch only one of the two files, and reports each as a violation.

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
- `index.html` doesn't start with `<!DOCTYPE html>`, is under 1500 lines, contains `$(cat ...` or lacks a core function (`sampleP1Input`, `update`, `render`, `startMatch`, `hitTest`, `meleeKB`, `startAttack`);
- you changed a reviewer-owned file (`tests/`, `tools/`, `GDD.md`, `DEV_RULES.md`, `REVIEW.md`, `ROADMAP.md`).

If Playwright is installed, also run `node tools/browser-check.js` before committing a change to HTML/CSS or menus: the node harness has no CSS, so a button it reports hidden can still be on screen (training buttons showed in every versus pause until the reviewer checked in Chromium). It prints `SKIP` when Playwright is missing.

`TODO-FAIL` lines are the "Done when" tests for the items assigned to you in REVIEW.md. They don't block a commit, but an item is only done when its TODO lines say `TODO-PASS`. Run `node tests/sim.js | grep TODO` after each item and quote the result in the CHANGELOG.

If it fails and you can't fix it in this pass: `git checkout -- index.html` and **commit nothing**. A skipped pass is fine. A blank live site is not.

## Committing
- **One commit per REVIEW.md item, and only after the change is complete and `tools/check.sh` passes.** No "part 1, restore in part 2" commits.
- **Read your diff before every commit:** `git diff index.html`, hunk by hunk. Every removed or changed line must be one your item names; anything else is an accident, so undo it. `42d4a65` (M0-DEF-04) put a copy of the slide-friction line over the slide attack's contact stop `p.vx *= 0.4;` in `stepAction` (the edit landed on the wrong one of two places), and nobody noticed until the review measured slides going 72 units past the hit instead of 31. When a snippet you edit occurs more than once (`grep -c`), anchor on a neighbouring unique line.
- The commit message describes what the diff actually does. Never title a commit "Add X" if its diff deletes the file.
- After pushing, run `bash tools/check.sh --after-push`. It fetches `origin/main` and fails if the live `index.html` is not the full game. If it fails, restore immediately with `git checkout 1cddbbe -- index.html` (or the newest sha that passes `tools/check.sh`), commit, push.
- Prepend one CHANGELOG.md entry per commit at the very top of the file (line 1), and log each commit exactly once (at 1909408 the hitbox commit was logged twice, 10:21 and 10:24). `776cd87` appended its entry at the bottom of the file; since review 65a6a14 `tools/check.sh` refuses any CHANGELOG.md change other than new lines at line 1. A skip is logged once per pass, not again in every later pass with the same text.
- Entry format: `## <ISO time> [IMPLEMENT] <short sha> <title>` (the sha can't be known inside the same commit, so leave it out if the entry is committed with the code; the title must then match the commit message), with bullets saying what changed and what you measured. Never rewrite older entries.

## Scope
- Do only the items in REVIEW.md "Changes for the next implementation pass", in order. Address any "Pre-filed findings" listed there first.
- Don't edit `tests/`, `REVIEW.md`, `GDD.md`, `DEV_RULES.md`, `ROADMAP.md` or `tools/`. Those belong to the reviewer. Work only from REVIEW.md, never directly from ROADMAP.md.
- If an item is too big for one pass, finish the parts you can complete and say in the CHANGELOG what's left. Don't commit half-working code.
- Change only the sites the spec names. Never replace a number everywhere it appears just because the value matches: `4db19d1` (STICK table, spec: "every threshold in those two functions") also rewrote the particle colour dice in `spawnParticles` to `STICK.button` and the air dodge, ledge-option and throw-direction thresholds to `STICK.trigger` / `STICK.button`, and its CHANGELOG said only the two functions changed. A same-valued constant with a different meaning is a different constant. If you think another site should change too, write it in the CHANGELOG for the reviewer instead.
