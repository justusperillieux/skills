# Council Base Brief

Copy to a working scratch file once per series. Do **not** edit the anchor,
rubric, or frozen references between rounds — changing the ruler breaks
comparability.

## Context

- **Target:** `<what is under review — repo/package/screens/doc/spec>`
- **Audience / users:** `<who uses this and what failure costs>`
- **House conventions:** `<project constraints that override generic taste>`
- **Mode:** `critique` | `hill-climb` (`fix` | `review-only`; `distinct-lenses` | `shared-rubric`)

## Scope & Stopping Parameters

- **In scope:** `<exact files, screens, commit, or artifact>`
- **Out of scope:** `<explicitly excluded areas>`
- **Frozen reference(s) *(hill-climb only)*:** `<1–3 reference artifacts representing "great", or "none (unanchored)">`
- **Target bar / cap *(hill-climb only)*:** `<e.g. gap >= -0.5 vs best reference, 0 verified high findings; max 3 rounds; plateau < 0.25 over 2 rounds>`

## Scoring Anchor *(hill-climb only)*

Score **both** the target and every frozen reference on the same 1–10 scale:

- **10** — Reference quality; something an expert would hold up as the bar.
- **7** — Solid and workable, but a strong reviewer still pushes back.
- **5** — Usable with visible friction or maintenance risk.
- **< 5** — Actively harmful, confusing, or broken.

## Rubric

*(Copy the dimensions from the active domain skill's `Council pack`.)*

1. `<Dimension 1>` — `<what good looks like; key failure modes>`
2. `<Dimension 2>` — `<what good looks like; key failure modes>`
3. `<Dimension 3>` — `<what good looks like; key failure modes>`
4. **Overall** — holistic judgment, not necessarily an unweighted mean.

## Output Contract

You are **read-only** — do not modify files. Return **only**:

1. **Perspective:** `<your assigned lens, or "shared-rubric">`
2. **Scores *(hill-climb only)*:** table with Target + each Reference per rubric
   dimension and Overall. Never fabricate or omit a required score.
3. **Findings (ranked by impact):** for each finding include:
   - **Severity:** `high` | `medium` | `low`
   - **Evidence:** exact `file:line`, section heading, screen/viewport, or quote
   - **Issue:** what fails and why it matters
   - **Concrete change:** the specific fix or decision needed
4. **Strengths to preserve (max 3):** what must not regress while fixing.
