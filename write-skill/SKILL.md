---
name: write-skill
description: >-
  Author, refactor, or review a reusable agent skill (SKILL.md plus optional
  references, scripts, and templates). Use when creating a new skill, extracting
  a repeated workflow or correction into a skill, splitting an overgrown
  SKILL.md with progressive disclosure, or auditing an existing skill's
  triggering description, structure, and portability. Do not use for
  project-specific repo rules that belong in AGENTS.md or CLAUDE.md, or for
  general README documentation (use a docs skill instead).
---

# Write Skill

A skill is a **reusable operating procedure** loaded on demand. It exists to
prevent recurring agent failure modes or encode a specialized workflow that
general coding instincts do not cover. Every line competes for context window
budget — if a capable agent already does it reliably without being told, cut it.

Read [`references/patterns.md`](references/patterns.md) when choosing a skill
archetype, tuning a `description` that under- or over-triggers, or checking
frontmatter portability.

## Before writing: does this earn a skill?

Write a skill when the work is **repeatable across projects or sessions** and
involves non-obvious steps, judgment criteria, or deterministic checks.

Do **not** write a skill when:
- The rules only apply to one repository (put those in `AGENTS.md` / `CLAUDE.md`).
- It is a one-off task with no reusable procedure.
- An existing skill already owns the job — extend or refine it instead of
  creating a near-duplicate.

## Workflow

1. **Pin down the job and boundary.**
   - Name the exact recurring task or failure mode the skill fixes.
   - List 3 concrete user prompts that *should* activate it and 2 adjacent
     prompts that *should not* (and name which skill or workflow owns those).
   - Check existing skills in the repo so responsibilities do not overlap.

2. **Choose the name and minimal layout.**
   - Pick a short, lowercase, hyphen-separated slug (prefer verb-noun like
     `write-docs`, `diff-review`, `ratchet-files`; max 64 chars).
   - Confirm the name matches the directory (`<name>/SKILL.md`) and does not
     collide with bundled skills or aliases (checked by
     `scripts/check-skills.mjs`).
   - Start with just `SKILL.md`. Add `references/`, `scripts/`, or `templates/`
     only when they concretely earn their keep — never create empty folders.

3. **Write the `description` first.**
   - Because agents use **progressive disclosure**, `name` and `description` are
     the *only* fields read before activation. Treat `description` as the
     routing contract, not a tagline.
   - Include: (a) what the skill produces or does, (b) concrete trigger
     situations and user phrasings, and (c) explicit exclusions when an adjacent
     skill exists.
   - Keep it direct, third-person or imperative, and well under the 1024-char
     limit (typically 150–450 chars).

4. **Draft `SKILL.md` for execution.**
   - **Opening (2–4 sentences):** state the core mental model or governing rule.
   - **Workflow:** numbered steps with clear inputs, decision branches, and an
     explicit **done / stopping condition**.
   - **Rules & failure modes:** focus on mistakes agents actually make. Use
     terse Good vs. Bad examples wherever a rule could be misread.
   - **Conditional pointers:** when linking to `references/` or `scripts/`,
     state *when* the agent should read or run them so it does not load
     unneeded files eagerly.
   - Aim for roughly 50–250 lines in `SKILL.md`. If it grows past ~300 lines,
     split deep domain detail or stack-specific rules into `references/`.

5. **Prefer scripts over prose for deterministic work.**
   - If a step relies on repeatable validation, parsing, file scanning, or
     scaffolding, put an executable helper in `scripts/` (with `--help` and
     non-zero exit on failure) rather than telling the agent to improvise shell
     pipelines every run.
   - For non-trivial scripts, include a fast `scripts/selftest` and run it.

6. **Pressure-test and trim.**
   - **Trigger test:** read *only* `name` and `description` against your 3
     positive prompts and 2 near-misses from step 1. Tighten the wording until
     every positive match is obvious and every near-miss is excluded.
   - **Cold-start trace:** walk through `SKILL.md` as an agent with zero prior
     conversation context. Verify every required input, edge case, fallback,
     and stopping rule is explicit.
   - **Token cut:** delete generic advice ("write clean code", "be thorough"),
     motivation essays, and anything duplicated between `SKILL.md` and
     `references/`.
   - **Execute:** run every script or command the skill prescribes to confirm
     it works cleanly.

7. **Wire, attribute, and validate.**
   - If the skill is adapted from an external source, place the upstream
     `LICENSE` file in the skill directory and add a `## Provenance` section
     naming the upstream repo/commit and what changed.
   - Add a one-line row for the skill in the repository's root `README.md`.
   - Run the repository validator and dry-run installer (when present):
     ```sh
     node scripts/check-skills.mjs
     scripts/install --dry-run
     ```
   - Done when the validator reports `0 problem(s)`, scripts pass, and every
     relative link resolves.

## Rules

- **One skill, one job.** If a skill needs two unrelated workflows, split it
  into two skills — or add a thin orchestrator skill that sequences them
  without copying their rules.
- **One home per fact.** Never copy rules from `references/` or sibling skills
  into `SKILL.md`. Link to the owner instead.
- **Stay harness-portable.** Write instructions using standard tools and
  relative paths inside the skill directory. Never hardcode absolute machine
  paths (`~/...` or `/Users/...`) inside a skill. If a harness-specific feature
  helps (e.g., a bundled slash command or `allowed-tools`), frame it as
  optional ("where available").
- **Explicit verification beats good intentions.** Every skill that modifies
  files or state must tell the agent how to verify its work before reporting
  done.
- **No silent shadowing.** Never name a skill after a bundled command or alias
  (such as `review`, `code-review`, `init`, `simplify`, `schedule`).
