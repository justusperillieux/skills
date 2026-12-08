---
name: write-skill
description: >-
  Author, refactor, trim, or audit a reusable agent skill (SKILL.md plus
  optional references, scripts, and templates). Use when creating a new skill,
  extracting a named repeated workflow or correction into a skill, wiring a
  skill to work with council, splitting an overgrown SKILL.md with progressive
  disclosure, or auditing an existing skill's triggering description,
  structure, and portability. For multi-agent skill panels, start with council.
  Do not use for surveying sessions or history to decide which skills to create
  (use suggest-skill), project-specific repo rules (AGENTS.md / CLAUDE.md), or
  general project docs (use write-docs).
---

# Write Skill

A skill is a **reusable operating procedure** loaded on demand to prevent
recurring agent failure modes or encode a specialized workflow. Every line
competes for context window budget — if a capable agent already does it
reliably without being told, cut it.

Read [`references/patterns.md`](references/patterns.md) when choosing a skill
archetype, tuning a `description` that under- or over-triggers, designing
orthogonal council perspectives, or checking frontmatter field specs.

## Mode & eligibility

Select the mode before starting:
- **Create:** follow Steps 1–7.
- **Refactor / trim:** inspect the existing skill, skip to Step 3–7 as needed.
- **Audit-only:** run Step 6 checks read-only and report findings with
  `file:line` citations, severity, and concrete fixes (do not edit files).

Do **not** create a new skill when the rules only apply to one repo (put them
in `AGENTS.md` / `CLAUDE.md`) or an existing skill already owns the job
(extend it instead).

## Workflow

1. **Pin down the job and boundary.**
   - Name the recurring task or failure mode the skill fixes.
   - List 3 concrete user prompts that *should* activate it and 2 adjacent
     near-misses that *should not* (naming the sibling skill or workflow that
     owns each near-miss).
   - Check sibling skills so responsibilities do not overlap.

2. **Choose the name and minimal layout.**
   - Pick an intuitive, lowercase, hyphen-separated slug (`<name>/SKILL.md`)
     following the frontmatter spec in [`references/patterns.md`](references/patterns.md).
     Avoid jargon or opaque metaphors.
   - Confirm the name does not shadow a bundled command or alias (when inside a
     skills repo with `scripts/check-skills.mjs`, verify against its reserved
     list).
   - Start with `SKILL.md` alone; add `references/`, `scripts/`, or
     `templates/` only when they concretely earn their keep.

3. **Write the `description` first.**
   - Because agents use progressive disclosure, `name` and `description` are
     the *only* fields read before activation — treat `description` as the
     routing contract.
   - State: (a) what the skill produces or does, (b) concrete trigger moments
     and user phrasings, and (c) explicit exclusions / sibling handoffs.

4. **Draft `SKILL.md` for execution.**
   - **Opening (2–4 sentences):** core mental model or governing rule.
   - **Workflow:** numbered steps with clear inputs, decision branches, and an
     explicit **done / stopping condition**.
   - **Rules & failure modes:** focus on mistakes agents actually make; use
     terse Good vs. Bad examples where a rule could be misread.
   - **Council pack *(when the domain benefits from multi-agent review)*:**
     add a `## Council pack` section (or `references/council.md` if bulky)
     conforming to the canonical schema in [`council`](../council/SKILL.md)
     (invoke skill `council` by name if installed standalone).
   - **Conditional pointers:** when linking to `references/` or `scripts/`,
     state *when* to read or run them so agents do not load them eagerly.
   - Aim for ~50–250 lines in `SKILL.md`; push deep or stack-specific detail
     into `references/`.

5. **Prefer scripts over prose for deterministic work.**
   - Put repeatable validation, parsing, scanning, or scaffolding into an
     executable helper in `scripts/` (with `--help` and non-zero exit on
     failure) plus a fast `scripts/selftest` when non-trivial.

6. **Pressure-test and trim.**
   - **Trigger test:** read *only* `name` and `description` alongside sibling
     descriptions against your positive prompts and near-misses from Step 1.
   - **Cold-start trace:** walk through `SKILL.md` with zero prior context;
     verify inputs, branches, fallbacks, and stopping criteria are explicit.
   - **Token cut:** delete generic advice, motivation essays, and anything
     duplicated across `SKILL.md` and `references/`.
   - **Council pass *(optional — for core or complex skills)*:** run
     [`council`](../council/SKILL.md) in `critique` mode using the pack below.

7. **Wire, attribute, and validate.**
   - If adapted from an external source, keep the upstream `LICENSE` in the
     skill directory and add a `## Provenance` section citing the upstream
     URL/commit and what changed.
   - **In a multi-skill repo that ships root tooling:** add a one-line row to
     the root `README.md` and run `node scripts/check-skills.mjs` (plus
     `scripts/install --dry-run` if present).
   - **Standalone (any other repo):** verify frontmatter slug/length, no
     reserved-name collision, all relative Markdown links resolve, and every
     bundled script/selftest passes.
   - Done when all checks pass with zero broken links or unresolved findings.

## Rules

- **One skill, one job.** Split unrelated workflows into separate skills, or
  add a thin orchestrator that sequences them without copying their rules.
- **One home per fact.** Never copy rules from `references/` or sibling skills
  into `SKILL.md`. Link to the owner instead.
- **Stay harness-portable.** Use standard tools and relative paths inside the
  skill directory; never hardcode absolute machine paths. When referencing a
  sibling skill, name it canonically so it works both in-repo (`../<skill>/SKILL.md`)
  and standalone. Frame harness-specific features (e.g., `allowed-tools` or
  bundled slash commands) as optional.

## Council pack

Use with [`council`](../council/SKILL.md) to audit new or revised skills.

- **Mode:** `critique`
- **Artifact & gates:** the skill directory (`SKILL.md`, `references/`,
  `scripts/`, `templates/`) plus sibling skill frontmatters (and root
  `README.md` row if in a multi-skill repo). Gate: validator (`scripts/check-skills.mjs`
  if present) and any bundled scripts/selftests pass.
- **Rubric:** trigger precision & non-overlap, cold-start executability, signal
  density (token discipline), harness portability, verification rigor, and
  council/sibling composability.
- **Perspectives:**
  1. **Trigger Router** — Reads *only* `name` + `description` alongside sibling
     descriptions. Tests positive and near-miss prompts for under-triggering,
     over-triggering, and sibling collisions.
  2. **Cold-Start Executor** — Follows `SKILL.md` literally with zero prior
     context. Flags missing inputs, ambiguous branches, contradictions, broken
     links, and weak stopping criteria.
  3. **Token & Portability Auditor** — Cuts generic model-basics lectures,
     duplicated facts across files, single-harness assumptions or hardcoded
     paths, and provenance/licensing gaps.
- **Fix handoffs:** apply verified skill edits directly (without re-entering
  Step 6's `council` pass unless running an explicit second round), update
  project docs via [`write-docs`](../write-docs/SKILL.md), and re-run
  validation checks.
