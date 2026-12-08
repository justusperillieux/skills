# Skill Authoring Patterns

Reference material for [`write-skill`](../SKILL.md). Read the section that
matches the problem in front of you.

## 1. Writing `description` fields that trigger accurately

Agents only see `name` and `description` until they decide to load `SKILL.md`.
Weak descriptions fail in two directions: too vague (never triggered) or too
broad (triggered on unrelated tasks).

| Quality | Example | Why it works or fails |
|---------|---------|-----------------------|
| Bad | `Helps you review pull requests and improve code quality.` | Too vague; collides with general review prompts; no concrete triggers or boundaries. |
| Good | `Audit a git diff against hygiene and design rules — naming, stale references, guards, comments, test boundaries, and API scope. Use after completing implementation work, before committing, or when asked for a quality/hygiene review. Not a bug hunt; pair with a correctness review.` | Names concrete scope, trigger moments, and an explicit non-goal. |
| Bad | `A skill for running experiments with parameters.` | Missing when to activate and what artifact it produces. |
| Good | `Run fast, progressive experiments to map tunable parameters and their effects. Use when optimizing code, prompts, or configs against a fixed benchmark, or when an optimization run needs a hypothesis queue, matched comparisons, and a durable parameter-effect map.` | Clear output, clear triggers, distinct from casual debugging. |

**Checklist for a `description`:**
- States **what** it produces or enforces in the first sentence.
- Names **when** to use it (lifecycle points, user intents, file types).
- Calls out **what it is not** whenever an adjacent skill or general workflow
  could be confused with it.
- Contains no markdown formatting or filler ("This skill is designed to...").

## 2. Common skill archetypes

Match the structure of `SKILL.md` to the kind of work:

1. **Procedure / Runbook** (e.g. `write-skill`, release checklists, migrations)
   - Numbered workflow with explicit preconditions, branches, and a "done when"
     gate.
   - Best when skipping or reordering a step causes failures.

2. **Rubric / Audit** (e.g. `diff-review`, `write-docs`)
   - Short governing principle up front, followed by numbered rules with
     concrete **Good / Bad** pairs and a required output format (e.g., cite
     file/line, group by category, end with a clean/not-clean verdict).
   - Push stack-specific rules into `references/<stack>.md`.

3. **Script-backed tool** (e.g. `ratchet-files`, screenshot/benchmark loops)
   - Deterministic logic lives in `scripts/` (self-documenting via `--help`,
     verified by `scripts/selftest`).
   - `SKILL.md` stays short and focuses on interpreting output, making judgment
     calls, and verifying results.

4. **Thin orchestrator** (e.g. `closeout-review`)
   - Sequences sibling skills (`../other-skill/SKILL.md`), owns only the
     execution order, loop-back rules, and combined verdict.
   - Never duplicates rules owned by the child skills.

## 3. Directory anatomy & frontmatter

```text
<skill-name>/
├── SKILL.md           # Required: frontmatter + concise operating instructions
├── references/        # Optional: deep/stack-specific docs loaded on demand
├── scripts/           # Optional: deterministic CLI helpers + selftest
├── templates/         # Optional: starter files copied/filled during execution
└── LICENSE            # Required only when adapted from an external source
```

### Frontmatter fields

- `name` *(required)*: matches directory name; `^[a-z0-9]+(-[a-z0-9]+)*$`; max
  64 chars.
- `description` *(required)*: routing summary; max 1024 chars. Use YAML folded
  scalars (`>-`) for readability when spanning multiple lines.
- Optional harness-specific fields (e.g. `allowed-tools` in Claude Code): use
  sparingly and only when restricting tools improves safety (such as a strictly
  read-only reviewer). Do not depend on proprietary fields for correctness
  across other harnesses.

## 4. Edit-pass checklist

Before finishing a skill, verify every item:

- [ ] **Trigger test passed:** 3 positive prompts clearly match `description`;
      2 near-miss prompts clearly do not.
- [ ] **No basics lectured:** removed advice any strong model follows by
      default.
- [ ] **No duplicated rules:** every fact lives in one file; `SKILL.md` links
      with a clear "read when..." condition.
- [ ] **Explicit done criteria:** the agent knows exactly what to verify and
      when to stop.
- [ ] **Portable:** no machine-specific paths, no unguarded harness assumptions.
- [ ] **Provenance recorded:** external adaptations include `LICENSE` and
      `## Provenance`.
- [ ] **Validator green:** `node scripts/check-skills.mjs` reports `0 problem(s)`.
