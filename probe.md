# probe-grok results

One-time capability check. No game code was changed.

Environment: Linux sandbox, Grok Build, 2026-12-31.
Authenticated GitHub user: tnauq.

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

Duration: 51 ms (tool wrapper reported 0.1s)

## 2. git clone --depth 1 https://github.com/tnauq/stick-melee

Command:

```
git clone --depth 1 https://github.com/tnauq/stick-melee
```

Last 3 lines printed:

```
Cloning into 'stick-melee'...
Updating files: 100% (1538/1538), done.
```

Duration: 6049 ms (~6.0s)

## 3. node tests/sim.js 12 40 457 460

Command (run from `/workspace/stick-melee`):

```
node tests/sim.js 12 40 457 460
```

Failed. Exact error:

```
file:///workspace/stick-melee/tests/sim.js:138
if (require(require('path').join(__dirname, 'parts.js')).run(__filename)) return;   // several sections at once (ROADMAP P-01); `node tests/sim.js 457` runs one section, `--one` everything in this process
                                                                          ^^^^^^

SyntaxError: Illegal return statement
    at compileSourceTextModule (node:internal/modules/esm/utils:346:16)
    at ModuleLoader.moduleStrategy (node:internal/modules/esm/translators:110:18)
    at #translate (node:internal/modules/esm/loader:559:20)
    at afterLoad (node:internal/modules/esm/loader:612:29)
    at ModuleLoader.loadAndTranslate (node:internal/modules/esm/loader:617:12)
    at #createModuleJob (node:internal/modules/esm/loader:640:36)
    at #getJobFromResolveResult (node:internal/modules/esm/loader:353:34)
    at ModuleLoader.getModuleJobForImport (node:internal/modules/esm/loader:321:41)
    at async onImport.tracePromise.__proto__ (node:internal/modules/esm/loader:680:25)

Node.js v22.24.0
```

Last 3 lines printed:

```
    at async onImport.tracePromise.__proto__ (node:internal/modules/esm/loader:680:25)

Node.js v22.24.0
```

Duration: 92 ms
Exit code: 1

## 4. node tests/sim.js

Command (run from `/workspace/stick-melee`):

```
node tests/sim.js
```

Failed with the same error as step 3.

Exact error:

```
file:///workspace/stick-melee/tests/sim.js:138
if (require(require('path').join(__dirname, 'parts.js')).run(__filename)) return;   // several sections at once (ROADMAP P-01); `node tests/sim.js 457` runs one section, `--one` everything in this process
                                                                          ^^^^^^

SyntaxError: Illegal return statement
    at compileSourceTextModule (node:internal/modules/esm/utils:346:16)
    at ModuleLoader.moduleStrategy (node:internal/modules/esm/translators:110:18)
    at #translate (node:internal/modules/esm/loader:559:20)
    at afterLoad (node:internal/modules/esm/loader:612:29)
    at ModuleLoader.loadAndTranslate (node:internal/modules/esm/loader:617:12)
    at #createModuleJob (node:internal/modules/esm/loader:640:36)
    at #getJobFromResolveResult (node:internal/modules/esm/loader:353:34)
    at ModuleLoader.getModuleJobForImport (node:internal/modules/esm/loader:321:41)
    at async onImport.tracePromise.__proto__ (node:internal/modules/esm/loader:680:25)

Node.js v22.24.0
```

Last 3 lines printed:

```
    at async onImport.tracePromise.__proto__ (node:internal/modules/esm/loader:680:25)

Node.js v22.24.0
```

Duration: 42 ms
Exit code: 1

The full suite did not run. It never got past parse.

## 5. Branch, probe.md, push, PR

Local `git commit` failed first:

```
fatal: unable to auto-detect email address (got 'root@hds-xqxm6te6d5j9.(none)')
```

Then used GitHub API as user tnauq:

- created branch `probe-grok` from `main` (sha dcdd5b08345c16a3f9611894c3dcdb5ad12668d5)
- pushed this file
- opened a pull request (not merged)
