#!/usr/bin/env python3
"""Rebuild tools/runs.md: a history of the implementer's runs, what each lane delivered or skipped, and why.

Reviewer-owned. Run from the repo root with full history (`git fetch --unshallow` on a shallow clone):
    python3 tools/runlog.py            # writes tools/runs.md
    python3 tools/runlog.py --stdout   # prints it instead

Sources, all in the repo (nothing is kept between runs, so the report can always be regenerated):
- implementer runs: its submission commits (only new edits/ or proposals/ files), grouped like tools/state.py does
  (commits within 40 minutes of the run's first one form one run);
- lanes: tools/pass-order.txt as it was just before the run (column 4 = lane);
- skips: CHANGELOG.md `[IMPLEMENT] SKIPPED <ID>` entries and their bullets (the reason);
- rejections: edits/rejected/*.md, reason = the `REJECTED:` line that apply-edits appends;
- reviewer runs: `Review <sha> (spec|verify)` commits. A reviewer run that stops at step 2 commits nothing and
  is not visible here (see the scheduled task's run history for those).
A lane is "idle" when it held an open (not yet applied) item but the run named none of its items (no edit file, no SKIPPED note).
"""
import os, re, subprocess, sys
from collections import Counter, defaultdict
from datetime import datetime, timezone, timedelta

ROOT = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip() or "."
os.chdir(ROOT)
CT = timezone(timedelta(hours=-6))   # America/Chicago, standard time (the project's log times use -06:00)

def sh(*a):
    r = subprocess.run(a, capture_output=True, text=True)
    return r.stdout if r.returncode == 0 else ""

def t(ts):
    return datetime.fromtimestamp(ts, CT).strftime("%m-%d %H:%M")

shallow = sh("git", "rev-parse", "--is-shallow-repository").strip() == "true"

# --- commits, oldest first -------------------------------------------------------------------
subs, reviews = [], []
for line in reversed(sh("git", "log", "--format=%h\t%ct\t%an\t%s").splitlines()):
    h, ct, an, s = line.split("\t", 3)
    ct = int(ct)
    m = re.match(r"Review (\w+) \((spec|verify)\)", s)
    if m:
        reviews.append((ct, h, m.group(2), s))
        continue
    if an.startswith("stick-melee-") or an.startswith("github-actions") or s.startswith("Review ") or "[MANUAL]" in s:
        continue
    files = [f for f in sh("git", "show", "--name-only", "--diff-filter=A", "--format=", h).splitlines() if f]
    if files and all(re.match(r"^(edits|proposals)/[^/]+\.md$", f) for f in files):
        subs.append((h, ct, s, files))

# apply-edits commits "<ID>: ..." when an item lands; such an item is no longer open for its lane.
applied = [(int(ct), s.split(":", 1)[0]) for ct, s in
           (l.split("\t", 1) for l in sh("git", "log", "--author=stick-melee-apply-edits", "--format=%ct\t%s").splitlines())]
def applied_before(ts):
    return {i for c, i in applied if c < ts}

runs = []
for c in subs:
    if runs and c[1] - runs[-1][0][1] <= 40 * 60:
        runs[-1].append(c)
    else:
        runs.append([c])

# --- skip reasons (CHANGELOG) and rejections (edits/rejected) -----------------------------------
skips = []   # (time text, ID, reason)
cl = open("CHANGELOG.md", encoding="utf-8").read()
for m in re.finditer(r"^## (\S+) \[IMPLEMENT\] SKIPPED (\S+)\n(.*?)(?=^## |\Z)", cl, re.S | re.M):
    bullets = [b[2:].strip() for b in m.group(3).splitlines() if b.startswith("- ")]
    reason = next((b for b in bullets if not b.startswith("TODO")), bullets[0] if bullets else "(no reason given)")
    skips.append((m.group(1)[5:16].replace("T", " "), m.group(2), reason))

tests_failed = False
def rej_kind(r):
    for k, pat in [("SEARCH text not found / not unique (stale anchor or bad copy)", r"SEARCH text found \d+ times"),
                   ("item done out of order (a dependency still fails)", r"depends on are unfinished|out of order"),
                   ("duplicate / stale submission (item already logged or applied)", r"already has an \[IMPLEMENT\]|duplicate|already|stale"),
                   ("index.html shrank / broke", r"shrank|lines \(was|does not parse|placeholder"),
                   ("tests failed", r"tests failed|^M\d|^R\w+-\d|passed, \d+ failed"),
                   ("malformed edit file", r"no blocks|malformed|format")]:
        if re.search(pat, r, re.I):
            return k
    return "tests failed" if re.search(r"FAIL", r) or tests_failed else "other"

rejected = []   # (file, ID, kind, reason)
rdir = "edits/rejected"
for f in sorted(os.listdir(rdir)) if os.path.isdir(rdir) else []:
    if not f.endswith(".md"):
        continue
    txt = open(os.path.join(rdir, f), encoding="utf-8", errors="replace").read()
    tail = txt[txt.rfind("# REJECTED"):] if "# REJECTED" in txt else txt[-3000:]
    m = re.findall(r"^(?:REJECTED|FAIL):?\s+(?!tests failed)(.*)$", tail, re.M)
    reason = m[0].strip() if m else ("tests failed" if "FAIL: tests failed" in tail else "(no reason line)")
    iid = re.sub(r"^\d{8}-\d{6}-", "", f[:-3])
    tests_failed = "FAIL: tests failed" in tail
    rejected.append((f, iid, rej_kind(reason), reason))

