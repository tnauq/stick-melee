# Helpers of the owner sessions (never on main)

They were written for a workspace where the repo lay in `/home/claude/stick-melee` and everything else in `/tmp/sm`. Change the paths at the top of each file, or use the same places.

- `land.sh TREE "1.5.2: what it is" ["M5-ENG-01=DONE @SHA (how it was checked)" ...]` puts the finished work of a branch on the newest main as two commits in `/tmp/sm/land` (branch `landing`): the work, then ROADMAP statuses, REVIEW hints and `view/`. It needs `status.py`, `hints.py` and `anchors.py` in `/tmp/sm`. It does not push.
- `shot.js TREE PREFIX WxH "code;;ms;;name" ...` takes pictures of the game: runs the code in the page, waits, saves `PREFIX<name>.png`. `TOUCH=1` = a phone, `TONGUE=de` = in German. Needs `export NODE_PATH=$(npm root -g)`.
- `words_edit.py TREE < edits.json` puts new texts into all six files of `app/lang` and takes unused ones out: `[[old key or null, new key or null, note, {"de": "...", "es": "...", "fr": "...", "pt": "...", "ja": "..."}], ...]`.
- `mkquick.py TREE "[[667, 375, true]]"` writes `tools/bcq.js`: only the menu parts of the browser check, at the sizes given (3 to 6 minutes instead of 25). Delete the file afterwards.
