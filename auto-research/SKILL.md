---
name: auto-research
description: >-
  Run fast, progressive, hypothesis-driven experiments against a fixed
  benchmark or objective metric to map tunable parameters and their effects.
  Use when optimizing code performance, prompts, evals, ML pipelines, or
  configurations through repeated measured runs against a measurable goal, or
  when an optimization run needs a planned hypothesis queue, matched
  comparisons, and a durable parameter-effect map. For multi-agent /
  separate-session critique of an experiment protocol or results, start with
  council instead. Do not use for subjective rubric reviews (use council),
  product ideation/market research (use product-discovery), or fixing a broken
  bug or performance regression with a known-good baseline (use
  debug-root-cause).
---

# Auto Research

Optimize **learning per unit of time**. Start with one fast, revealing task,
plan competing hypotheses, test them separately against a fixed parent, combine
verified winners, then expand coverage. The durable deliverable is a
**parameter-effect map** plus the best verified artifact. An experiment is a
checkpoint, not a stopping point.

## Workflow

1. **Recover or initialize research state.** Read the objective, constraints,
   and existing research records; reconcile any pending jobs before launching
   new ones. On a fresh run with no prior record, initialize the incumbent
   pointer, hypothesis queue, and attempt ledger in a single scratch note.
   Identify the incumbent, active task, regression set, queue, and remaining
   budget.
2. **Clarify success, cap budget & shrink the inner loop.**
   - Lock down the evaluator, metric, units/direction (absolute vs. relative
     gain — e.g. "+5%" from 60% is ambiguous between 65% and 63%), baseline
     identity, regression gates, and confirmation plan. Ask a focused question
     only when an unresolved choice changes which candidate wins.
   - Always set or confirm a **finite trial, wall-time, or cost cap** (never
     replan indefinitely on open-ended "make this faster" requests) and reserve
     budget for final confirmation. If confirmation cannot run, label the best
     candidate **provisional**.
   - Select **one cheap task that exposes the target behavior** and trim setup
     overhead from the inner loop. Do not build a huge benchmark matrix before
     testing the first hypothesis.
3. **Establish a matched baseline.** Run the unchanged artifact once (or reuse
   a compatible recorded baseline). Verify the evaluator actually detects
   regressions. On noisy tasks, predeclare repeat counts, match seeds/inputs,
   interleave parent and candidate runs, and report paired differences + spread
   (mark gains indistinguishable from noise as `inconclusive`).
4. **Plan a small hypothesis batch.** Inspect real failure traces before
   editing. For each hypothesis record: parameter/mechanism, predicted result,
   falsifying outcome, cheapest discriminating test, fixed parent, and expected
   cost. Rank by learning per unit time; test alternatives one by one against
   the same parent rather than running exhaustive grids.
5. **Test one hypothesis on the active task.** Isolate the candidate from
   unrelated edits and preserve the incumbent. Change one conceptual factor per
   trial (if bundled, attribute to the bundle). Record candidate ID and
   prediction before running, save raw outputs, and log `keep`, `discard`,
   `inconclusive`, or `invalid` into the parameter-effect map (even discarded
   trials carry findings). Restore the parent between alternatives.
6. **Combine & promote.** Test compatible winners together against the
   strongest single winner (gains do not automatically add). Before promoting
   to incumbent, verify against the accumulated regression set using saved
   baselines and declared tolerances; never hide a regression in an average.
7. **Expand coverage after local wins.** Once the active task passes and prior
   tasks stay green, add one task (or small batch) probing an untested failure
   mode. If it fails, make it the active task and keep old tasks as regression
   checks. Reserve full-suite evaluation for checkpoints and final
   confirmation.
8. **Replan from evidence.** After each batch, new failure, or plateau,
   consolidate the map and pivot mechanisms when evidence contradicts your
   premise rather than endlessly retuning one knob.

## Durable research record

Keep five compact views (one note suffices for short runs):
- **Contract:** objective, fixed evaluation protocol (version any changes —
  never mix incompatible scores), budgets, active task, regression set, and
  confirmation scope.
- **Hypothesis queue:** planned batch, priorities, predictions, status.
- **Parameter-effect map:** per parameter/strategy — tested range, measured
  effect on quality/cost/runtime (including null and harmful effects),
  interactions, confidence, evidence paths, and open uncertainty.
- **Attempt ledger:** e.g.
  `T3 | parent a12 → b34 | protocol v1, checkout | batch 8 → 16 | median 84 → 71 ms | mem 282 > 256 MiB | discard | runs/T3.json`
- **Handoff:** incumbent, active task, pending jobs, remaining budget, and next
  concrete experiment + reason.

## Evidence discipline

- **Optimize the real outcome:** microbenchmarks are diagnostics until
  end-to-end quality and cost gates pass; never hardcode task answers.
- **Keep comparisons matched:** freeze cohorts, avoid contention, never
  cherry-pick a baseline or re-run after peeking at scores.
- **Separate development from confirmation:** once confirmation cases guide an
  edit, retire them into development and use fresh cases for generalization
  claims (or bound the claim to the observed set).
- **Count full spend honestly:** include failed trials and retries in research
  spend; treat infrastructure crashes as `invalid`, neither wins nor
  regressions.

## Stopping

Stop when the target clears required confirmation, the user stops, budget runs
out, or an external blocker prevents progress (a plateau calls for replanning,
not claiming optimality). Leave the incumbent recoverable, account for pending
jobs, and deliver: parameter-effect map, baseline vs. best verified results,
coverage/limitations, budget spent, stop reason, and exact next experiment if
unfinished.

## Council pack

Use with [`council`](../council/SKILL.md) to audit an experiment protocol,
evaluator, or final parameter-effect map before trusting claimed gains.

- **Mode:** `critique`
- **Artifact & gates:**
  - *Preflight (protocol audit):* proposed research contract, evaluator
    script/command, and fixture or sanity-check output. Gate: evaluator command
    runs cleanly on a sanity check and target metric/units/budget are explicit.
  - *Results audit:* contract, evaluator, attempt ledger, and parameter-effect
    map. Gate: baseline and incumbent metrics are recorded with exact commands
    and raw evidence paths.
- **Rubric:** metric/evaluator validity, confounding & leakage control,
  noise/paired-comparison rigor, development vs. confirmation hygiene, and
  budget/cost honesty.
- **Perspectives:**
  1. **Methodology & Confounding Auditor** — Hunts unmatched comparisons,
     evaluator bugs, data leakage into confirmation sets, and cherry-picked
     baselines.
  2. **Noise & Generalization Skeptic** — Challenges whether claimed gains
     exceed variance, whether single-task wins generalize, and whether
     regressions were masked by averages.
  3. **Mechanism & Budget Strategist** — Questions whether trials test
     high-leverage mechanisms vs. knob-twiddling, whether interactions were
     isolated, and whether full research spend is accounted for.
- **Fix handoffs:** tighten protocol/experiments with `auto-research`; hand
  evaluator or benchmark bugs to
  [`debug-root-cause`](../debug-root-cause/SKILL.md).

## Provenance

Adapted from [`dzhng/skills`](https://github.com/dzhng/skills/blob/c363ed386ec75756d6cbd0a3d0d9e8d4427f3a5a/skills/plan/auto-research/SKILL.md)
at `c363ed3` (MIT, see [`LICENSE`](LICENSE)) via [`rusenask/skills`](https://github.com/rusenask/skills/tree/b3954ae/auto-research)
at `b3954ae`. Tightened phrasing, wired sibling boundaries, and added a
`Council pack`.
