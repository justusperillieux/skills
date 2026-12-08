---
name: debug-root-cause
description: >-
  Systematic root-cause debugging — reproduce reliably, isolate the minimal
  trigger, rank and falsify competing hypotheses with targeted probes, fix the
  underlying defect, and lock it down with a regression test. Use when
  investigating bugs, crashes, a specific flaky test, regressions, production
  incidents, or mysterious failures, especially after an initial fix attempt
  failed. For multi-model or multi-perspective investigation of hard/heisenbug
  failures, start with council instead. Do not use for code hygiene reviews
  (use diff-review), structural refactors without a defect (use
  refactor-scratch), systemic test-suite redesign, coverage planning, and
  brittle/slow suite overhauls (use test-strategy), network connectivity, DNS,
  TLS, routing, or unreachable-service debugging (use networking), non-network
  Terraform/Kubernetes rollout triage (use infra-design), or open-ended
  benchmark/metric tuning without a defect (use auto-research). Pair with the
  matching lang-* overlay when debugging language-specific failures.
---

# Debug Root Cause

Never shotgun-patch symptoms. A fix is valid only when you can explain the
exact causal chain from input/state to failure, prove the hypothesis by
prediction, and lock it down with a regression test that fails before the fix
and passes after.

## Workflow

1. **Capture exact symptoms & environment.** Record the exact command, inputs,
   error text/stack trace, commit SHA, and runtime/OS/env state. Confirm the
   failure is a code defect rather than a toolchain or environment mismatch
   before editing source code.
2. **Establish a fast, deterministic reproduction.**
   - Turn the bug into the smallest automated command or test that fails
     reliably.
   - For intermittent failures, amplify the trigger (loop N times, add timing
     jitter, pin RNG/seeds) until the failure rate is measurable.
   - If unreproducible locally, gather missing telemetry/logs rather than
     guessing.
3. **Bisect or narrow the blast zone.**
   - For regressions, use `git bisect` (automated when possible) to pinpoint
     the introducing commit.
   - Otherwise binary-search across inputs, modules, or execution stages until
     the failing boundary is isolated.
4. **Form 2–4 competing hypotheses and falsify them.**
   - List plausible mechanisms (state mutation, race/ordering, boundary
     parsing, caching/staleness, upstream dependency, config/env).
   - Design the cheapest single-variable probe (targeted log, assertion,
     minimal probe) that rules hypotheses in or out. Never edit production
     logic speculatively to "see if it helps," and remove temporary
     instrumentation once confirmed.
5. **Apply the minimal root-cause fix.**
   - Fix the invariant at its owner — never with a downstream workaround,
     arbitrary `sleep`, or swallowed exception.
   - Check sibling call sites for the same bug class and fix verified twins.
6. **Lock in a regression test & verify.**
   - Add an outer-surface regression test (per
     [`test-strategy`](../test-strategy/SKILL.md) when installed) that fails
     without the fix and passes with it, then run the relevant test suite and
     build/type checks.

**Done when:**
- *Local code defect:* root cause is proven, temporary debug code is removed,
  the regression test failed-before/passed-after, and all checks are green.
- *Unreproducible or external/upstream defect:* exact reproduction attempts,
  ruled-out hypotheses, missing telemetry/upstream issue evidence, and a
  concrete next diagnostic step or escalation are documented.

## Rules

- **Stop after 2 failed fix attempts.** If two fixes miss the mark, your mental
  model is wrong — return to Steps 2–4 and re-verify assumptions from first
  principles.
- **No band-aids.** Silencing errors, loosening assertions, or adding arbitrary
  delays hides defects and creates harder failures later.

## Council pack

Use with [`council`](../council/SKILL.md) for stubborn, high-severity, or
heisenbug failures where one investigation has stalled.

- **Mode:** `critique`
- **Artifact & gates:** exact reproduction steps/logs, minimal failing snippet
  or commit range, and suspected code paths. Gate: exact error output and
  reproduction status (deterministic vs. flaky rate) are documented.
- **Rubric:** causal rigor, hypothesis falsifiability, minimal fix precision,
  regression test quality, and absence of symptom patching.
- **Perspectives:**
  1. **Reproducer & Minimalist** — Challenges unverified assumptions about the
     environment, inputs, and trigger; asks for the smallest self-contained
     reproduction or bisect step.
  2. **Competing-Hypothesis Skeptic** — Proposes alternative root causes the
     primary investigation overlooked (races, caching, toolchain drift, silent
     upstream changes) and names the probe that distinguishes them.
  3. **Fix & Regression Auditor** — Verifies the proposed fix addresses the
     invariant at its owner (not a symptom), checks sibling sites, and checks
     that the regression test actually proves the fix.
- **Fix handoffs:** apply the verified fix with `debug-root-cause`, harden
  coverage with [`test-strategy`](../test-strategy/SKILL.md), and close out
  with [`review-loop`](../review-loop/SKILL.md).
