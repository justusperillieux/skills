---
name: review-loop
description: >-
  Sequential closeout loop on your own finished substantive change — runs
  refactor-scratch (shape), diff-review (diff hygiene), and write-docs (docs),
  plus an optional council pass for high-stakes changes, iterating until a full
  pass adds nothing. Use after implementing a code feature or slice and before
  committing, opening a PR, or calling your work done; or when asked for a
  final cleanup-and-document pass or to "review everything in this change"
  (load the matching lang-* skill as a language overlay when relevant). For
  infra- or network-only changes, use infra-design or networking; for a
  read-only review of someone else's PR or a targeted single-pass hygiene
  check without refactoring/docs, use diff-review; for bug hunting or
  debugging, use debug-root-cause; for rubric-scored multi-agent hill-climbing,
  use council.
---

# Review Loop

A finished change earns "done" only after three lenses pass in order: its
**shape**, its **diff**, and its **docs** (plus a multi-agent **council** pass
when the change is large or architectural). Each lens has a specialist skill;
this skill owns only the order they run in, the loop-back rules, and one final
verdict.

## Workflow

1. **Pin scope & baseline.** Pin the exact diff/change set under review and
   confirm tests and build checks are green (fix failures caused by this change
   before Step 2; stop and report pre-existing unrelated failures). For trivial
   one-line edits, skip the full loop: run checks + a quick sanity check, then
   report done.
2. **Shape — [`refactor-scratch`](../refactor-scratch/SKILL.md).** Run first
   while restructuring is cheap and before auditing a diff that is about to
   move.
3. **Diff — [`diff-review`](../diff-review/SKILL.md).** Audit the settled
   shape. Where a dedicated correctness/bug review is available (e.g., Claude
   Code's bundled `/code-review`), run it on the same diff and fold its
   findings in.
   - Findings requiring **structural rework** send you back to Step 2.
   - Apply **non-structural hygiene or correctness fixes** directly and re-run
     checks before moving to Step 4.
4. **Docs — [`write-docs`](../write-docs/SKILL.md).** Update docs touched by
   this change via `write-docs`.
5. **Council *(optional — for major, architectural, or user-facing
   changes)*.** If isolated multi-session review is available, run
   [`council`](../council/SKILL.md) in `critique` mode using the primary domain
   skill's `Council pack` (skip and note why if isolated sessions are
   unavailable). Any verified finding that changes code or docs loops back to
   the earliest affected step (2, 3, or 4); re-run `council` only if verified
   high-severity changes landed.
6. **Report.** Deliver one unified verdict across every pass: what each pass
   found, what changed, what was intentionally left and why. Done when a full
   pass adds no verified rule violations or structural/behavioral changes and
   all checks are green.

## Rules

- **Read each pass's skill when entering it** — the rules live there, not here.
- **Order governs fixing, not disclosure:** surface a serious finding the
  moment you hit it, even if a later pass owns it.
- **Loop with a cap and materiality floor:** a later fix that reopens an
  earlier pass returns there, but only for verified rule violations or
  structural/behavioral changes (never style-nit churn). Cap at **3 full
  passes**; if verified issues still remain after pass 3, stop and escalate to
  the user.

## Provenance

Adapted from [`dzhng/skills`](https://github.com/dzhng/skills/tree/main/skills/engineering/review)
at `3797915` (MIT, see [`LICENSE`](LICENSE)) via [`rusenask/skills`](https://github.com/rusenask/skills/tree/b3954ae/closeout-review)
at `b3954ae`. Renamed to `review-loop`, wired to `refactor-scratch`,
`diff-review`, and `write-docs`, added pass cap + materiality rules, and added
an optional `council` step for high-stakes changes.
