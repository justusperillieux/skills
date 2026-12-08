---
name: fork-patch-queue
description: >-
  Maintain a long-lived fork of an upstream repository with GNU quilt patch
  queues so upstream stays cleanly pullable while local customizations live as
  atomic, documented patches in patches/series. Use when setting up a
  long-lived soft fork with local patches, adding or editing downstream
  patches, pulling/syncing/rebasing that fork onto a newer upstream release or
  commit, dropping upstreamed patches, or converting an ad-hoc fork into a
  quilt patch series. For multi-model or multi-perspective patch-queue audits,
  start with council instead. Do not use for one-off contributor forks opened
  to submit upstream PRs, plain git forks without a patch queue, or ordinary
  feature branches in repos you own (use refactor-scratch or review-loop).
---

# Fork Patch Queue (GNU `quilt`)

Keep a long-lived fork cheap to update: upstream stays clean and pullable while
every local customization lives as a single-purpose patch in `patches/series`
managed with GNU `quilt`. Pulling upstream becomes a mechanical
`pop → pull → push/refresh` loop where only conflicting local patches need
attention.

## Setup, portability & headless-agent rules

- **Tooling:** verify GNU `quilt` (`quilt --version`). If missing, install via
  the platform package manager (e.g., `brew install quilt` on macOS — which
  bundles GNU `patch`/`diffutils` — or `apt-get install quilt` on
  Debian/Ubuntu) or stop and ask the user.
- **Repo-local `.quiltrc` is NOT auto-loaded:** GNU `quilt` only auto-reads
  `~/.quiltrc` or `/etc/quilt.quiltrc`. Always invoke
  `quilt --quiltrc .quiltrc <cmd>` (or export these vars in CI/shell):
  ```sh
  QUILT_PATCHES=patches
  QUILT_DIFF_ARGS="--no-timestamps --no-index -p ab"
  QUILT_REFRESH_ARGS="--no-timestamps --no-index -p ab"
  QUILT_PUSH_ARGS="--fuzz=0"
  ```
