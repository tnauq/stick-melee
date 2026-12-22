#!/usr/bin/env python3
"""Write STATE.md: a small, generated snapshot of the repo for the reviewer (owner decision 29).

The reviewer reads this file FIRST every run, instead of re-deriving the same facts from git log,
CHANGELOG.md, REVIEW.md and ROADMAP.md. Everything here is computed from the repo, never narrated by a
model. Run by .github/workflows/state.yml after every push and every apply-edits run.
Usage: python3 tools/state.py   (needs git history back to the last reviewed commit; CI fetches 80)
"""
import os, re, subprocess, datetime, glob

def sh(*a, check=False):
    r = subprocess.run(a, capture_output=True, text=True)
    return r.stdout.strip() if (r.returncode == 0 or not check) else None

def read(p):
    try:
        return open(p, encoding="utf-8").read()
    except FileNotFoundError:
        return ""

now = datetime.datetime.now(__import__("zoneinfo").ZoneInfo("America/Chicago")).isoformat(timespec="seconds")
head = sh("git", "rev-parse", "--short", "HEAD")
review = read("REVIEW.md")
m = re.search(r"Reviewed commit:\s*([0-9a-f]{7,40})", review)
last = m.group(1)[:7] if m else ""
known = bool(last) and subprocess.run(["git", "cat-file", "-e", last + "^{commit}"]).returncode == 0
rng = f"{last}..HEAD" if known else "HEAD~30..HEAD"

# --- commits since the last review, classified -------------------------------------------------
applied, rejected, submissions, manual, reviews, other = [], [], [], [], [], []
for line in sh("git", "log", rng, "--format=%h\t%an\t%s").splitlines():
    if not line:
        continue
    h, an, s = line.split("\t", 2)
    files = [f for f in sh("git", "show", "--name-only", "--format=", h).splitlines() if f]
    if an == "stick-melee-apply-edits" or an == "stick-melee-state":
        if s.startswith("edits: ") and s.endswith(" applied"):
            applied.append(s[7:-8])
        elif s.startswith("edits: ") and s.endswith(" rejected"):
            rejected.append(s[7:-9])
        continue
    if s.startswith("Review ") or an == "stick-melee-reviewer":
        reviews.append(f"{h} {s[:80]}")
    elif "[MANUAL]" in s:
        manual.append(f"{h} {s[:90]}")
    elif files and all(re.match(r"^(edits|proposals)/[^/]+\.md$", f) for f in files):
        submissions.append(f"{h} {', '.join(files)}")
    else:
        other.append(f"{h} {an}: {s[:70]} [{', '.join(files[:6])}]")
index_changed = known and sh("git", "diff", "--name-only", rng, "--", "index.html") != ""
new_rejected = sorted(sh("git", "diff", "--name-only", "--diff-filter=A", rng, "--", "edits/rejected").split()) if known else []
pending_edits = sorted(f for f in glob.glob("edits/*.md") if not f.endswith("README.md"))

# --- tests -------------------------------------------------------------------------------------
r = subprocess.run(["node", "tests/sim.js"], capture_output=True, text=True)
out = r.stdout + r.stderr
summary = (out.strip().splitlines() or ["(no output)"])[-1]
todos = [(l.startswith("TODO-PASS"), l[11:]) for l in out.splitlines() if re.match(r"^TODO-(PASS|FAIL)  ", l)]

# --- lanes (tools/pass-order.txt) --------------------------------------------------------------
log = read("CHANGELOG.md")
cut = re.search(r"^## .*\[REVIEW\]", log, re.M)
pending_log = log[:cut.start()] if cut else log
items = []
for l in read("tools/pass-order.txt").splitlines():
    if not l or l.startswith("#"):
        continue
    c = l.split("\t") + ["", "", "", ""]
    iid, pre, after, lane = c[0], c[1], c[2].strip() or "-", c[3].strip() or "?"
    mine = [p for p, n in todos if n.startswith(pre)]
    landed = re.search(r"^## \S+ \[IMPLEMENT\] " + re.escape(iid) + r"\b", pending_log, re.M) is not None
    skipped = f"SKIPPED {iid}" in pending_log
    if skipped:
        st = "SKIPPED"
    elif mine and all(mine):
        st = "TODO-PASS (verify)"
    elif landed:
        st = "landed, TODO still failing"
    else:
        st = "open"
    items.append((lane, iid, after, st, f"{sum(mine)}/{len(mine)}"))
