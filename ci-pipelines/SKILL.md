---
name: ci-pipelines
description: >-
  Design, harden, speed up, or audit CI/CD and release pipelines (GitHub
  Actions, GitLab CI, Buildkite, CircleCI, Jenkins) — workflow permissions,
  script/expression injection in run steps, pull_request_target & untrusted-PR
  isolation, action/image/toolchain pinning, caching, concurrency, OIDC
  publishing, and release promotion. Use when writing or fixing CI workflows,
  speeding up slow or flaky runner/cache pipelines, hardening workflow
  permissions/pinning/injection, or automating releases (load lang-shell
  alongside for shell steps). Use council for multi-agent panels and
  security-audit for cross-system security reviews. Not for broader threat
  modeling (threat-modeling), flaky test logic (test-strategy for systemic /
  debug-root-cause for one test), or Terraform/K8s rollouts (infra-design).
---

# CI/CD Pipelines

A CI pipeline is production infrastructure for every engineer: slow, flaky, or
inconsistent CI trains people to ignore signals or bypass checks. Keep
workflows **fast, deterministic, minimally privileged, and identical to local
tooling**.

## Mode & safety gate

- **Design / edit:** author or optimize workflow configs and verify syntax and
  linters locally before pushing.
- **Audit-only:** inspect workflow files, composite/reusable actions, and
  release scripts without editing; return ranked `file:line` findings with
  concrete fixes.
- **Hard safety gate:** never trigger production deploys, publish releases or
  packages, or rotate CI secrets without explicit user approval. Dry-run or
  mock state-changing release steps locally rather than executing them live.

## Core CI/CD Rules

1. **Pin every external action, reusable workflow, container image, and tool.**
   - Pin remote third-party actions and reusable workflows to **full 40-char
     commit SHAs** with a version comment (e.g., GitHub Actions
     `uses: actions/checkout@<40-char-sha> # v4`), never mutable tags or
     branches (`@main`, `@v4`).
   - Pin job/service container images by immutable digest (`image@sha256:...`),
     never mutable tags (`:latest`).
   - Pin toolchains from one repo source of truth (`mise.toml`,
     `.tool-versions`, `.python-version`, `go.mod`, lockfiles) and use frozen
     installs (`--frozen-lockfile`, `uv sync --locked`, `cargo --locked`) so
     `local == CI`.
2. **Enforce least privilege, untrusted-PR isolation, and injection safety.**
   - Set minimal default token scope (e.g., GHA top-level `permissions:
     contents: read`), elevating only on the single job that needs write or
     OIDC scope.
   - **Never run untrusted PR code in a privileged job** (e.g., checking out
     untrusted PR `head` inside GHA `pull_request_target` with secrets or write
     tokens). Use [`threat-modeling`](../threat-modeling/SKILL.md) for trust
     boundaries that span CI and deployed services.
   - **Never interpolate untrusted metadata directly into shell** (e.g., GHA
     `${{ github.event.pull_request.title }}`, head ref, commit/issue text in
     `run:`) — bind via `env:` and double-quote `"$VAR"` (load
     [`lang-shell`](../lang-shell/SKILL.md) for complex shell steps).
   - Prefer short-lived **OIDC** federation (GHA `id-token: write`, GitLab
     `id_tokens`) restricted in the cloud/registry trust policy to the exact
     repository, branch/tag, and deployment environment — never wildcard repo
     subjects or static long-lived secrets.
3. **Bound runtime and serialize concurrency intentionally.**
   - Set explicit per-job timeouts (e.g., GHA `timeout-minutes` — default 360
     min burns quota on hung tests).
   - Cancel superseded PR runs using workflow- + PR-scoped groups (GHA
     `concurrency: { group: "${{ github.workflow }}-${{ github.event.pull_request.number || github.ref }}", cancel-in-progress: true }`;
     GitLab `interruptible: true`; Buildkite `concurrency_group`).
   - On `main`/deploy/release jobs, serialize by the target resource with
     `cancel-in-progress: false` (GitLab `resource_group`). **Know the queue
     trap:** GitHub Actions keeps at most 1 running + 1 pending run per group,
     so `cancel-in-progress: false` still supersedes older *pending* releases —
     state explicitly whether superseding pending deploys is acceptable or use
     a dedicated release queue.
