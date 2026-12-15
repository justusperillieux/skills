---
name: council
description: >-
  Run an independent panel ("council") of 3+ isolated agent sessions — across
  different model families by default when available, or one model assigned
  orthogonal perspective lenses — for adversarial/red-team critique (seats load
  red-team as the lens playbook), cross-model review, reference-anchored visual
  rounds, or multi-round
  rubric-scored refinement of any artifact (code, UI, UX, docs, RFCs, infra,
  product ideas, skills, or videos). Use when asked for a multi-agent or
  multi-model review, independent second/third opinions from separate sessions,
  or a scored improvement loop across rounds (load the matching lang-* skill
  as a language overlay when reviewing code). Not for single-agent reviews or
  edits (use the matching single-domain skill, e.g. diff-review, red-team,
  ui-design, ux-audit, product-discovery, prioritize-ice, suggest-skill,
  write-docs, or video), sequential feature closeout (use review-loop), or automated metric/benchmark-only tuning loops
  (use auto-research).
---

# Council

A single agent reviewing its own work drifts upward and misses its own blind
spots. `council` runs **3 or more fresh, isolated reviewers** against the exact
same frozen artifact, verifies every claim before acting, executes the
highest-leverage fixes, and (in `hill-climb` mode) re-scores against a fixed
reference until the target clears a stated bar.

This skill owns **only the multi-agent protocol** — isolation, reference
anchoring, claim verification, synthesis, and round tracking. Domain rubrics,
gates, and reviewer perspectives live in the active domain skill's
`## Council pack` (e.g., [`write-skill`](../write-skill/SKILL.md),
[`write-docs`](../write-docs/SKILL.md), [`diff-review`](../diff-review/SKILL.md)).

## Modes

| Mode | When to use | Rounds | Output |
|---|---|---|---|
| **`critique`** | Early ideas, RFCs, skills, diffs, docs, one-shot multi-agent audits | 1 (optional 2nd after major fixes) | Verified findings + prioritized fixes |
| **`hill-climb`** | Iteratively raising code, UI, UX, docs, or architecture toward a high bar | Up to cap (default 3) until bar clears or plateaus (`review-only` runs 1 scored baseline round) | Tracked score + reference-gap ledger per round |

## Council pack contract

Domain skills plug into `council` by defining a `## Council pack` section (or
`references/council.md`) with these fields:

- **Mode:** `critique`, `hill-climb`, or `both`.
- **Artifact & gates:** what gets frozen for reviewers and which objective
  checks must pass before a round starts.
- **Reference & anchor:** *(required when `hill-climb` is supported)* what
  serves as the frozen reference (or `none (unanchored)`) and what `10 / 7 / 5
  / <5` mean in this domain.
- **Rubric:** scored dimensions or audit criteria.
- **Perspectives:** 3–5 orthogonal reviewer lenses (role + focus + what it
  catches that others miss).
- **Fix handoffs:** sibling skills (by canonical name) that execute changes
  between rounds.

## Panel setup

Minimum **3 independent reviewers** so one outlier can be outvoted. Every
reviewer runs in a **fresh session with zero author history** — never pass your
own plan, rationale, or excuses.

1. **Multi-model panel *(default when cross-provider delegation is
   available)*:** Discover available providers/models first, then dispatch 3+
   reviewers across **different model families** (e.g., Claude + OpenAI/Codex +
   Gemini), choosing the seat assignment that matches the goal:
   - **`distinct-lenses` *(default in `critique`)*:** pair each seat with a
     distinct orthogonal perspective lens from the domain skill's `Council pack`
     to maximize coverage and reduce duplicate surface findings.
   - **`shared-rubric` *(default in `hill-climb`, optional in `critique`)*:**
     give every model family the exact same full rubric/checklist with no lens
     partition for cross-model consensus voting or directly comparable scores
     (requires ≥ 3 distinct model families — never run identical prompts on one
     model).
2. **Quota/availability fallback:** If one provider is out of usage/quota,
   disabled, or fails repeatedly, swap in another available model family first
   so diversity stays maximized; if fewer than 3 families are available, fill
   remaining seats with isolated sessions of an available model on distinct
   orthogonal perspective lenses (never drop below 3 seats, and never run 3
   identical prompts on one model).
3. **No multi-session support *(hard fallback)*:** If the harness cannot spawn
   isolated sessions, **stop and inform the user** (or emit the frozen brief +
   per-seat prompts for separate CLI/chat sessions). Never roleplay multiple
   reviewers inside a single context window.

**Scoring rule under perspectives (`hill-climb`):** Every scored seat must
inspect the **full artifact** and score **every rubric dimension + Overall**
(perspectives guide emphasis without hiding files or rules). Disjoint
file/rule partitions (e.g., one seat reading only frontmatter) belong in
`critique` mode only.

If a reviewer errors, times out, or omits required scores, record `no score` or
retry once — never fabricate or interpolate a score. If a model hits quota
mid-series, swap in another seat and start a separate trend line for it.
Separate quorums apply: declaring a `hill-climb` **pass** requires **≥ 3 valid
scored seats**; computing a **plateau delta** requires **≥ 2 comparable seats**
present in both consecutive rounds. If retries still leave fewer than 3 valid
seats, stop and report an **incomplete panel** rather than claiming a pass.

## Workflow

### 0. Configure the run

