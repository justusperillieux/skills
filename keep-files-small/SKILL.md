---
name: keep-files-small
description: >-
  Keep every code source file small enough for an agent to read whole: find
  oversized source files over a token budget, split them cleanly by concept,
  and install a pre-commit and CI ratchet that stops large files from growing.
  Use when a commit is blocked by a file-size limit, when asked to find or
  split oversized/long/god code files, when a source file you need to edit is
  too large to read in one pass, or when asked to add a file-size budget or
  pre-commit ratchet to a repo. For general architectural reshaping unrelated
  to file size, use refactor-scratch; for oversized SKILL.md files or project
  docs, use write-skill or write-docs.
---

# Keep Files Small

A source file is over budget when it exceeds what an agent can read whole in
one pass (default **8,000 tokens**, estimated as `bytes / 4`).
[`scripts/check-file-size.mjs`](scripts/check-file-size.mjs) owns source
detection, the budget, the ratchet, split rules, and opt-out syntax — run it
with `--help` before anything else.

## Splitting oversized files

1. Run the repo's `node scripts/check-file-size.mjs --all` from the repository
   root (passing `--max-tokens N` if configured). If the repo has not installed
   the script yet, run it via the scratch-dir bootstrap in Step 1 below.
2. Pick the files to split: the file blocking the work in front of you, or the
   largest files your upcoming change touches.
3. Split each file along **concept seams**, never arbitrary line counts — use
   [`refactor-scratch`](../refactor-scratch/SKILL.md) (invoke by name if
   installed standalone) to find clean ownership boundaries.
4. Prove the split changed no behavior with the repository's own test and build
   checks, and commit the split on its own before the feature change that
   needed room.

**Opt-out (last resort):** Only when every split would cost more than it saves
(see `--help` for `@file-size-ignore` syntax). Tell the user every file you opt
out and why; `--all` keeps opted-out counts visible.

Done when every targeted file is under budget in its own commit, repository
checks pass, and `--all` no longer lists those files.

## Installing the pre-commit + CI ratchet

Never install the hook without the user's explicit approval — installing it
freezes every file already over budget. Audit first while leaving the repo
untouched:

1. Copy [`scripts/check-file-size.mjs`](scripts/check-file-size.mjs) to a
   scratch directory outside the repo, install `linguist-languages` there
   (`npm install --prefix <scratch> linguist-languages`), and run
   `node <scratch>/check-file-size.mjs --all` from the repo root (Node 18.3+).
2. Present one concise summary and ask for confirmation:
   - How many files would be frozen and which are largest (excluding generated
     or vendored files you will mark in `.gitattributes`).
   - The budget (8,000 tokens unless they prefer another).
   - Which pre-commit runner and CI workflow step you will wire in (and note
     that the check requires Node if the repo has no Node tooling).

Once approved, install:
- **Script:** commit `check-file-size.mjs` (preserving its MIT SPDX/copyright
  header) into the repo's scripts folder (e.g. `scripts/check-file-size.mjs`).
- **Dependency:** add `linguist-languages` at an exact version as a dev
  dependency in root `package.json` (create a minimal `"private": true`
  `package.json` if absent and ensure `node_modules/` is gitignored).
- **Pre-commit hook:** wire `node scripts/check-file-size.mjs` (plus
  `--max-tokens N` if non-default) into the repo's existing runner
  (`lint-staged`, `lefthook`, `.pre-commit-config.yaml`, or `husky`). If none
  exists, use `husky` + `lint-staged` so `npm install` activates hooks.
- **CI gate:** hooks can be bypassed with `--no-verify`, so add a PR CI step:
  `node scripts/check-file-size.mjs --base origin/<default-branch>` (with
  sufficient git history, e.g., `fetch-depth: 0` in GitHub Actions). Never gate
  CI on `--all` — it fails on already-frozen backlog files.
- **Exclusions:** mark generated/vendored paths `linguist-generated` or
  `linguist-vendored` in `.gitattributes` instead of maintaining custom skip
  lists.
- **Docs:** document the budget, `@file-size-ignore`, and hook install step in
  the repo's contributor docs or README.

Commit the setup through the new hook without `--no-verify`. If you edit the
script itself, run this skill's [`scripts/selftest`](scripts/selftest) first.

Done when the setup commit passes the hook AND you verify the hook blocks both
(a) a staged new source file over budget and (b) one line added to a frozen
file (when at least one frozen file exists), then unstage and discard both
probes.

## Provenance

Adapted from [`dzhng/skills`](https://github.com/dzhng/skills/tree/main/skills/engineering/ratchet-files)
at `29fb983` (MIT, see [`LICENSE`](LICENSE)) via [`rusenask/skills`](https://github.com/rusenask/skills/tree/b3954ae/ratchet-files)
at `b3954ae`. Renamed to `keep-files-small`, generalized the pragma to
`@file-size-ignore`, fixed zero-arg staged checking and Windows path
normalization, added SPDX header and exit-2 dependency errors, and linked
`refactor-scratch`.
