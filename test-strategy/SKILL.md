---
name: test-strategy
description: >-
  Design, write, or audit automated tests so they verify real user/system
  behavior, survive refactoring, and catch meaningful failure modes without
  mock spaghetti or systemic flakiness. Use when planning test coverage for a
  new feature, fixing a brittle or slow test suite, adding boundary/contract
  tests, or auditing test quality. For multi-model or multi-perspective test
  suite audits, start with council instead. Do not use for general code hygiene
  reviews (use diff-review) or root-cause debugging of a single failing bug or
  individual flaky test (use debug-root-cause).
---

# Test Strategy

A test suite earns its keep when it **fails if and only if observable behavior
breaks**. Tests coupled to internal call sequences or mocks freeze the
implementation and turn every refactor into busywork, while still passing when
the real production path is broken.

## Mode

- **Write / expand:** follow Steps 1–5 to design and add high-signal tests.
- **Audit-only:** evaluate an existing suite against Steps 1–5 and the rules
  below, reporting `file:line`, smell, and concrete rewrite/deletion without
  editing.

## Workflow

1. **Map the public contract and failure modes.**
   - List observable entry points (CLI command, HTTP route, exported API, UI
     flow) and the outcomes that matter (exit code, stdout/stderr, response
     body/status, persisted state, emitted events).
   - List high-risk failure modes: boundary values, invalid input,
     auth/permission denial, idempotency/retries, partial batch failures,
     concurrency/races, and external timeouts/errors.
2. **Choose the outermost fast, deterministic layer.**
   - Prefer **CLI / HTTP / public module boundary** tests over private helpers.
     Drop to focused unit tests only for dense pure logic (parsers, schedulers,
     state machines, pricing/math) where combinatorial inputs need millisecond
     feedback.
   - Wire test harnesses the way production wires the system (real router,
     real schema validation, real config/defaults — never hand-construct
     internal objects that bypass parsing or auth).
3. **Stub only true external boundaries.**
   - Use fakes or local test servers for third-party APIs, clocks, randomness,
     and network edges — never mock the module under test or its internal
     collaborators.
   - For databases/queues, prefer an ephemeral real instance (in-memory SQLite,
     testcontainer, isolated schema) over mocking the ORM/query builder.
4. **Assert observable values, not mechanics.**
   - Assert exact normalized values, state transitions, and error contracts —
     never just `.length`, truthiness, or `expect(fn).toHaveBeenCalledWith(...)`
     on internal helpers.
   - Keep tests deterministic and isolated: no shared mutable global state, no
     wall-clock `sleep`s, no execution-order dependence, no live network calls.
5. **Prune low-value tests and verify signal.**
   - Delete tests that only verify mock wiring, duplicate outer-surface
     coverage, or assert trivial getters/constants.
   - Verify each new test fails when the guarded behavior breaks and passes
     cleanly across repeated runs.
   - Done when *(write mode)* the suite passes cleanly and covers mapped
     failure modes at the outermost practical surface with zero flaky or
     mock-coupled tests, or *(audit-only)* ranked `file:line` findings are
     reported.

## Rules

- **Refactor test:** if renaming an internal helper breaks tests without
  changing user-visible behavior, those tests are at the wrong layer — rewrite
  them against the public surface.
- **One behavior per test name:** a failing test name should immediately tell
  you *what contract broke* without reading the body.
- **No silent skips or loosened assertions:** never `.skip`, broaden a regex,
  or relax a timeout to hide a flake; isolate and fix the nondeterminism.
- **Structural UI/CLI anchors:** assert against stable exit codes, JSON
  fields, or `data-*` attributes rather than volatile cosmetic copy.

## Council pack

Use with [`council`](../council/SKILL.md) to audit or hill-climb a package's
test suite.

- **Mode:** `both`
- **Artifact & gates:** target source package, its test suite, and test
  harness/fixtures. Gate: for `hill-climb`, the existing test suite must run
  and pass cleanly; for `critique` / `review-only` triage of an already-broken
  suite, exact current failures and flake rates must be recorded before the
  round.
- **Reference & anchor:** *(for `hill-climb`)* compare against a clean
  reference package's test suite in the same repo/language (or note
  `none (unanchored)`). `10` = fast, deterministic, refactor-proof suite
  covering every critical contract and failure mode; `7` = solid coverage but
  some mock coupling or missed edge cases; `5` = brittle, slow, or mostly
  happy-path; `<5` = passes while broken or flakes routinely.
- **Rubric:** outer-surface decoupling, failure-mode & boundary coverage,
  assertion strength (values vs. structure), determinism & speed, and
  harness-to-production fidelity.
- **Perspectives:** *(In `hill-climb` mode, every seat inspects the full suite
  and scores every rubric dimension + Overall; perspectives guide emphasis.)*
  1. **Outer-Surface Advocate** — Hunts mock spaghetti, internal-helper
     coupling, and harnesses that bypass real wiring (routing, validation,
     auth).
  2. **Failure-Mode Adversary** — Hunts missing edge cases: invalid inputs,
     authz bypasses, retries/idempotency, partial failures, races, and empty or
     oversized inputs.
  3. **Signal & Flake Auditor** — Hunts weak assertions (length-only checks,
     tautologies), wall-clock sleeps, shared mutable state, order dependence,
     and redundant tests that slow feedback without adding signal.
- **Fix handoffs:** rewrite or add tests with `test-strategy`; if untestable
  seams reveal a design problem, reshape the code with
  [`refactor-scratch`](../refactor-scratch/SKILL.md).