4. **Keep feedback fast and deterministic.**
   - Run fast cheap gates (lint, format, typecheck) first or in parallel with
     stable required check names.
   - Key caches strictly on OS + runtime + lockfile hash with narrowly scoped
     restore keys; keep shallow clone (`fetch-depth: 1` / `GIT_DEPTH: 1`)
     except on jobs requiring git history (merge-base checks, tagging).
5. **Build once, verify provenance, promote by digest.** Build immutable
   artifacts once, verify tests/checksums, and promote the exact artifact
   (verifying origin/digest before deploy) into environment-gated release jobs
   — never rebuild untested artifacts during deploy.

## Workflow

1. **Map triggers, branches, required checks & trust boundaries.** List every
   workflow file (`.github/workflows/*.{yml,yaml}`, local composite actions,
   `.gitlab-ci.yml`, `.buildkite/`), trigger, secret/OIDC boundary, and
   branch-protection check.
2. **Audit or author against Rules 1–5.** Move > 20-line inline YAML logic into
   versioned repo scripts so they can be tested locally.
3. **Validate locally.** Parse YAML and run platform linters when installed
   (GitHub Actions: `actionlint` + `zizmor`; GitLab: CI lint API/CLI; plus
   `shellcheck` on embedded shell). Verify non-mutating build/test commands
   work with pinned local tools (dry-run/mock state-changing release steps) and
   note any unrun checks.
   - **Done when:** *(design/edit)* Rules 1–5 hold, installed workflow linters
     pass (unrun linters noted), and no unpinned actions/images or unsafe
     shell interpolations remain; *(audit-only)* ranked `file:line` findings
     and concrete fixes are delivered.

## Council pack

Use with [`council`](../council/SKILL.md) to audit or hill-climb a repo's
CI/CD and release pipelines.

- **Mode:** `both`
- **Artifact & gates:** workflow files (`.github/workflows/*.{yml,yaml}`,
  `.gitlab-ci.yml`, etc.), local/composite actions, build/release scripts, and
  toolchain version files. Gate: YAML parses cleanly and platform linter
  (`actionlint` for GitHub Actions) passes when installed.
- **Reference & anchor:** *(for `hill-climb`)* compare against the team's
  cleanest reference CI setup (or `none (unanchored)`). `10` = fast,
  deterministic, SHA/digest-pinned, scoped OIDC releases, zero injection or
  permission flaws, local == CI; `7` = reliable with slow caching or minor
  missing timeouts; `5` = flaky, unpinned, or slow monolithic jobs; `<5` =
  script-injection risk, untrusted privileged checkout, or broken releases.
- **Rubric:** speed & caching efficiency, determinism (`local == CI`),
  permissions/OIDC/injection safety, concurrency/timeout hygiene, and
  artifact/release promotion rigor.
- **Perspectives:**
  1. **Reliability & Speed Engineer** — Hunts redundant installs, bad cache
     keys, missing timeouts, concurrency queue traps, flaky runner/network
     deps, and local-vs-CI drift.
  2. **CI Security & Supply-Chain Auditor** — Hunts expression shell injection,
     untrusted-PR privileged triggers (`pull_request_target`), unpinned
     actions/reusable workflows/images, broad token permissions, and OIDC trust
     policy gaps.
  3. **Maintainability & Release Reviewer** — Checks script extraction out of
     YAML, build-once/verify-digest promotion discipline, and stable
     branch-protection check names.
- **Fix handoffs:** edit workflows with `ci-pipelines` (loading
  [`lang-shell`](../lang-shell/SKILL.md) for shell steps), hand security
  reviews that span systems to [`security-audit`](../security-audit/SKILL.md), and
  cluster rollouts to [`infra-design`](../infra-design/SKILL.md).