- Load the active domain skill's `Council pack` (invoke by skill name if
  installed standalone). When reviewing code in a language with an installed
  `lang-*` overlay, attach its criteria to the primary pack (the primary pack's
  action mode and gates govern; never run mutating formatters/installs in
  `review-only` mode). If no domain skill exists (or for a language-only
  review), draft a concise inline brief (artifact, 3–6 rubric criteria, and 3
  orthogonal perspectives).
- Confirm or set defaults before Round 1:
  - **Action mode:** `fix` (default) vs. `review-only` (report verified
    findings without editing; in `hill-climb`, produces a single scored
    baseline).
  - **Council mode:** `critique` vs. `hill-climb`.
  - **Seat assignment:** `distinct-lenses` (default in `critique`) vs.
    `shared-rubric` (default in `hill-climb`; opt-in in `critique` for
    cross-model consensus when ≥ 3 model families are available).
  - **Stopping parameters *(hill-climb)*:**
    - *Anchored (with frozen reference):* target bar (default: median gap
      `≥ -0.5` vs. best reference and zero verified high findings across valid
      seats), round cap (default `3`), plateau threshold (default `< 0.25` gap
      gain across two consecutive comparable rounds).
    - *Unanchored (`none`):* explicit raw-score target bar (default: median
      Overall `≥ 8.5` and zero verified high findings) and raw-score plateau
      threshold (`< 0.25` median gain across two consecutive comparable rounds),
      noting in the ledger that raw scores include drift.

### 1. Freeze the artifact & run objective gates

- Pin the exact input every reviewer inspects (commit SHA, diff, captured
  screenshots, bundled files, or frozen doc revision). If the core artifact
  itself cannot be produced, stop and report the blocker.
- Run every objective gate defined by the domain skill (build, tests, lint,
  type-check, domain validators).
  - **`fix` mode:** a required red gate blocks the round — fix objective
    failures first so reviewers do not spend the round reporting what tools
    already caught.
  - **`review-only` mode:** do not mutate files to clear a red or unavailable
    gate; record each failed or unrun gate and its coverage impact in the brief
    and proceed with the read-only review.

### 2. Establish the brief *(and frozen reference for `hill-climb`)*

Fill in a working copy of [`templates/brief.md`](templates/brief.md) once per
series and [`templates/round-delta.md`](templates/round-delta.md) for each
round. Keep the brief, rubric, anchor, scope, and frozen reference **fixed**
across rounds; changing scope or references starts a new series.

- **Why a frozen reference matters (`hill-climb`):** Reviewers drift upward
  across rounds even on unchanged artifacts. Include 1–3 frozen reference
  examples of "great" alongside the target, have every seat score both on the
  same scale, and track the **gap (`target − best_reference`)** per seat and
  category so drift cancels out. If no reference is practical, note in the
  brief and ledger that raw scores are unanchored.

### 3. Dispatch the panel in parallel

Give every seat the exact frozen artifact (plus frozen reference if
`hill-climb`), the base brief (including its `Output Contract`), the round
delta, and its assigned perspective lens (when using `distinct-lenses`).

Keep reviewers **read-only** (via tool scoping where supported, or explicitly
in the reviewer prompt when the harness lacks read-only scoping). Never share
one reviewer's output with another during the same round.

### 4. Verify every claim before acting

Reviewers hallucinate paths, misread code, or contradict project constraints.
Before accepting any finding:

1. Inspect the exact cited location in the artifact yourself.
2. Mark each finding **verified**, **rejected** (with the concrete observed
   state), or **deferred** (out of scope or requires a user decision).
3. Prioritize verified findings:
   - **Shared-rubric panels:** consensus (2+ seats) first, then verified
     high-severity single-seat findings.
   - **Disjoint-lens `critique` panels:** prioritize verified findings directly
     by severity and leverage (cross-seat consensus is not expected on
     lens-exclusive checks).
   - **Tradeoffs / disagreements:** follow house conventions or surface both
     sides to the user when the choice is material.

### 5. Execute fixes *(skip if `review-only`)*

- If running in `review-only` mode, skip Step 5 and present the verified report
  in Step 6.
- Otherwise implement verified fixes via the domain skill's fix handoffs (e.g.,
  [`refactor-scratch`](../refactor-scratch/SKILL.md),
  [`write-docs`](../write-docs/SKILL.md),
  [`diff-review`](../diff-review/SKILL.md)), then re-run all objective gates.

### 6. Record the round & stop or loop

Copy [`templates/rounds.md`](templates/rounds.md) to a scratch note outside the
skill directory (never edit the installed template in place, and do not commit
temporary council logs unless requested) and log the round.

**Stop when any of these holds:**
- `review-only`: Round 1 findings (and baseline scores, if `hill-climb`) are
  verified and presented.
- `critique` (fix mode): verified findings are fixed and gates pass (run a
  second round only if fixes were architectural/major or the user asked for a
  re-check; if a required gate remains blocked after fixes, stop and report the
  blocked gate).
- `hill-climb` (fix mode): target clears the stated bar across ≥ 3 valid scored
  seats, round cap is reached, ≥ 2 comparable seats plateau across two
  consecutive rounds, or retries cannot recover a 3-seat panel (stop as
  incomplete panel).

Report transparently: panel seats (models + lenses), score/gap trend (if
scored), verified changes applied, rejected claims with reasons, and any open
tradeoffs.
