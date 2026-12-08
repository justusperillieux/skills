---
name: diff-review
description: >-
  Single-pass hygiene and design audit of a git diff, PR diff, or specified
  files — naming, stale references, guard/fallback logic, comments, test
  hygiene, API boundaries, data access bounds, type derivation, and batch
  failure isolation. Use for a targeted code hygiene/quality audit when
  structural refactoring and doc updates are not needed. For a full closeout
  pass on your own finished feature before committing or opening a PR, use
  review-loop; for multi-model or multi-perspective panels, start with council.
  Do not use for bug hunting or behavioral debugging (use debug-root-cause),
  dedicated security/threat-model reviews including security-focused PR reviews
  (use security-audit), whole-service architecture reviews (use
  backend-design), test-suite strategy/overhauls (use test-strategy),
  Terraform/Kubernetes/Helm infrastructure audits (use cloud-infra), or
  network/firewall/DNS/TLS config reviews (use networking).
---

# Diff Review

Read-only hygiene and design audit of a diff or file set (apply fixes only when
explicitly asked, or when invoked inside [`review-loop`](../review-loop/SKILL.md)).
When any installed language or stack review skill matches the touched files,
apply its rules alongside these.

## Resolving the target diff

Select the target in this order:
1. User-specified commit range, PR diff, or file list.
2. If the working tree is dirty: `git diff HEAD` plus untracked files from
   `git status --short`.
3. If the working tree is clean on a feature branch: `git diff <base>...HEAD`.
4. If still empty, stop and ask the user what to review — never return `clean`
   on an empty diff.

## Hygiene & Clarity

1. **Names must reflect current reality.** Names describe what a thing *is*,
   not what it used to be; flag stale names left after mechanism changes.
2. **No stale references.** Grep for leftovers from abandoned approaches — dead
   feature flags, unused detection paths, comments naming removed code.
3. **Simplify detection and guard logic.** Flag chained fallback detections
   when one direct check covers the real precondition.