# --- per run: who delivered --------------------------------------------------------------------
LANES = ("Benjamin", "Lucas")
rows = []
tally = {ln: Counter() for ln in LANES + ("Harper",)}
for run in runs:
    po = sh("git", "show", f"{run[0][0]}^:tools/pass-order.txt")
    lane_of = {}
    for l in po.splitlines():
        if l and not l.startswith("#"):
            c = l.split("\t") + ["", "", "", ""]
            if c[0] not in applied_before(run[0][1]):
                lane_of[c[0]] = c[3].strip()
    text = " ".join(r[2] + " " + " ".join(r[3]) for r in run)
    for r in run:   # SKIPPED notes live inside the edit files
        for f in r[3]:
            if f.startswith("edits/"):
                text += " " + sh("git", "show", f"{r[0]}:{f}")[:4000]
    drafts = sum(1 for r in run for f in r[3] if f.startswith("proposals/"))
    cells = {}
    if not any(lane_of.values()):
        cells = {ln: "-" for ln in LANES}   # before lanes existed
    else:
        for ln in LANES:
            mine = [i for i, l in lane_of.items() if l == ln]
            if not mine:
                cells[ln] = "no item"; tally[ln]["no item"] += 1; continue
            hit = [i for i in mine if re.search(r"(?<![\w-])" + re.escape(i) + r"(?![\w-])", text)]
            sk = [i for i in hit if re.search(r"SKIPPED\s+" + re.escape(i) + r"(?![\w-])", text)]
            if sk:
                cells[ln] = "SKIPPED " + ", ".join(sk); tally[ln]["skipped"] += 1
            elif hit:
                cells[ln] = "edit " + ", ".join(hit); tally[ln]["delivered"] += 1
            else:
                cells[ln] = "IDLE (held " + ", ".join(mine) + ")"; tally[ln]["idle"] += 1
    tally["Harper"]["drafts"] += drafts
    tally["Harper"]["runs"] += 1
    tally["Harper"]["runs with no draft"] += drafts == 0
    rows.append((run[0][1], ", ".join(r[0] for r in run), cells, drafts))

# --- gaps: hours with no implementer run (it is scheduled hourly) ---------------------------------
gaps = []
for a, b in zip(rows, rows[1:]):
    if b[0] - a[0] > 100 * 60:
        gaps.append((t(a[0]), t(b[0]), round((b[0] - a[0]) / 3600 - 1)))

# --- report -------------------------------------------------------------------------------------
o = []
o.append("# Agent runs (generated by tools/runlog.py; do not edit)")
o.append(f"Generated: {datetime.now(CT).isoformat(timespec='seconds')}   HEAD: {sh('git', 'rev-parse', '--short', 'HEAD').strip()}"
         + ("   WARNING: shallow clone, older runs missing" if shallow else ""))
o.append(f"Implementer runs found: {len(rows)} ({t(rows[0][0])} to {t(rows[-1][0])})" if rows else "Implementer runs found: 0")
o.append(f"Reviewer commits: {sum(1 for r in reviews if r[2]=='spec')} spec, {sum(1 for r in reviews if r[2]=='verify')} verify "
         "(runs that stopped at step 2 commit nothing and are not counted)")
o.append("")
o.append("## Per lane")
o.append("Owner decision 30 (2026-12-10) made a delivery from every lane mandatory; before it, an idle lane was allowed. "
         "Harper drafts since owner decision 29 (2026-12-09).")
o.append("| Lane | Runs holding an item | Delivered an edit | SKIPPED (with a note) | IDLE (silent) | No item |")
o.append("| --- | --- | --- | --- | --- | --- |")
for ln in LANES:
    c = tally[ln]; held = c["delivered"] + c["skipped"] + c["idle"]
    o.append(f"| {ln} | {held} | {c['delivered']} | {c['skipped']} | {c['idle']} | {c['no item']} |")
h = tally["Harper"]
o.append(f"| Harper (drafts) | {h['runs']} runs | {h['drafts']} drafts | - | {h['runs with no draft']} runs with no draft | - |")
o.append("")
o.append(f"## Skip reasons ({len(skips)} SKIPPED entries in CHANGELOG.md)")
for when, iid, reason in skips:
    o.append(f"- {when} {iid}: {reason}")
o.append("")
o.append(f"## Rejected edit files ({len(rejected)})")
for k, n in Counter(r[2] for r in rejected).most_common():
    o.append(f"- {n} x {k}")
for f, iid, k, reason in rejected:
    o.append(f"  - {f}: {reason[:200]}")
o.append("")
o.append(f"## Missing implementer runs ({len(gaps)} gaps of 100+ minutes)")
for a, b, n in gaps:
    o.append(f"- {a} -> {b}: about {n} hourly run(s) delivered nothing")
o.append("")
o.append("## Runs, newest first")
o.append("| Time (CT) | Commits | Benjamin | Lucas | Harper drafts |")
o.append("| --- | --- | --- | --- | --- |")
for ct, hs, cells, d in reversed(rows):
    o.append(f"| {t(ct)} | {hs} | {cells.get('Benjamin','-')} | {cells.get('Lucas','-')} | {d} |")
out = "\n".join(o) + "\n"
if "--stdout" in sys.argv:
    sys.stdout.write(out)
else:
    open("tools/runs.md", "w", encoding="utf-8").write(out)
    print(f"tools/runs.md: {len(rows)} runs, {len(skips)} skips, {len(rejected)} rejections, {len(gaps)} gaps")
