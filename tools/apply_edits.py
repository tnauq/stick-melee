#!/usr/bin/env python3
"""Apply one implementer edit file (edits/<ID>.md) to index.html and prepend its CHANGELOG entry.

Used by .github/workflows/apply-edits.yml (the mobile path: the implementer has no shell, only a
GitHub file API that truncates large files, so it commits a small edit file and CI applies it).

Edit file format (plain text):
    ITEM: M1-GRAB-06
    CHANGELOG:
    - what changed (one or more bullets)
    - Deviation: none
    <<<<<<< SEARCH
    exact lines copied from index.html
    =======
    replacement lines
    >>>>>>> REPLACE
    (more SEARCH/REPLACE blocks...)

A SKIPPED item has `ITEM: SKIPPED M1-GRAB-06` and no blocks (its CHANGELOG bullets say what failed).
Every SEARCH text must occur exactly once in its target file at the moment its block is applied.

Target files (owner decision 37, M2-ENG-01): blocks apply to index.html unless a line `FILE: <path>` comes before
them; that path is the target of every following block until the next FILE: line. Allowed paths: index.html and
src/<dirs>/<name>.js (lower-case letters, digits, _ and -). A block with an empty SEARCH creates a new src/ file whose
whole content is the REPLACE text (only when that file does not exist yet). A block whose text is not in its target file
but occurs exactly once in exactly one other game file is applied there (a forgotten FILE: line).
Exit 0 = applied; exit 1 = rejected (reason on stdout). Never writes anything on rejection.
"""
import glob, re, sys, subprocess

def reject(msg):
    print("REJECTED: " + msg)
    sys.exit(1)

