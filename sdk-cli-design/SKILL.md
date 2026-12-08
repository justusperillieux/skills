---
name: sdk-cli-design
description: >-
  Design, build, or audit developer-facing CLIs and client SDKs for ergonomics,
  composability, automation/agent friendliness, and backward compatibility —
  command/flag grammar, stdout vs stderr, JSON output, exit codes, config/env
  precedence, actionable errors, idempotency, retries/timeouts, pagination, and
  versioning. Use when creating, evolving, or reviewing a CLI tool, developer
  SDK, or client library API surface. For multi-model or multi-perspective DX
  audits, start with council instead. Do not use for internal backend
  architecture (use backend-design), pre-code cross-team RFCs with competing
  options and rollout plans (use rfc-design), or visual web UI / UX work (use
  ui-design or ux-audit).
---

# SDK & CLI Design

A CLI or SDK is a **public contract** consumed by humans, shell scripts, CI
pipelines, and coding agents. Good design makes the happy path obvious, the
failure path self-healing, and automation rock-solid without screen-scraping.

## Mode

- **Design / build:** apply the applicable CLI and/or SDK rules below and run
  Verification before locking down public commands, flags, or types.
- **Audit-only:** inspect the public surface (help text, flags, exports, error
  handling, transcripts, docs) without editing; return ranked `file:line`
  findings with severity and concrete fixes.

## CLI Design Rules

1. **Predictable grammar.** Use consistent `<noun> <verb>` or `<verb> <noun>`
   across the entire CLI — never mix conventions. Keep subcommands shallow and
   flag names consistent across sibling commands.
2. **Strict stream separation.** `stdout` carries **only primary data** (so
   pipes and `jq` never break); `stderr` carries progress, warnings, prompts,
   and errors.
3. **Machine-readable & non-TTY safe.**
   - Support `--json` (or `--output json`) with a stable, documented schema on
     every command that returns structured data.
   - Detect non-TTY (`!isatty`) and `NO_COLOR`: disable spinners, ANSI colors,
     and interactive prompts automatically; fail fast with a clear flag hint
     instead of hanging waiting for stdin.
4. **Meaningful, stable exit codes.** `0` = success, `1` = runtime/operational
   error, `2` = invalid usage/arguments (plus documented domain codes only when
   callers branch on them).
5. **Clear config precedence.** Enforce and document one standard order:
   `CLI flags > environment variables > local config file > user config >
   defaults`. Never silently ignore unknown flags or conflicting options.
6. **Actionable errors & progressive help.** Every error states *what failed*,
   *why*, and the *exact next command or flag* to fix it. `--help` leads with
   2–4 copy-pasteable examples before exhaustive flag tables.
7. **Safe & idempotent mutations.** Support `--dry-run` for destructive or
   state-changing operations, require `--yes`/`--force` (never interactive-only
   confirmation) in non-TTY automation, and make create/apply/delete operations
   idempotent where natural.

## SDK Design Rules

1. **Minimal, idiomatic surface.** Expose domain verbs and narrow types
   matching the host language's idioms (contexts in Go, `async`/context
   managers in Python, typed options/AbortSignal in TypeScript). Do not mirror
   raw REST quirks verbatim when a cleaner primitive fits.
2. **Explicit timeouts, cancellation, and safe retries.** Never ship infinite
   default timeouts. Accept caller cancellation/deadlines everywhere, and retry
   only idempotent operations (or requests carrying idempotency keys) with
   bounded exponential backoff + jitter and `Retry-After` handling.
3. **Structured, typed errors.** Distinguish transient/retryable errors (429,
   5xx, network timeout) from permanent client/auth errors (400, 401, 403, 404)
   and expose status code, machine-readable error code, request ID, and message.
4. **Ergonomic pagination & streaming.** Provide iterators/async generators for
   paginated lists while keeping raw page cursors accessible; clean up streams
   and connections deterministically.
5. **Zero hidden global state.** Configure clients via explicit constructor
   options (with optional env fallback), never mandatory module-level
   singletons that break multi-tenant callers or parallel tests.
6. **Additive evolution & clear compatibility.** Prefer additive fields and
   options objects over positional parameter proliferation; parse server
   responses tolerantly (ignore unknown fields); document deprecation windows
   before removing public exports.

## Verification

Use [`test-strategy`](../test-strategy/SKILL.md) for outer-surface and
fake-server test design, verifying the contract specifics for your target:
- **CLI:** `--help` matches implementation, `stdout` vs `stderr` purity,
  `--json` schema stability, non-TTY stdin behavior, unknown-flag exit `2`, and
  `--dry-run`/idempotency.
- **SDK:** explicit timeouts, cancellation, `Retry-After`/backoff retries,
  pagination/stream cleanup, tolerant response parsing, and structured errors.
- **Done when:** *(build)* applicable CLI/SDK surface tests and build/type
  checks pass and docs match the live surface; *(audit-only)* ranked
  `file:line` findings are delivered.

## Council pack

Use with [`council`](../council/SKILL.md) to review or hill-climb a CLI or SDK
before release.

- **Mode:** `both`
- **Artifact & gates:** public command/API definitions, exported types, error
  types, quick-start examples, and *(for CLIs)* captured execution transcripts
  (`--help`, `--json`, non-TTY stdin, and invalid-flag `stderr`/exit code).
  Gate: surface tests and build/type checks pass.
- **Reference & anchor:** *(for `hill-climb`)* compare against a best-in-class
  CLI/SDK in the same language (e.g., `gh`, `stripe`, `uv`, or an internal
  reference client; or `none (unanchored)`). `10` = effortless first use,
  rock-solid scripting/agent ergonomics, crisp contracts; `7` = usable but
  inconsistent flags, noisy stdout, or weak errors; `5` = fights automation or
  leaks raw transport details; `<5` = hangs in CI, breaks pipes, or misleads
  callers.
- **Rubric:** naming & grammar consistency, human DX & error quality,
  automation/agent ergonomics (`--json`, streams, exit codes, non-TTY),
  reliability (timeouts/retries/idempotency), and API stability/minimalism.
- **Perspectives:** *(In `hill-climb` mode, every seat inspects the full
  artifact and scores every rubric dimension + Overall; perspectives guide
  emphasis.)*
  1. **First-Time Developer (DX)** — Reviews the quick-start, `--help`, and
     public types cold; flags confusing names, unactionable errors, and
     surprising defaults.
  2. **Automation & Agent Consumer** — Audits captured CLI transcripts and SDK
     contracts for non-TTY safety, `--json` stability, stdout/stderr purity,
     exit codes, `--dry-run`, idempotency, and config/env precedence.
  3. **Contract & Compatibility Auditor** — Scrutinizes public surface bloat,
     timeouts/cancellation, structured errors, tolerant parsing, and future
     breaking-change traps.
- **Fix handoffs:** reshape APIs via
  [`refactor-scratch`](../refactor-scratch/SKILL.md), add surface tests via
  [`test-strategy`](../test-strategy/SKILL.md), and sync docs via
  [`write-docs`](../write-docs/SKILL.md).
