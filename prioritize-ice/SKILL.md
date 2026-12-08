---
name: prioritize-ice
description: >-
  Prioritize a backlog, roadmap, or set of competing initiatives/tasks that
  need explicit scoring using calibrated ICE (Impact, Confidence, Ease) with
  goal anchoring, evidence-capped Confidence, column-by-column calibration, and
  separation of mandatory P0s. Use when asked to rank or prioritize features,
  tech debt, bugs, or roadmap bets with ICE or impact-vs-effort scoring (if
  ideas still need framing or validation first, run product-discovery, then
  score here). For multi-agent / separate-session prioritization challenges,
  start with council. Not for generating ideas or framing raw user problems
  (product-discovery), ordering a metric-driven hypothesis queue inside an
  optimization run (auto-research), or writing technical specs (rfc-design).
---

# Prioritize with ICE Scoring

ICE scoring fails when teams inflate scores to justify pet projects and end up
with ten items tied at `8 × 8 × 7`. Good ICE prioritization **anchors every
score to one stated goal and observable evidence**, scores one dimension at a
time across all candidates, and routes score profiles into concrete action
buckets.

## Mode

- **Rank / score:** confirm output destination (repo doc, scratch note, or
  inline reply) and follow Steps 1–5.
- **Audit-only:** critique an existing ICE table against Steps 1–5 without
  rewriting it (preserve the author's formula when checking consistency, or
  note a separate recalculation if recommending a formula change).

## Scoring Scales & Formula

Lock whole-number `1–10` scales and one formula **before** scoring (never swap
formulas mid-pass). Default to **multiplicative ICE**:
`Score = (I × C × E) / 10` (`0.1–100`) so a near-zero Confidence guess or
massive low-Ease rewrite cannot outscore a proven, shippable win.

| Dimension | 1–3 (Low) | 4–6 (Medium) | 7–8 (High) | 9–10 (Extreme) |
|---|---|---|---|---|
| **Impact (I)** *(on the ONE stated goal)* | Marginal move or tiny slice of users/traffic | Noticeable move on a secondary flow or cohort | Clear, material move on the primary goal | Step-change on the north-star metric across core users |
| **Confidence (C)** *(evidence quality, NOT enthusiasm)* | Pure guess or unvalidated intuition | Analogy, anecdotal feedback, or weak proxy | Direct user research, support volume, or strong data | Live experiment, production telemetry, or proven rollout |
| **Ease (E)** *(inverse total cost: eng + migration + QA + rollout + ops)* | Multi-quarter / cross-team / high migration or ops risk | Multi-week effort or non-trivial coordination | Days to ~1 week, contained blast radius | Hours to ~1–2 days, reversible, zero new ops surface |

## Workflow

1. **Pin the goal, horizon & capacity unit.** State the **single primary
   goal/metric** and the capacity budget in a common effort unit (e.g.,
   eng-days or eng-weeks) alongside each candidate's estimated cost. If effort
   costs or total capacity are unavailable, deliver a **provisional ranking**
   and mark the cut line unconfirmed.
2. **Separate independently mandatory P0s & map dependencies.** Reserve
   capacity first for independently mandatory work (active outages, critical
   security fixes, legal/compliance mandates) — do not score P0s in ICE. If P0s
   exhaust capacity, leave **Do now** empty. Keep prerequisites of *optional*
   features attached to their dependent candidate (count shared prerequisites
   once), and exclude blocked items from **Do now** unless their full
   dependency chain fits inside the horizon.
3. **Score one column at a time with anchors.** For ≥ 3 candidates, pick
   concrete high/mid/low reference items from the list before scoring so values
   spread across 1–10 (for < 3 items, anchor directly to the rubric table).
   Score all **Impacts**, then all **Confidences** (citing evidence, or marking
   `[assumption]` which caps `C ≤ 4`), then all **Eases** (total cost per the
   table).
4. **Apply bucket precedence, rank, and check sensitivity.** Compute scores
   using the locked formula, then assign buckets in strict order:
   1. **De-risk / experiment first:** `I ≥ 7` and `C ≤ 4` → route to
      [`product-discovery`](../product-discovery/SKILL.md) (or
      [`auto-research`](../auto-research/SKILL.md) for benchmark hypotheses).
   2. **Slice scope:** `I ≥ 7`, `C ≥ 7`, and `E ≤ 3` → cut to a smaller
      vertical slice and re-score.
   3. **Do now:** rank remaining eligible candidates by locked score (fixed
      tie-break: **higher Confidence**, then **lower estimated capacity cost**)
      and fill remaining capacity (hand technical specs to
      [`rfc-design`](../rfc-design/SKILL.md)).
   4. **Defer / drop:** everything below the cut line (or weak ROI), with an
      explicit reopening condition.
5. **Run a cut-line sensitivity check.** Name the 2–3 score assignments around
   the cut line whose ±2 shift would flip inclusion so stakeholders debate
   *evidence*, not opinions.
   - **Done when:** *(rank)* one goal, P0/capacity accounting (or provisional
     flag), column-calibrated ICE table with brief evidence per score,
     precedence-ordered buckets, tie-break rule, and cut-line sensitivity notes
     are delivered; *(audit-only)* ranked calibration/gaming findings and
     concrete re-scores are delivered without editing.

## Council pack

Use with [`council`](../council/SKILL.md) to stress-test a prioritized roadmap
or backlog before committing a quarter or sprint.

- **Mode:** `both`
- **Artifact & gates:** stated goal, capacity/cost unit, candidate list, P0
  exclusions, and ICE table with per-score justifications. Gate: every
  candidate has I, C, E justifications and one locked scoring formula.
- **Reference & anchor:** *(for `hill-climb`)* compare against a calibrated
  prior roadmap doc (or `none (unanchored)`). `10` = crisp goal, evidence-
  capped Confidence, realistic total-cost Ease, clean capacity/bucket math;
  `7` = sensible ranking with mild clustering or optimistic Ease; `5` =
  gut-feel numbers or mixed goals; `<5` = score gaming, P0s buried in ICE, or
  broken capacity accounting.
- **Rubric:** goal alignment, Confidence evidence discipline, Ease & capacity
  realism, calibration spread, and bucket/dependency soundness.
- **Perspectives:**
  1. **Evidence & Confidence Skeptic** — Slashes inflated Confidence scores
     lacking telemetry, user research, or experiments, and flags hidden
     assumptions.
  2. **Scope & Effort Realist** — Exposes underestimated Ease/capacity costs
     (migrations, coordination, rollout risk, ops debt) and proposes tighter
     slices.
  3. **Goal & Portfolio Strategist** — Challenges goal drift, missing P0s or
     dependency chains, cut-line sensitivity, and high-Impact/low-Confidence
     bets buried instead of sent to discovery.
- **Fix handoffs:** re-score and update buckets with `prioritize-ice`; route
  low-Confidence bets to [`product-discovery`](../product-discovery/SKILL.md)
  and approved top bets to [`rfc-design`](../rfc-design/SKILL.md).