lanes = {}
for lane, iid, after, st, tp in items:
    lanes.setdefault(lane, []).append((iid, after, st, tp))
# Harper drafts specs in proposals/ (owner decision 29a), so only Benjamin and Lucas must have an open item.
empty = [ln for ln in ("Benjamin", "Lucas") if not any(st == "open" for _, _, st, _ in lanes.get(ln, []))]

# --- last implementer run: did every lane deliver? (owner decision 30) ---------------------------
# A run = the implementer's submission commits (only new edits/ or proposals/ files) within 40 minutes of its
# newest one. Benjamin / Lucas delivered if the run names one of their items (edit file or SKIPPED note), per the
# pass-order.txt of that time; a lane with no open item drafts instead. Harper delivered if the run added a
# proposals/ file; when Lucas had no item the run needs one more draft.
def last_run():
    rows = []
    for line in sh("git", "log", "-60", "--format=%h\t%ct\t%an\t%s").splitlines():
        if not line:
            continue
        h, ct, an, s = line.split("\t", 3)
        if an.startswith("stick-melee-") or an.startswith("github-actions") or s.startswith("Review ") or "[MANUAL]" in s:
            continue
        files = [f for f in sh("git", "show", "--name-only", "--diff-filter=A", "--format=", h).splitlines() if f]
        if files and all(re.match(r"^(edits|proposals)/[^/]+\.md$", f) for f in files):
            rows.append((h, int(ct), s, files))
    if not rows:
        return None
    t0 = rows[0][1]
    return [r for r in rows if t0 - r[1] <= 40 * 60]

run = last_run()
idle = []
run_line = "none found in the last 60 commits"
if run:
    oldest = run[-1][0]
    po = sh("git", "show", f"{oldest}^:tools/pass-order.txt") or ""
    lane_of = {}
    for l in po.splitlines():
        if l and not l.startswith("#"):
            c = l.split("\t") + ["", "", "", ""]
            lane_of[c[0]] = c[3].strip()
    text = " ".join(r[2] + " " + " ".join(r[3]) for r in run)
    drafts = sum(1 for r in run for f in r[3] if f.startswith("proposals/"))
    def named(ln):
        return any(re.search(r"(?<![\w-])" + re.escape(i) + r"(?:-\d+)?(?![\w-])", text) for i, l in lane_of.items() if l == ln)
    had = {ln: any(l == ln for l in lane_of.values()) for ln in ("Benjamin", "Lucas")}
    need_drafts = 1 + sum(1 for ln in ("Benjamin", "Lucas") if not had[ln])
    for ln in ("Benjamin", "Lucas"):
        if had[ln] and not named(ln):
            idle.append(ln)
    if drafts < need_drafts:
        idle.append(f"Harper/drafts ({drafts} of {need_drafts})")
    run_line = f"{', '.join(r[0] for r in reversed(run))}; drafts {drafts}/{need_drafts}; idle: {', '.join(idle) or 'none'}"

# --- backlog and proposals ---------------------------------------------------------------------
bl = re.search(r"^## Backlog.*?(?=^## |\Z)", review, re.S | re.M)
ready = re.findall(r"^\d+\.\s*\[READY\]\s*(\S+)", bl.group(0), re.M) if bl else []
props = []
for f in sorted(glob.glob("proposals/*.md")):
    if f.endswith("README.md"):
        continue
    t = read(f)
    c = re.findall(r"^# CI CHECK .*$", t, re.M)
    props.append(f"{f}: {c[-1][2:] if c else 'not checked yet'}")
new_prop_rejects = sorted(sh("git", "diff", "--name-only", "--diff-filter=A", rng, "--", "proposals/rejected").split()) if known else []

# --- roadmap counts ----------------------------------------------------------------------------
counts, iid = {}, None
for l in read("ROADMAP.md").splitlines():
    mm = re.match(r"^#{3,4} ((?:M\d|P)-\S+)", l)
    if mm:
        iid = mm.group(1)
        continue
    if iid and l.startswith("status:"):
        ms = iid.split("-")[0]
        d, t = counts.get(ms, (0, 0))
        counts[ms] = (d + (1 if re.match(r"status:\s*(DONE|DROPPED)", l) else 0), t + 1)
        iid = None

