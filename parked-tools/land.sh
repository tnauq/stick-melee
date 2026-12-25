#!/bin/bash
# land.sh TREE MSG [ID=STATUS ...] : TREE holds the finished work as uncommitted or WIP commits on a branch. Makes the two landing commits on the newest main in /tmp/sm/land (branch landing).
# In a STATUS, @SHA stands for the first landing commit. New CHANGELOG entries (what TREE has above the first line of the merge base's file) go on top of main's file.
set -e; TREE=$1; MSG=$2; shift 2; cd /home/claude/stick-melee; git fetch -q origin main
[ -d /tmp/sm/land ] || git worktree add -q --detach /tmp/sm/land origin/main
cd $TREE; git add -A; git diff --cached --quiet || git commit -qm "WIP $MSG"; B=$(git merge-base HEAD origin/main); git diff --binary $B HEAD -- . ':!view' ':!STATE.md' ':!CHANGELOG.md' > /tmp/sm/land.patch
git show $B:CHANGELOG.md > /tmp/sm/cl_base.md; cp CHANGELOG.md /tmp/sm/cl_tree.md
cd /tmp/sm/land; git checkout -q -f --detach origin/main; git clean -qfd; git checkout -q -B landing
git apply --3way --whitespace=nowarn /tmp/sm/land.patch 2>&1 | grep -v "cleanly\|^Falling\|^Applied patch" | head -20 || true
if git status --short | grep -q "^UU\|^AA"; then echo "CONFLICT"; git status --short | grep "^UU\|^AA"; exit 1; fi
python3 - <<'P'
b=open('/tmp/sm/cl_base.md').read(); t=open('/tmp/sm/cl_tree.md').read(); assert t.endswith(b), 'the changelog of the tree changed below its new entries'; new=t[:len(t)-len(b)]
p='/tmp/sm/land/CHANGELOG.md'; s=open(p).read(); open(p,'w').write(new+s); print('changelog:', new.count('\n## ')+new.startswith('## '), 'new')
P
git add -A; git commit -qm "[MANUAL] $MSG"; O=$(git rev-parse --short HEAD)
A=(); for s in "$@"; do A+=("${s//@SHA/$O}"); done; [ ${#A[@]} -gt 0 ] && python3 /tmp/sm/status.py . "${A[@]}" | cut -c1-150
python3 tools/make_view.py > /dev/null; python3 /tmp/sm/hints.py . $O; git add -A; git diff --cached --quiet || git commit -qm "[MANUAL] ROADMAP statuses, REVIEW chunk hints and view/ after ${MSG#* }"
python3 /tmp/sm/anchors.py . | tail -1; git log --oneline -3 | cut -c1-130
