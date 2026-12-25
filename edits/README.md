# edits/: how the implementer changes index.html without a shell

You never write `index.html`, `CHANGELOG.md` or any other existing file. For each item you **create one new file** `edits/<ITEM-ID>.md` (retry: `edits/<ITEM-ID>-2.md`). The `apply-edits` workflow applies it, runs `bash tools/check.sh` (all tests, item order, CHANGELOG rules) and commits only if everything passes. Result, usually within 3 minutes:
- `edits/done/<file>` + a commit `<ITEM-ID>: ...` = accepted (live after the guard deploys it).
- `edits/rejected/<time>-<file>` = nothing applied; the reason is at the bottom of that file.

## Reading the game
Since 2026-12-24 nearly all of the game is in modules under `src/` (GDD.md "Architecture" says what is where); `index.html` has the markup and the styles. Don't read whole files: your tool cuts them off. Open `view/MAP.md`, find the function you need, and read only that chunk (`view/src-<path>-NN.txt` or `view/index-NN.txt`, ~15 KB each). Each chunk is an exact copy of those lines, regenerated after every change, so copy SEARCH text from it. Your blocks then need a `FILE: src/...` line (below). A module knows only what it imports: a new name used in a file goes into its import line too, and a variable of another file is changed with its `<name>To(value)` (DEV_RULES "Modules", rule 6); `tools/check.sh` refuses the edit otherwise.

## Format (exactly)
```
ITEM: M1-GRAB-06
CHANGELOG:
- what you changed, in one line per change
- TODO: <the item's TODO line(s) as you expect them>
- Deviation: none (or every place you differ from the REVIEW.md spec)
<<<<<<< SEARCH
lines copied EXACTLY from the current index.html on main (indentation included)
=======
the same lines with your change
>>>>>>> REPLACE
```
- Add as many SEARCH/REPLACE blocks as you need; they apply top to bottom, each to the file as changed by the blocks before it.
- Commit straight to `main` (no branch, no pull request). Several edit files may go in one commit.
- Each SEARCH must match **exactly once**. Include 2-4 whole lines, enough to be unique. Never use `...` or abbreviate.
- To insert code: SEARCH an anchor line, REPLACE with the anchor line plus your new lines.
- Skipping an item you can't finish: `ITEM: SKIPPED <ID>`, bullets saying what you tried and why it failed, and no blocks.
- Never edit files in `edits/done/` or `edits/rejected/`.
- Independent items (`After: none` in REVIEW.md) may be submitted in any order; an item with `After: <ID>` is rejected while that item is still open, so submit it after, and write its SEARCH text against the code as it will be once that item is applied.

## Files under src/ (owner decision 37)
From M2-ENG-01 on, an item may change or create a module under `src/`. Put a line `FILE: src/<dirs>/<name>.js` before its blocks: every following block applies to that file until the next `FILE:` line (`FILE: index.html` switches back; with no `FILE:` line everything goes to index.html, as before). To create a new module, use one block with an empty SEARCH (nothing between `<<<<<<< SEARCH` and `=======`); the REPLACE text becomes the whole file. Paths: lower-case letters, digits, `_` and `-` only, ending in `.js`. Read modules through `view/MAP.md` too (chunks `view/src-<path>-NN.txt`).