# --- decision for the reviewer -----------------------------------------------------------------
reasons = []
if index_changed: reasons.append("index.html changed")
if new_rejected: reasons.append(f"{len(new_rejected)} new edit rejection(s)")
if any(" OK (" in p for p in props): reasons.append("proposal(s) passed CI and wait for review")
if empty: reasons.append("lane(s) with no open item: " + ", ".join(empty))
if idle: reasons.append("lane(s) idle in the last implementer run: " + ", ".join(idle))
if other: reasons.append("unclassified commit(s) to inspect")
fm = re.search(r"(\d+) failed", summary)
if r.returncode != 0 or (fm and int(fm.group(1)) > 0): reasons.append("tests failing")

# --- implementer daily cap (owner decision 35) ------------------------------------------------
DAILY_CAP = 16
today = now[:10]
items_today = len(re.findall(r"^## " + re.escape(today) + r"T[^\n]*\[IMPLEMENT\]", read("CHANGELOG.md"), re.M))
# STATE.md is only regenerated by CI runs, and GitHub's scheduled midnight refresh can be hours late
# (2026-12-21: 6h45m), so the line names its date and says a later Chicago date means a fresh count of 0.
cap_line = (f"Implementer items today: {items_today} of {DAILY_CAP} (Chicago date {today}, owner decision 35)"
            + (f": CAP REACHED for {today} only; if the Chicago date is now later than {today}, the count is 0 and the cap does not apply"
               if items_today >= DAILY_CAP else ""))

L = [
    "# STATE (generated by tools/state.py; do not edit)",
    f"Generated: {now}   HEAD: {head}   Last review covered: {last or '?'}{'' if known else ' (not in fetched history)'}",
    f"Tests: {summary}",
    f"Roadmap done/total: " + ", ".join(f"{k} {d}/{t}" for k, (d, t) in sorted(counts.items())),
    f"Work needed: {'YES: ' + '; '.join(reasons) if reasons else 'NO (nothing changed, every lane has an open item)'}",
    cap_line,
    "",
    f"## Since {last or '?'}",
    f"- index.html changed: {'yes' if index_changed else 'no'}",
    "- Applied edit files: " + (", ".join(applied) or "none"),
    "- Rejected edit files: " + (", ".join(new_rejected) or "none"),
    "- Pending edit files (not yet processed): " + (", ".join(pending_edits) or "none"),
    "- Implementer submissions: " + ("; ".join(submissions) or "none"),
    "- Last implementer run (owner decision 30: every lane delivers every run): " + run_line,
    "- Reviews: " + ("; ".join(reviews) or "none"),
    "- [MANUAL] owner commits: " + ("; ".join(manual) or "none"),
    "- Other commits (inspect for DEV_RULES violations): " + ("; ".join(other) or "none"),
    "",
    "## Lanes (tools/pass-order.txt)",
]
for ln in ("Benjamin", "Harper", "Lucas"):
    rows = lanes.get(ln, [])
    L.append(f"- {ln}: " + ("; ".join(f"{i} [{st}, TODO {tp}, after {a}]" for i, a, st, tp in rows) or ("drafting in proposals/" if ln == "Harper" else "(nothing assigned: drafts in proposals/)")))
for ln in sorted(set(lanes) - {"Benjamin", "Harper", "Lucas"}):
    L.append(f"- {ln}: " + "; ".join(f"{i} [{st}]" for i, a, st, tp in lanes[ln]))
L += [
    "",
    f"## Backlog: {len(ready)} [READY] item(s): " + (", ".join(ready) or "none"),
    "## Proposals (proposals/, drafted by the implementer, owner decision 29)",
]
L += [f"- {p}" for p in props] or ["- none pending"]
if new_prop_rejects:
    L.append("- Rejected by CI since the last review: " + ", ".join(new_prop_rejects))
open("STATE.md", "w", encoding="utf-8").write("\n".join(L) + "\n")
print("\n".join(L[:5]))
