---
name: backend-design
description: >-
  Evaluate and improve the long-term engineering design of a backend service,
  package, or bounded subsystem — architecture, module boundaries, interfaces,
  simplicity, readability, edge-case & concurrency handling, test value, and
  operability. Use when auditing a service or package for maintainability or
  improving a prototype's reliability and architecture for production. For
  multi-model, multi-perspective, or multi-round rubric-scored backend audits,
  start with council instead. For single-pass diff hygiene, use diff-review;
  for vulnerability/threat-model security hardening, use security-audit; for
  structural execution of known refactors, use refactor-scratch; for client
  SDK/CLI surfaces, use sdk-cli-design; for test-suite overhauls, use
  test-strategy; for a pre-code design doc, use rfc-design; for
  Terraform/Kubernetes infra and rollouts, use cloud-infra; for network
  topology, TLS, or connectivity, use networking.
---

# Backend Design

Judge what a diff audit cannot see: whether a body of backend code will hold up
through years of change by engineers who did not write it. Every design pass
evaluates a **whole, cohesive scope** (a service, package, or bounded context
plus its tests) rather than isolated diff hunks.

## Mode

- **Audit / design review (read-only):** follow Steps 1 and 3 and stop after
  delivering ranked findings with `file:line` citations and concrete redesigns.
- **Single-agent fix:** follow Steps 1, 3, and 4.
- **Multi-round / multi-agent improvement:** start with
  [`council`](../council/SKILL.md) using the `Council pack` below, snapping
  each committed round with Step 2.

## Eight Design Lenses

1. **Long-term architecture & boundaries:** clear ownership per module, one
   source of truth per domain invariant, clean separation between transport
   (HTTP/RPC/queue), domain logic, and storage.
2. **Interfaces & contracts:** narrow, hard-to-misuse APIs; explicit
   idempotency, error semantics, and ownership of validation/auth at boundaries.
3. **Simplicity & abstraction discipline:** minimal indirection, no speculative
   frameworks, no compatibility sediment or parallel abstractions.
4. **Readability & local reasoning:** a newcomer can trace control flow,
   invariants, and state transitions without hopping through five wrapper
   layers.
5. **Edge cases & failure modes:** timeouts, retries with backoff/jitter,
   partial failures, cancellation, bounded memory/queries, concurrency/locking,
   and graceful degradation.
6. **Data integrity & persistence:** transaction boundaries, safe migrations,
   index-backed access patterns, schema constraints matching real writers.
7. **Test value:** outer-surface tests that catch real regressions and survive
   refactors (defer detailed test design to
   [`test-strategy`](../test-strategy/SKILL.md)).
8. **Operability:** structured logs with correlation context, actionable
   metrics/health probes, safe startup/shutdown, explicit config validation,
   and diagnosable failure messages.

## Workflow

1. **Pin a reviewable scope.** Pick one bounded service or package *and its
   tests* small enough to read whole (if too large, split into separate
   scopes). Confirm existing build, lint, and tests are green.
2. **Snapshot *(when running council rounds)*.** From the target repo root
   (Node 18.3+), run this skill's [`scripts/snapshot.mjs`](scripts/snapshot.mjs):
   ```sh
   node <skill-dir>/scripts/snapshot.mjs --out <scratch-dir> --path <scope> [--path <tests>] --gate "<test cmd>"
   ```
   (Supports repeatable `--path`/`--gate` or `--config <json>`; see `--help`.)
   Every reviewer reads byte-identical `file:line`-numbered source from a clean
   commit.
3. **Audit against the eight lenses.** Cite exact `file:line`, explain the
   concrete failure mode or maintenance cost (not vague taste), and propose the
   simplest structural fix.
4. **Execute & verify *(fix / hill-climb modes only)*.** Hand structural
   reshapes to [`refactor-scratch`](../refactor-scratch/SKILL.md), test
   hardening to [`test-strategy`](../test-strategy/SKILL.md), and close each
   round with [`review-loop`](../review-loop/SKILL.md). Done when verified
   high-impact findings are resolved and all gates pass.

## Council pack

Use with [`council`](../council/SKILL.md) to audit or hill-climb a backend
package or service.

- **Mode:** `both`
- **Artifact & gates:** frozen `bundle.md` + `manifest.md` produced by
  [`scripts/snapshot.mjs`](scripts/snapshot.mjs) at a clean commit (scope +
  tests). Gate: build, lint, type-check, and tests pass without mutating files.
- **Reference & anchor:** *(for `hill-climb`)* snapshot a frozen reference
  package of similar size/language that the team considers reference quality
  (or note `none (unanchored)`). `10` = principal-engineer reference code;
  `7` = solid but a strong reviewer still pushes back; `5` = works but fights
  change or hides operational risk; `<5` = fragile or actively risky.
- **Rubric:** long-term boundaries, interfaces & contracts, simplicity,
  readability, edge cases & concurrency, data integrity, test value,
  operability, plus Overall.
- **Perspectives:** *(In `hill-climb` mode, every seat inspects the full
  snapshot and scores every dimension + Overall; perspectives guide emphasis.)*
  1. **Principal Architect** — Evaluates domain boundaries, data ownership,
     interface contracts, coupling, and long-term evolvability.
  2. **Reliability & Operability Engineer** — Hunts failure modes: timeouts,
     retries, partial failures, races, unbounded reads, auth/data invariants,
     and on-call diagnosability.
  3. **Simplicity & Test-Value Reviewer** — Hunts unnecessary abstraction,
     wrappers, unreadable indirection, and brittle or low-signal tests.
- **Fix handoffs:** structural changes via
  [`refactor-scratch`](../refactor-scratch/SKILL.md), tests via
  [`test-strategy`](../test-strategy/SKILL.md), pre-commit hygiene via
  [`diff-review`](../diff-review/SKILL.md).
