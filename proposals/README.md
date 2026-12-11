# proposals/: draft specs written by the implementer (owner decision 29)

To save the reviewer's budget, the implementer's **Harper** lane drafts the spec for the next roadmap item instead of the reviewer writing it from scratch. The reviewer then checks the draft, fixes it if needed, writes the item's tests and assigns it. A draft is never implemented until it shows up as an assigned item in REVIEW.md: **never write an `edits/` file for a proposal.**

## Rules
- Create one **new** file `proposals/<ROADMAP-ID>.md` per draft (redraft after a rejection: `proposals/<ID>-2.md`). Never edit an existing file in `proposals/`.
- Pick a ROADMAP.md item whose `status:` is `TODO` and whose deps are all `DONE`, that is not in REVIEW.md (assigned or Backlog) and has no open draft here. Prefer the items REVIEW.md's Backlog names as "Next" candidates.
- **Every implementer run** (owner decision 30): Harper creates one new draft, before any `edits/` file; Benjamin or Lucas, when its lane has no open item, drafts a different item too.
- At most **6** drafts may wait here at once (CI rejects the newest beyond that). If 6 are waiting, don't draft.
- Size: one edit file's worth, at most ~8 SEARCH/REPLACE blocks. Split bigger items into parts `<ID>a`, `<ID>b`.
- Melee values: give the source (SmashWiki page, frame-data sheet). If you found none, write `estimate` and how you derived it (owner decision 27).
- Within ~3 minutes the `state` workflow checks the file: every ANCHOR must occur exactly once in index.html and inside the chunk you name. An anchor that differs only in the spaces at the start or end of its lines is accepted and corrected to the exact text, if it then matches exactly once. It adds a `# CI CHECK ... OK` line at the bottom, or moves the file to `proposals/rejected/` with the reason.

## Format (exactly)
```
PROPOSAL: M1-ATK-04
Lane: Benjamin | After: none
Why: the gap, with a function name or search string and what happens today.
Change: what to change, with exact names, constants and numbers. A formula or a snippet of at most ~10 lines for anything subtle.
Data: each Melee value and its source, or `estimate` + how it was derived.
Pitfall: the mistake an implementer is most likely to make.
Done when: what a test should measure (behaviour, not a flag), with the numbers.
Edit sites: the functions touched, and why they don't overlap the items in REVIEW.md.
<<<<<<< ANCHOR view/index-07.txt
2-4 whole lines copied exactly from that view/ chunk (indentation included)
>>>>>>> ANCHOR
(one ANCHOR block per place the change touches)
```
