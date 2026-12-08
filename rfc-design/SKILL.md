---
name: rfc-design
description: >-
  Write or review a concise technical RFC / design doc before coding — problem
  framing, constraints, explicit non-goals, competing options with real
  tradeoffs, data/API/failure-mode design, and rollout/rollback plan. Use when
  turning an ambiguous feature, architectural change, or migration into an
  aligned engineering plan, or when reviewing a technical spec before
  implementation (if the change is mainly a UX flow redesign, run ux-audit
  first and use its findings as the problem framing here). For multi-model or
  multi-perspective design critique, start with council instead. Do not use for
  open-ended product ideation/market research (use product-discovery), SQL
  schema migration/backfill mechanics (use data-migrations; load it alongside
  for DDL sections in a migration RFC), adversarial break-it or pre-mortem
  stress tests of a spec (use red-team), or writing or trimming living project
  docs such as READMEs, architecture guides, and runbooks (use write-docs).
---

# RFC Design

An RFC exists to **make irreversible or expensive decisions cheap to argue
about before code exists**. If a design doc only describes the happy path of
one pre-chosen solution, it is marketing, not engineering.

## Mode

- **Author:** confirm where the RFC should live (repo `docs/rfcs/` path,
  scratch file, or inline reply) and follow Steps 1–6 to produce a crisp 1–3
  page RFC.
- **Review-only:** evaluate an existing RFC against Steps 1–6 and the rules
  below without editing; return ranked findings with section/line citations,
  severity, and concrete counter-options or missing invariants.

## Workflow

1. **Frame the problem and stakes.**
   - State *what is broken or missing today*, who feels the pain, and what
     evidence or scale triggers the work now (not "we want to add X").
   - State hard constraints: latency/throughput/cost budgets, backwards
     compatibility, security/compliance requirements, and team/timeline limits.
2. **Draw explicit non-goals.**
   - List 3–5 adjacent problems you are **deliberately not solving** in this
     design. Non-goals prevent scope creep and clarify why simpler options work.
3. **Compare at least 2 real alternatives (including "do nothing / minimal").**
   - Avoid strawmen. For each option, compare complexity, migration cost,
     operational burden, failure modes, and reversibility.
   - State clearly **why** the chosen option wins under *these* constraints and
     what change in assumptions would flip the decision.
4. **Specify the contracts and invariants.**
   - Define load-bearing interfaces: data model / schema, API or wire
     contracts, ownership boundaries, state transitions, and key invariants.
   - Skip boilerplate code listings — include only the exact types, schemas, or
     diagrams needed to remove ambiguity.
5. **Design the unhappy paths and operations.**
   - Trace failure modes: partial failures, retries/idempotency, timeouts,
     backpressure, data corruption, auth/tenant boundaries, and noisy
     neighbors.
   - Define observability (metrics, logs, alerts that prove it works and catch
     regressions) and **rollout + rollback** steps (feature flags,
     expand-contract migrations, safe abort criteria).
6. **Surface open questions & verify completeness.**
   - Separate resolved decisions from unresolved questions, naming who or what
     experiment settles each open question before implementation starts.
   - Done when *(author)* all 6 sections are concrete (zero `TBD` placeholders
     in load-bearing contracts, at least 2 real alternatives compared, explicit
     rollback & abort criteria defined) or *(review-only)* ranked findings and
     a ready/needs-revision verdict are delivered.

## Rules

- **Make tradeoffs falsifiable.** Never write "better scalability" or "cleaner
  architecture" without naming the concrete bottleneck, cost, or maintenance
  surface.
- **Optimize for reversibility.** Two-way doors need a 1-page note; one-way
  doors (schemas, public APIs, state/storage layouts, security boundaries)
  justify deep analysis.
- **No implementation prose.** Do not narrate line-by-line code edits — lock
  down contracts, invariants, and boundaries; let code own details.

## Council pack

Use with [`council`](../council/SKILL.md) to stress-test an RFC before
committing engineering time.

- **Mode:** `both`
- **Artifact & gates:** the RFC document plus links/excerpts of existing
  contracts or schemas it touches. Gate: problem statement, non-goals, options,
  contracts, and rollout/rollback sections are present (no `TBD` placeholders
  in load-bearing sections).
- **Reference & anchor:** *(for `hill-climb`)* compare against the team's best
  prior RFC (or note `none (unanchored)`). `10` = unambiguous contracts, honest
  tradeoffs, solid failure/rollback plan, minimal scope; `7` = right direction
  but missing edge cases or hand-wavy alternatives; `5` = happy-path pitch with
  hidden operational risk; `<5` = solves the wrong problem or omits critical
  invariants.
- **Rubric:** problem clarity & non-goals, honesty of alternatives/tradeoffs,
  contract & invariant precision, failure-mode & rollback rigor, and
  simplicity/reversibility.
- **Perspectives:** *(In `hill-climb` mode, every seat inspects the full RFC
  and scores every rubric dimension + Overall; perspectives guide emphasis.)*
  1. **Principal Architect** — Challenges boundaries, data model invariants,
     long-term coupling, and whether a simpler design solves 90% of the
     problem.
  2. **Failure-Mode Skeptic** — Attacks happy-path assumptions: partial writes,
     retries, race conditions, backward-incompatible rollouts, auth gaps, and
     how rollback fails mid-migration.
  3. **Operator & Scope Cutter** — Questions day-2 operability (observability,
     cost, blast radius, on-call pain) and cuts speculative scope or premature
     abstractions.
- **Fix handoffs:** revise the RFC with `rfc-design`; once approved and built,
  update permanent project docs with [`write-docs`](../write-docs/SKILL.md).
