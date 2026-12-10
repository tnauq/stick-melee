#!/usr/bin/env python3
"""Check implementer-drafted specs in proposals/ (owner decision 29; format: proposals/README.md).

For every proposals/<ID>.md: the header and required fields exist, the ROADMAP item exists, is TODO and is not
already in REVIEW.md, and every ANCHOR occurs exactly once in index.html and inside the view/ chunk it names.
A passing file gets one trailing line `# CI CHECK <time> OK (...)` (rewritten when the result changes).
A failing file is moved to proposals/rejected/<time>-<file> with the reason appended. At most MAX drafts wait;
newer ones beyond that are rejected so the reviewer's queue stays small.
Run by .github/workflows/state.yml. Prints what it did; exit 0 always (results are written to the files).
"""
import glob, os, re, subprocess, datetime

MAX = 6
now = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-6))).isoformat(timespec="seconds")
src = open("index.html", encoding="utf-8").read()
roadmap = open("ROADMAP.md", encoding="utf-8").read()
review = open("REVIEW.md", encoding="utf-8").read()
passorder = open("tools/pass-order.txt", encoding="utf-8").read() if os.path.isfile("tools/pass-order.txt") else ""

def status(iid):
    m = re.search(r"^### " + re.escape(iid) + r"\b.*\n(?:(?!### ).*\n)*?status:\s*(\S+)", roadmap, re.M)
    return m.group(1) if m else None

def check(path):
    raw = open(path, encoding="utf-8-sig").read().replace("\r\n", "\n")
    body = re.sub(r"\n*^# CI CHECK .*\Z", "", raw, flags=re.M | re.S).rstrip("\n")
    t = "\n".join(l for l in body.split("\n") if not re.match(r"^\s*```[\w-]*\s*$", l))
    t = re.sub(r"^\s*[*`]*(PROPOSAL|Lane|Why|Change|Data|Pitfall|Done when|Edit sites)[*`]*:[*`]*", r"\1:", t, flags=re.M)
    errs = []
    m = re.match(r"\s*PROPOSAL:\s*([A-Z0-9]+(?:-[A-Za-z0-9]+)+)", t)
    if not m:
        return body, None, ["first line must be 'PROPOSAL: <ROADMAP-ID>'"]
    iid = m.group(1)
    for f in ("Lane", "Why", "Change", "Data", "Pitfall", "Done when", "Edit sites"):
        if not re.search(r"^" + f + r":\s*\S", t, re.M):
            errs.append(f"missing field '{f}:'")
    base = re.sub(r"(?<=\d)[a-z]$", "", iid)  # M1-ATK-04a -> M1-ATK-04
    own = status(iid)
    st = own or status(base)
    # A part (<ID>b) of an ASSIGNED item may be drafted while it is not itself assigned (spec run 523e338).
    part_open = own is None and iid != base and st is not None and st.startswith("ASSIGNED") and not re.search(r"^" + re.escape(iid) + r"\t", passorder, re.M)
    if st is None:
        errs.append(f"{iid} is not a ROADMAP.md item (### {iid} not found)")
    elif not st.startswith("TODO") and not part_open:
        errs.append(f"{iid} has status {st} in ROADMAP.md (only TODO items may be drafted)")
    if re.search(r"^###\s+\d+\.\s+" + re.escape(iid) + r"\b", review, re.M) or re.search(r"\[READY\]\s*" + re.escape(iid) + r"\b", review):
        errs.append(f"{iid} is already assigned or [READY] in REVIEW.md")
    anchors = re.findall(r"^<<<<<<< ANCHOR\s+(\S+)\s*\n(.*?)\n>>>>>>> ANCHOR\s*$", t, re.S | re.M)
    if not anchors:
        errs.append("no ANCHOR blocks ('<<<<<<< ANCHOR view/index-NN.txt' ... '>>>>>>> ANCHOR')")
    if len(re.findall(r"^<<<<<<<|^>>>>>>>", t, re.M)) != 2 * len(anchors):
        errs.append("an ANCHOR block is malformed (markers on their own lines)")
    for i, (chunk, a) in enumerate(anchors, 1):
        n = src.count(a)
        first = a.strip().splitlines()[0][:80] if a.strip() else ""
        if not a.strip():
            errs.append(f"anchor {i}: empty"); continue
        if n != 1:
            loose = sum(1 for l in src.splitlines() if l.strip() == first.strip())
            hint = " (a line with that text exists but whitespace differs: copy it exactly)" if n == 0 and loose else ""
            errs.append(f"anchor {i}: found {n} times in index.html, must be exactly 1{hint}; first line {first!r}")
            continue
        if not os.path.isfile(chunk) or a not in open(chunk, encoding="utf-8").read():
            errs.append(f"anchor {i}: not inside {chunk}; see view/MAP.md for the right chunk")
    return body, iid, errs

files = sorted((f for f in glob.glob("proposals/*.md") if not f.endswith("README.md")),
               key=lambda f: (subprocess.run(["git", "log", "-1", "--format=%ct", "--", f], capture_output=True, text=True).stdout.strip() or "9" * 10, f))
ok_count, seen = 0, set()
for f in files:
    body, iid, errs = check(f)
    if not errs and iid in seen:
        errs = [f"a draft for {iid} already waits in proposals/"]
    if not errs and ok_count >= MAX:
        errs = [f"{MAX} drafts already wait for the reviewer; draft again after it has taken one"]
    if errs:
        os.makedirs("proposals/rejected", exist_ok=True)
        dest = "proposals/rejected/" + datetime.datetime.now().strftime("%Y%m%d-%H%M%S") + "-" + os.path.basename(f)
        subprocess.run(["git", "mv", f, dest], check=True)
        with open(dest, "w", encoding="utf-8") as fh:
            fh.write(body + f"\n\n# REJECTED {now} by CI (tools/check_proposals.py)\n" + "\n".join("- " + e for e in errs) + "\n")
        print(f"REJECTED {f}: {'; '.join(errs)}")
    else:
        ok_count += 1
        seen.add(iid)
        n = len(re.findall(r"^<<<<<<< ANCHOR", body, re.M))
        old = open(f, encoding="utf-8").read()
        prev = re.findall(r"^# CI CHECK \S+ (.*)$", old, re.M)
        res = f"OK ({n} anchors unique, {iid} is TODO)"
        if not prev or prev[-1] != res:
            with open(f, "w", encoding="utf-8") as fh:
                fh.write(body + f"\n\n# CI CHECK {now} {res}\n")
        print(f"OK {f}")