def main(path):
    raw = open(path, encoding="utf-8-sig").read().replace("\r\n", "\n")
    # Tolerate chat formatting: code-fence lines (index.html has none) and **ITEM:** / `ITEM:` decoration.
    raw = "\n".join(l for l in raw.split("\n") if not re.match(r"^\s*```[\w-]*\s*$", l))
    raw = re.sub(r"^\s*[*`]*(ITEM|CHANGELOG)[*`]*:[*`]*", r"\1:", raw, flags=re.M)
    m = re.match(r"\s*ITEM:\s*(SKIPPED\s+)?([A-Z0-9]+(?:-[A-Za-z0-9]+)+)\s*\n", raw)
    if not m:
        reject("first line must be 'ITEM: <ID>' or 'ITEM: SKIPPED <ID>'.")
    skipped, item = bool(m.group(1)), m.group(2)
    rest = raw[m.end():]
    cm = re.match(r"\s*CHANGELOG:\s*\n((?:[ \t]*[-*\u2022].*\n?)+)", rest)
    if not cm and skipped:   # spec run 048518d: edits/README allows a SKIPPED note with bullets right after the ITEM line
        cm = re.match(r"\s*((?:[ \t]*[-*\u2022].*\n?)+)", rest)
    if not cm:
        reject("second section must be 'CHANGELOG:' followed by '- ' bullet lines.")
    bullets = ["- " + re.sub(r"^\s*[-*\u2022]\s*", "", l).rstrip() for l in cm.group(1).splitlines() if l.strip()]
    body = rest[cm.end():]
    blocks, target = [], "index.html"
    for fm in re.finditer(r"^[ \t]*[*`]*FILE[*`]*:[*`]*[ \t]*(\S+?)[*`]*[ \t]*$|<<<<<<< SEARCH\n(.*?)\n?=======\n(.*?)\n?>>>>>>> REPLACE", body, re.S | re.M):
        if fm.group(1) is not None:
            target = fm.group(1)
            if target != "index.html" and not re.fullmatch(r"src/(?:[a-z0-9_-]+/)*[a-z0-9_-]+\.js", target):
                reject(f"FILE: {target!r} is not allowed (only index.html or src/<dirs>/<name>.js, lower-case).")
        else:
            blocks.append((target, fm.group(2), fm.group(3)))
    leftovers = re.sub(r"<<<<<<< SEARCH\n.*?>>>>>>> REPLACE", "", body, flags=re.S)
    if re.search(r"<<<<<<<|=======|>>>>>>>", leftovers):
        reject("a SEARCH/REPLACE block is malformed (markers must be exactly '<<<<<<< SEARCH', '=======', '>>>>>>> REPLACE' on their own lines).")
    if skipped and blocks:
        reject("a SKIPPED item must not contain SEARCH/REPLACE blocks.")
    if not skipped and not blocks:
        reject("no SEARCH/REPLACE blocks (write 'ITEM: SKIPPED <ID>' to skip an item).")

    import os
    files, created = {}, set()
    for i, (target, search, repl) in enumerate(blocks, 1):
        if target not in files:
            files[target] = open(target, encoding="utf-8").read() if os.path.exists(target) else None
        src = files[target]
        if not search.strip():
            if target == "index.html" or src is not None:
                reject(f"block {i}: empty SEARCH text (allowed only to create a new src/ file; {target} exists).")
            files[target] = repl if repl.endswith("\n") else repl + "\n"
            created.add(target)
            continue
        if src is None:
            reject(f"block {i}: {target} does not exist (create it first with an empty SEARCH block).")
        n = src.count(search)
        if n == 0 and len(search.strip()) >= 20:
            # A forgotten (or wrong) FILE: line ([MANUAL] 2026-12-22; it cost M2-STG-07a and M2-ENG-01ae a run): the text is not in
            # the named file but occurs exactly once in exactly one other game file, so that file is the one meant.
            others = {f: files.get(f) or open(f, encoding="utf-8").read() for f in ["index.html"] + sorted(glob.glob("src/**/*.js", recursive=True)) if f != target}
            homes = [f for f, text in others.items() if search in text]
            if len(homes) == 1 and others[homes[0]].count(search) == 1:
                print(f"block {i}: not in {target}; applied to {homes[0]}, the only file that has it (write 'FILE: {homes[0]}' before the block)")
                files[homes[0]] = others[homes[0]].replace(search, repl, 1)
                continue
        if n == 0:
            # Fallback: the same lines with only leading/trailing whitespace differing (a common copy error).
            sl = [l.strip() for l in search.split("\n")]
            lines = src.split("\n")
            st = [l.strip() for l in lines]
            hits = [k for k in range(len(lines) - len(sl) + 1) if st[k:k + len(sl)] == sl]
            if len(hits) == 1:
                k = hits[0]
                lines[k:k + len(sl)] = repl.split("\n")
                files[target] = "\n".join(lines)
                print(f"block {i}: matched ignoring indentation ({target} line {k + 1})")
                continue
            n = len(hits)
        if n != 1:
            first = search.strip().splitlines()[0][:100]
            hint = ""
            if n == 0:
                loose = [ln for ln in src.splitlines() if ln.strip() == first.strip()]
                hint = (" A line with the same text exists but indentation/whitespace differs; copy it exactly."
                        if loose else " Its first line does not exist either: re-read the current file from main.")
            reject(f"block {i}: SEARCH text found {n} times in {target} (must be exactly 1). First line: {first!r}.{hint}"
                   + (" Add more surrounding lines to make it unique." if n > 1 else ""))
        files[target] = src.replace(search, repl, 1)

    now = subprocess.run(["date", "-Iseconds"], capture_output=True, text=True,
                         env={"TZ": "America/Chicago", "PATH": "/usr/bin:/bin"}).stdout.strip()
    title = ("SKIPPED " + item) if skipped else item
    entry = f"## {now} [IMPLEMENT] {title}\n" + "\n".join(b if b.lstrip().startswith("-") else "- " + b for b in bullets) + "\n\n"
    for target, text in files.items():
        if os.path.dirname(target):
            os.makedirs(os.path.dirname(target), exist_ok=True)
        open(target, "w", encoding="utf-8").write(text)
    log = open("CHANGELOG.md", encoding="utf-8").read()
    open("CHANGELOG.md", "w", encoding="utf-8").write(entry + log)
    first_bullet = bullets[0].lstrip("- ").strip() if bullets else ""
    print(f"APPLIED {title}: {first_bullet}"[:200])
    print(f"({len(blocks)} block(s) applied" + (f"; files: {', '.join(sorted(files))}" if files else "") + (f"; created: {', '.join(sorted(created))}" if created else "") + ")")

if __name__ == "__main__":
    main(sys.argv[1])