- **Never commit `.pc/`:** add `.pc/` to `.gitignore` (`quilt`'s local state).
- **Non-interactive commands only:** never run `quilt edit` or `quilt header -e`
  (they spawn `$EDITOR` and hang headless agents). Always use `quilt add <file>`
  followed by direct file edits, `printf '...' | quilt header -r` for headers,
  and `quilt push -fq` when forcing a conflicting patch.
- **Exit code `2` is a no-op:** GNU `quilt` exits `2` when no patches are
  applied (`pop -a`) or all patches are already applied / series is empty
  (`push -a`). Guard chained commands:
  `(quilt --quiltrc .quiltrc applied >/dev/null 2>&1 && quilt --quiltrc .quiltrc pop -a) || true`.
- **Storage convention:** follow what the repo already uses; for new forks,
  default to **unapplied-in-git** (git tracks clean upstream files + `patches/`;
  `quilt push -a` runs at build/dev time and `quilt pop -a` runs before every
  commit). If the repo tracks an applied fork branch, keep upstream on its own
  clean branch and restore the repo's committed state before committing.

## Workflow A: Initialize or convert a fork

1. **Pin upstream:** add `upstream` remote (`git remote add upstream <url> &&
   git fetch upstream`).
2. **Add quilt scaffolding:** create `patches/series`, commit `.quiltrc`, add
   `.pc/` to `.gitignore`, and document apply/sync commands in the fork README.
3. **If converting an existing ad-hoc fork:**
   - Record `OLD_TIP=$(git rev-parse HEAD)` and
     `BASE=$(git merge-base HEAD upstream/<branch>)`.
   - Group `git diff --stat "$BASE".."$OLD_TIP"` into independent logical
     patches (`0001-<topic>.patch`, etc.).
   - Reset a clean tree to `"$BASE"`, recreate each logical change via
     Workflow B, then push all patches (`quilt --quiltrc .quiltrc push -a`),
     mark new files with `git add -N .`, and verify `git diff "$OLD_TIP"` shows
     zero differences outside `patches/`, `.quiltrc`, and `.gitignore`.

## Workflow B: Add or update a local patch

1. **Apply the current queue:** run `quilt --quiltrc .quiltrc push -a`
   (treating exit `2` as already applied / empty queue).
2. **Create or select the patch:**
   - New: `quilt --quiltrc .quiltrc new 000N-<short-topic>.patch`
   - Update existing: `quilt --quiltrc .quiltrc pop <patch-name>` so it is top.
3. **Register files *before* editing:** `quilt --quiltrc .quiltrc add <file>`,
   then edit directly. Keep hunks minimal — never reformat untouched upstream
   lines.
4. **Refresh & document:** run `quilt --quiltrc .quiltrc refresh`, inspect
   `quilt --quiltrc .quiltrc diff` for stray hunks, and write a DEP-3 header:
   ```sh
   printf 'Description: <what and WHY>\nOrigin: local\nUpstream-Status: pending | submitted <PR URL> | local-only (<reason>)\n' \
     | quilt --quiltrc .quiltrc header -r
   ```
5. **Verify & restore:** confirm a clean zero-fuzz round-trip (`pop -a`, then
   `push -a --fuzz=0`), run build/tests on the pushed tree, then restore the
   repo's committed state (`pop -a` for unapplied-in-git repos).

## Workflow C: Sync with upstream

1. **Ensure clean git state and unapply patches:** verify `git status` is
   clean, then pop applied patches if any (`quilt applied` check → `pop -a`).
2. **Pull upstream:** `git fetch upstream` and advance to the target upstream
   commit/tag per repo policy.
3. **Re-apply one patch at a time:** run `quilt --quiltrc .quiltrc push`:
   - **Clean:** continue to the next patch.
   - **Fuzzy/offset:** run `quilt --quiltrc .quiltrc push -f` (if `--fuzz=0`
     refused offset/fuzz) or inspect and `quilt --quiltrc .quiltrc refresh` so
     every hunk is zero-fuzz.
   - **Fixed upstream / obsolete:** confirm upstream covers the intent, ensure
     the patch is unapplied, and delete both series entry and file with
     `quilt --quiltrc .quiltrc delete -r <patch>`.
   - **Conflict:** run `quilt --quiltrc .quiltrc push -fq`, inspect every
     `.rej` file, port minimal local intent onto the new upstream code, delete
     `.rej` files, and `quilt --quiltrc .quiltrc refresh`.
4. **Verify & commit:** with all patches pushed, run build and tests, verify a
   clean `pop -a` → `push -a --fuzz=0` round-trip, then restore committed state
   (`pop -a` for unapplied-in-git repos) **before** committing the updated
   upstream base + `patches/`.

## Rules

- **One concern per patch; zero upstream reformatting.** Atomic, minimal hunks
  let you drop upstreamed fixes individually and keep syncs conflict-free.
- **State every patch's exit condition.** Name the upstream PR/version that
  lets a temporary workaround or backport be deleted, and prefer upstreaming or
  external hooks over carrying downstream patches.

## Council pack

Use with [`council`](../council/SKILL.md) to audit a fork's patch queue before
an upstream upgrade or release.

- **Mode:** `critique`
- **Artifact & gates:** `patches/series`, all `.patch` files, `.quiltrc`,
  `.gitignore`, and upstream base ref. Gate: zero-fuzz round-trip (`pop -a` →
  `push -a --fuzz=0`) and build/tests pass on the pushed tree (then restore
  committed state).
- **Rubric:** patch atomicity, diff minimalism, header & exit-condition
  clarity, upstream-sync conflict resilience, and git/`.pc/` hygiene.
- **Perspectives:**
  1. **Patch Atomicity & Hygiene Auditor** — Flags multi-concern patches,
     missing headers, stray formatting hunks, fuzz, orphan `.patch` files, or
     committed `.pc/` state.
  2. **Upstream-Sync Risk Reviewer** — Identifies patches touching high-churn
     upstream hot spots, fragile context lines, or patches superseded upstream.
  3. **Minimal-Diff & Upstreaming Reviewer** — Challenges whether each patch is
     strictly necessary, can be shrunk, can move to config/hooks, or should be
     upstreamed.
- **Fix handoffs:** split/refresh patches with `fork-patch-queue`; update fork
  docs via [`write-docs`](../write-docs/SKILL.md).
