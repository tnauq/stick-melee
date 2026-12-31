# probe-grok results

One-time capability check. No game code was changed.

Environment: Linux sandbox, Grok Build, 2026-12-31.
Authenticated GitHub user: tnauq.
Cloned into `/tmp/stick-melee` so the workspace app was left alone.

## 1. node --version && git --version

Command:

```
node --version && git --version
```

Last 3 lines printed:

```
v22.24.0
git version 2.39.5
```

Duration: 62 ms (tool wrapper reported 0.1s)
Exit code: 0

## 2. git clone --depth 1 https://github.com/tnauq/stick-melee

Command:

```
git clone --depth 1 https://github.com/tnauq/stick-melee /tmp/stick-melee
```

Last 3 lines printed:

```
Cloning into '/tmp/stick-melee'...
Updating files: 100% (1538/1538), done.
EXIT:0
```

Duration: 6096 ms (~6.1s)
Exit code: 0

## 3. node tests/sim.js 12 40 457 460

Command (run from `/tmp/stick-melee`):

```
cd /tmp/stick-melee && node tests/sim.js 12 40 457 460
```

Last 3 lines printed:

```
PASS  M5-MODE-02 (stars): win, no stock lost, par: three stars, by goal; damaged save data and replays of places that do not exist are refused  ({"data":"53,53,,true","first":50,"door":"adv,false,true,true,true,true","fight":"a1,adventure,zip,stick,1,3","lost":"Not this time,Retry,0","won":"Won!,Map,5","next":"adv,a2","all":"50,true,true,true,false,true,true,true","page":false,"plus":"true,false,true","hard":"4,2,true","secret":"echo,true,true,true","boss":"5,2","laurel":true,"clean":"[{\"a1\":{\"s\":7,\"t\":3}},{},{}]","stars":"7,1,3,5,7,0","film":",true"})

21 passed, 0 failed (only the sections 12, 40, 457, 460)
EXIT:0
```

Duration: 9547 ms (~9.6s)
Exit code: 0

A first attempt without `cd` failed with `Cannot find module '/workspace/tests/sim.js'` because the shell starts in `/workspace`. Re-ran from the clone folder.

## 4. node tests/sim.js

Command (run from `/tmp/stick-melee`):

```
cd /tmp/stick-melee && node tests/sim.js
```

Last 3 lines printed:

```
PASS  Owner decision 52: where the hazards are off, and so in Competitive, Arena Shift never shakes and never changes its ground (the frozen model of newer events); with them on it does, and in the solo modes as before; a set starts on one of Proving Grounds, Story Heights, Dream Fields, Fountain Steps and Arena Shift, Last Stand can be picked later, and these six are the stages of Competitive  ({"off":"base,false,false","on":"base>fire,true,true","legal":"arena Competitive base,false,false","plain":"arena Standard base>fire,true,true","solo":"true,arena,fire","lists":"battlefield,storyheights,dreamfields,fountain,arena|fd|true"})

1377 passed, 0 failed
EXIT:0
```

Duration: 432487 ms (~7 min 12s; tool wrapper reported 432.49s)
Exit code: 0

## 5. Branch, probe.md, push, PR

- `git checkout -b probe-grok` was not needed locally: branch `probe-grok` already existed on origin.
- `github___create_branch` failed with: `failed to create branch: Reference already exists`
- Updated this file on `probe-grok` via GitHub API as user tnauq.
- Pull request opened and not merged.
- No game code was changed.
