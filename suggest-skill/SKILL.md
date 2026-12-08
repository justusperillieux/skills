---
name: suggest-skill
description: >-
  Mine repeatable workflows, recurring user corrections, repeated CLI/review
  rituals, or git/session history to propose high-value candidates for new
  reusable agent skills or targeted upgrades to existing skills. Use when asked
  "what skills should we create?", "should this workflow be a skill?", or when
  the user asks, after a complex session, whether any of it is worth proposing
  as skill candidates. If the user has already named the workflow to turn into
  a skill, go straight to write-skill. For multi-agent evaluation of skill
  proposals, start with council. Not for authoring, refactoring, or auditing a
  specific SKILL.md (write-skill) or managing repo-only AGENTS.md/CLAUDE.md
  rules (write-docs).
---

# Suggest Skill

Most skill bloat starts by turning a one-off prompt into a permanent skill.
`suggest-skill` is a **read-only discovery and triage pass**: it inspects
authorized local work, separates true recurrence from one-offs and repo-local
rules, checks existing skills for overlap, and outputs a crisp shortlist ready
to hand off to [`write-skill`](../write-skill/SKILL.md) (or
[`write-docs`](../write-docs/SKILL.md) for repo-only rules).

## Mode & safety

- **Read-only by default:** never create or edit skill or doc files during this
  pass — present the triage buckets and wait for user approval before handing
  off.
- **Source scope & privacy:** confirm accessible, authorized sources upfront
  (default: current thread, local `git log`, and in-workspace docs/scripts;
  treat external session transcripts or PR threads as optional user-supplied
  inputs). Redact secrets, tokens, internal URLs, and PII from all evidence;
  when dispatching to `council`, share only minimum sanitized excerpts (use
  neutral evidence IDs if file paths or SHAs are sensitive, keeping the source
  map in the parent).

## Workflow

1. **Inventory existing skills (portable fallback order).**
   1. Inspect the harness's loaded skill catalog (`name` + `description` in
      context).
   2. Scan an accessible in-workspace skills repository if present.
   3. If neither is available, ask the user for their catalog or mark overlap
      coverage as `provisional` (recheck before authoring).
2. **Mine raw workflow candidates with evidence.** Record which sources were
   available and tag each observed candidate by signal:
   - `[repeated-correction]` — user steered the agent off the same mistake
     across tasks.
   - `[sharp-ritual]` — multi-step release, migration, triage, or verification
     sequence with non-obvious failure modes.
   - `[script-glue]` — repeatable shell/CLI checks improvised repeatedly.
   - `[cross-repo]` — pattern recurring across 2+ repositories.
   Distinguish **recurrence** (independent executions across tasks/repos) from
   **single-task friction** (multiple corrections within one task): if the
   available context shows only a single execution, mark the candidate
   `provisional` (or skip it) and name the recurrence evidence needed.
3. **Apply the 4-way disposition filter** *(full eligibility rules live in
   [`write-skill`](../write-skill/SKILL.md))*:
   - **`Create new skill`:** repeatable across sessions/repos, non-obvious
     procedure/rubric, and no existing skill owns the job.
   - **`Extend existing skill`:** overlaps an installed skill — name the exact
     skill and the concise rule, reference, or script to add.
   - **`Repo rule (AGENTS.md / CLAUDE.md)`:** specific to one repo only →
     route to [`write-docs`](../write-docs/SKILL.md).
   - **`Skip`:** one-off task or generic advice models already follow.
4. **Produce minimal handoff stubs for `Create new skill` candidates.** Keep
   slug/reserved-name/archetype/`Council pack` design inside `write-skill`;
   provide only:
   - **Proposed slug** *(provisional — verified against reserved names in
     `write-skill`)*
   - **1-line job & nearest sibling boundary**
   - **Observed evidence & failure mode prevented** (plus `provisional` tag if
     single-execution)
   - **Deterministic script candidate?** (`yes` + what it checks / `no`)
5. **Order & hand off.** Present the `Create`, `Extend`, and `Repo rule`
   buckets concisely. For > 5 surviving candidates, rank via
   [`prioritize-ice`](../prioritize-ice/SKILL.md) using the user's goal and
   capacity (or mark ordering provisional if unavailable). Route approved
   `Create` and `Extend` items to [`write-skill`](../write-skill/SKILL.md) and
   approved `Repo rule` items to [`write-docs`](../write-docs/SKILL.md).
   - **Done when:** available sources and existing-skill overlap coverage are
     recorded, every candidate has evidence and a 4-way disposition, surviving
     proposals include handoff stubs, and zero files were created unasked.

## Council pack

Use with [`council`](../council/SKILL.md) to stress-test a batch of skill
proposals before expanding a catalog (default action mode is **`review-only`**
— never author skills without explicit user approval).

- **Mode:** `critique` (`review-only` default)
- **Artifact & gates:** sanitized candidate proposals (neutral evidence IDs if
  locators are sensitive) plus the available catalog's `name` + `description`
  list. Gate: every proposal cites concrete observed evidence (no wish-list
  inventions).
- **Rubric:** recurrence & evidence strength, catalog non-overlap, disposition
  accuracy (skill vs. extend vs. `AGENTS.md` vs. skip), boundary clarity, and
  ROI/maintenance ratio.
- **Perspectives:**
  1. **Recurrence & Signal Skeptic** — Rejects one-offs, speculative future
     workflows, single-task friction mislabeled as cross-session recurrence,
     and repo-local rules disguised as reusable skills.
  2. **Catalog Overlap & Boundary Auditor** — Checks proposals against existing
     skills' descriptions and converts near-duplicates into targeted `Extend
     existing skill` edits.
  3. **Workflow & Leverage Designer** — Sharpens surviving proposals: flags
     deterministic script opportunities, verification gaps, and missing sibling
     exclusions.
- **Fix handoffs *(proposed; execute only on user approval)*:** refine the
  shortlist with `suggest-skill`, rank large sets with
  [`prioritize-ice`](../prioritize-ice/SKILL.md), author approved creates/
  extensions via [`write-skill`](../write-skill/SKILL.md), and route repo rules
  to [`write-docs`](../write-docs/SKILL.md).