4. **Comments document WHY, not WHAT HAPPENED.**
   - **Keep:** non-obvious platform quirks, subtle invariants, "if you remove
     this, X breaks because Y."
   - **Flag for removal:** diff narratives ("previously called X", "changed
     from A to B because...") and comments that restate the code.
5. **Separate install-time from runtime.** Setup scripts install prerequisites;
   runtime commands handle execution/caches. Flag duplicated responsibilities.
6. **No intermediary artifacts.** Flag stepping-stone workarounds left over
   from earlier attempts that serve no current purpose.
7. **Tighten guarantees and never suppress a signal.** Flag obsolete null
   checks/fallbacks on values now guaranteed present, and flag checker
   suppressions (`_` unused-param prefixes, `// @ts-ignore`, `eslint-disable`,
   `# noqa`, `as any`) instead of root-cause fixes.
8. **Flag tangled files for a clean re-apply.** If a file shows sediment from
   repeated conflicting edits, recommend resetting it cleanly and re-applying
   only the minimal change.
9. **Don't hoist a single-use value unless it earns the name.** Flag standalone
   one-off constants that are neither tunable config, part of a sibling cluster,
   nor exported/structurally meaningful.

## Modules, Types & Boundaries

10. **Flag thin wrappers and re-export-only modules.** Forwarding shims and
    empty `export *` barrels without public-boundary semantics belong in
    [`refactor-scratch`](../refactor-scratch/SKILL.md).
11. **Flag arbitrary splits.** Module extraction should establish a clear
    ownership boundary and reduce import pressure (hand structural rework to
    [`refactor-scratch`](../refactor-scratch/SKILL.md)).
12. **Reuse existing types — derive, don't redeclare.** Flag hand-copied types
    that can be consumed directly or derived (`Pick`/`Omit`, schema inference,
    type aliases) from an upstream schema or SDK.
13. **Things that must agree need one owner.** Flag parallel enums, pickers, or
    switches that duplicate a canonical set, and flag undocumented divergences
    between near-twins.
14. **Identity comes from auth, never from the caller.** Flag public routes
    accepting caller-supplied `actorId`/`orgId`/`tenantId` or missing child
    ownership checks (hand deep auth/threat reviews to
    [`security-audit`](../security-audit/SKILL.md)).
15. **Public API boundaries are thin auth + validation + dispatch.** Flag
    business logic or third-party SDK calls inlined into route handlers instead
    of pushed behind the boundary dispatch.
16. **Public endpoints ship at minimum scope.** Flag speculative `/batch`
    variants, pagination, or hoisted single-use schemas before a second caller
    needs them.
17. **Internal APIs carry no version or compat machinery.** Flag internal
    `protocolVersion` fields or lockstep compat branches when you own both
    sides; verify requests parse strictly and responses/events parse tolerantly.
    External APIs version at the route (`/v1/`), not per-field.

## Data Access, Loops & Reliability

18. **Filter at the index/query, never `LIMIT N` + post-filter.** Flag queries
    that fetch the top N unfiltered rows and filter in application code (a full
    other bucket starves matching rows behind it).
19. **Bound every read of unbounded data.** Flag uncapped queries over growing
    per-tenant collections (events, sessions, audit logs) on hot or reactive
    paths; full scans belong only in explicit, cancellable maintenance jobs.
20. **Don't remap rows just to rename or default fields.** Flag manual
    copy-through `.map()`s that silently drop new columns; prefer passing rows
    through or stripping storage-only fields once.
21. **Batch loops isolate per-item failures.** Flag loops over independent
    items (crons, sweeps, queue drains, fanouts) where one throwing item aborts
    the pass or rolls back progress for healthy items behind it. Early-exit
    only on provably batch-wide outages.

## Tests, Toolchain & Repo Health

22. **Tests verify actual values, not just collection sizes.** Flag new tests
    that assert only `.length` or mock call counts instead of normalized
    observable outcomes (see [`test-strategy`](../test-strategy/SKILL.md) for
    full testing rules).
23. **Decouple tests from implementation.** Flag new tests poking at internal
    helpers or bypassing real production wiring when an outer public entry
    point is fast and deterministic (see
    [`test-strategy`](../test-strategy/SKILL.md)).
24. **Confirm failing checks are code defects, not toolchain drift.** Flag
    code workarounds written to appease a mismatched local linter/compiler
    instead of reproducing under the pinned CI/deploy toolchain.
25. **Renaming user-visible surfaces means sweeping test anchors.** When the
    diff renames visible copy, CLI output/flags, routes, accessible names, or
    UI test IDs (e.g., `data-*`), grep the repo (including e2e/journey suites)
    and flag surviving old anchors or brittle copy selectors where structural
    anchors exist.
26. **Leave the repo better than you found it.** Flag incidental
    formatter/linter churn mixed into a behavior diff (recommend splitting into
    its own commit rather than reverting), dead code/exports, false comments,
    and latent bugs made reachable by the change.

## Output Format

Cite **`file:line`** for every finding, group by category, and state the
concrete fix. End with an explicit **`clean`** or **`not-clean`** verdict.

## Council pack

Use with [`council`](../council/SKILL.md) for high-stakes PRs or large diffs.

- **Mode:** `critique`
- **Artifact & gates:** pinned git diff (`base...HEAD`) plus touched files for
  context. Gate: build, lint, type-check, and tests pass.
- **Rubric:** naming & stale-reference hygiene, boundary & auth discipline,
  data/loop reliability, test decoupling & signal, and minimal-sediment scope.
- **Perspectives:**
  1. **Hygiene & Clarity Auditor** — Checks rules 1–13: names, stale refs,
     dead guards, comments, signal suppression, type derivation, single owners.
  2. **Boundary & Reliability Auditor** — Checks rules 14–21: auth derivation,
     thin public handlers, internal compat sediment, bounded queries, batch
     failure isolation.
  3. **Tests & Repo-Health Auditor** — Checks rules 22–26: value assertions,
     outer-surface testing, toolchain parity, renamed test anchors, dead code.
- **Fix handoffs:** structural reshaping goes to
  [`refactor-scratch`](../refactor-scratch/SKILL.md); doc drift goes to
  [`write-docs`](../write-docs/SKILL.md).

## Provenance

Adapted from [`dzhng/skills`](https://github.com/dzhng/skills/tree/main/skills/engineering/code-review)
at `8e74252` (MIT, see [`LICENSE`](LICENSE)) via [`rusenask/skills`](https://github.com/rusenask/skills/tree/b3954ae/diff-review)
at `b3954ae`. Grouped the 26 rules by theme, kept read-only audit phrasing
consistent, added an explicit default diff ladder, generalized stack-specific
wording, and added a `Council pack`.
