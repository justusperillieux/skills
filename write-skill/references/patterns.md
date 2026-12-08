# Skill Authoring Patterns

Reference material for [`write-skill`](../SKILL.md). Read only the section that
matches the problem in front of you.

## 1. Good vs. bad `description` examples

| Quality | Example | Why it works or fails |
|---------|---------|-----------------------|
| Bad | `Helps you review pull requests and improve code quality.` | Too vague; collides with bug hunts and general review prompts; no triggers or boundaries. |
| Good | `Single-pass hygiene and design audit of a git diff, PR diff, or specified files — naming, stale refs, guards, comments, boundaries, and test decoupling. Use when asked for a targeted quality/hygiene check without structural refactoring or doc updates. Do not use for bug hunting or correctness-only PR reviews.` | Concrete artifact, clear trigger, explicit non-goals. |
| Bad | `A skill for running experiments with parameters.` | Missing when to activate and what artifact it produces. |
| Good | `Run fast, progressive experiments to map tunable parameters and their effects. Use when optimizing code, prompts, or configs against a fixed benchmark, or when an optimization run needs a hypothesis queue, matched comparisons, and a durable parameter-effect map.` | Clear output, clear triggers, distinct from casual debugging. |

Avoid markdown syntax or filler ("This skill is designed to...") inside
`description`.

## 2. Common skill archetypes

1. **Procedure / Runbook** (e.g. `write-skill`, release checklists, migrations)
   - Numbered workflow with explicit preconditions, branches, and a "done when"
     gate. Best when skipping or reordering a step causes failures.
2. **Rubric / Audit** (e.g. `diff-review`, `write-docs`)
   - Short governing principle up front, followed by numbered rules with
     concrete **Good / Bad** pairs and a required verdict format. Push
     stack-specific detail into `references/` or language overlay skills.
3. **Script-backed tool** (e.g. file-size checks, screenshot/snapshot loops)
   - Deterministic logic lives in `scripts/` (`--help`, non-zero exit,
     `scripts/selftest`). `SKILL.md` focuses on interpreting output and making
     judgment calls.
4. **Thin orchestrator** (e.g. `review-loop`, `council`)
   - Sequences sibling skills, owns only execution order, loop-back rules, and
     the combined verdict. Never duplicates rules owned by child skills.

## 3. Designing orthogonal `Council pack` perspectives

Make perspectives genuinely orthogonal so even a single model in isolated
sessions surfaces distinct issues:

- **Bad:** `Reviewer 1`, `Reviewer 2`, `Reviewer 3` (identical prompt =
  correlated blind spots).
- **Bad:** `Senior Engineer`, `Staff Engineer`, `Principal Engineer` (same lens
  under different titles).
- **Good:** roles with **competing priorities** — e.g., `Cold-Start Newcomer`
  (can I follow this blind?) vs. `Rot Hunter` (will this drift from code?) vs.
  `Accuracy Verifier` (does every claim match the live repo?).
- Keep each perspective to 1–2 lines: role, what it optimizes for, and the
  failure mode it hunts.

## 4. Directory anatomy & frontmatter spec

```text
<skill-name>/
├── SKILL.md           # Required: frontmatter + concise operating instructions
├── references/        # Optional: deep/stack-specific docs loaded on demand
├── scripts/           # Optional: deterministic CLI helpers + selftest
├── templates/         # Optional: starter files copied/filled during execution
└── LICENSE            # Required only when adapted from an external source
```

- `name` *(required)*: matches directory name; `^[a-z0-9]+(-[a-z0-9]+)*$`; max
  64 chars; must not shadow a bundled command or alias.
- `description` *(required)*: routing summary; max 1024 chars (typically
  150–450 chars); use YAML folded scalars (`>-`) when spanning lines.
- Optional harness-specific fields (e.g. `allowed-tools` in Claude Code): use
  sparingly and never rely on them for correctness in other harnesses.
