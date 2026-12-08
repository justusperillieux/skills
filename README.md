<img src="assets/icon.svg" width="64" height="64" alt="">

# skills

Reusable agent skills for common workflows, portable across coding agents.

| Skill | What it does |
|-------|--------------|
| [`write-skill`](./write-skill) | Author, review, or refine a reusable agent skill (`SKILL.md` + optional scripts, references, and templates) following progressive disclosure and validation conventions. |

Each skill is a self-contained top-level directory with a `SKILL.md` entry point,
plus any `references/`, `scripts/`, or `templates/` it genuinely needs.

## Install

- **Claude Code / symlink-based agents** discover one skill per
  `<skills-dir>/<name>/SKILL.md`. Run [`scripts/install`](scripts/install) after
  cloning and after pulling updates:

  ```sh
  scripts/install                                  # ~/.claude/skills (default)
  scripts/install ~/.claude/skills ~/.agents/skills
  scripts/install --dry-run                        # preview without changes
  ```

- **Directory-based agents** (e.g. OpenCode) can point their skill search paths
  directly at this repository root once.

## Adding a skill

Use [`write-skill`](write-skill/SKILL.md) to author a new skill, add it to the
table above, and run:

```sh
node scripts/check-skills.mjs
```

The checker verifies frontmatter (`name` matches directory, valid slug,
`description` within 1024 characters, no reserved-name collisions), README
indexing, and every relative Markdown link. Skills adapted from external sources
keep the upstream `LICENSE` beside them and a `Provenance` section stating what
changed.
