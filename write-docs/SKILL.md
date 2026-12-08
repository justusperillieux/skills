---
name: write-docs
description: >-
  Write, edit, trim, or audit project documentation (READMEs, architecture
  guides, runbooks, AGENTS.md/CLAUDE.md repo guides, and doc trees) as a
  glossary of principles and pointers, never a mirror of the code. Use when
  creating or revising a README, trimming narrative/changelog or
  code-discoverable rosters out of docs, deduplicating overlapping docs, wiring
  a hub-to-leaf doc tree, or auditing repo documentation for drift and clarity.
  For multi-model or multi-perspective doc audits, start with council instead.
  Not for pre-code technical RFCs/design docs for upcoming changes (use
  rfc-design) or authoring, editing, trimming, or auditing agent skills
  (SKILL.md trees — use write-skill instead).
---

# Write Docs

A doc is a **glossary**: it names the moving parts, explains *why* each exists,
and carries principles a reader cannot derive by grepping. Code is the source
of truth for *what exists right now* — docs must never race it. Before keeping
any line, ask: **could the reader get this faster and more reliably by reading
the code?** If yes, point at the code instead of copying it.

## Keep vs. shed

**Keep** — things a reader cannot grep their way to:
- **The WHY:** why a component exists, the principle behind a boundary, the
  taxonomy file names do not reveal.
- **Non-obvious discoveries:** platform quirks, hidden contracts shared by two
  modules, "if you remove this, X breaks because Y."
- **Pointers & ownership rules:** where things live, what *kind* of thing
  belongs there, and the rule for adding a new one.

**Shed** — things code or git history already owns (copies only rot):
- **Exact rosters:** exhaustive file lists, helper lists, flag matrices, class
  IDs, or scenario tables duplicating source registries.
- **Narrative & changelog:** "we renamed X", "previously this used Y", what was
  tried and abandoned.
- **Volatile literals:** exact counts, current constants, line numbers, or
  prose restating obvious code.

## Core principles

- **Point, don't transcribe.** Prefer a folder over a file, and a canonical
  source registry over a copied list. One concrete touchstone is fine; a full
  inventory is a smell.
- **One home per fact.** Every fact lives in one canonical doc; other docs link
  to it. When two docs explain the same thing, pick the hub and replace the
  duplicate with a link.
- **Link the tree downward.** Navigation flows down from root README → area
  docs → module docs. Link upward or sideways *only* to reuse a fact owned
  there — never add rote "part of X" back-links.

## Workflow

0. **Select scope and mode.**
   - **Scope:** targeted doc (+ its immediate parent hub and child links) for a
     single-doc task, or the full doc tree from root README for a repo-wide
     audit.
   - **Mode:** `create/edit` (write or trim files) vs. `audit-only` (report
     findings with `file:line` citations and concrete fixes without editing).
1. **Verify against live code.** Check every stated path, command, flag,
   default, and behavioral claim in scope against the repository.
2. **Apply Keep vs. shed** *(or create & place if authoring a new doc)*.
   - When creating a new doc, place it in its natural area folder and link it
     downward from its parent hub (up to the root README).
   - When revising or trimming, cut code-discoverable rosters, changelogs,
     duplicated explanations, and stale references.
3. **Tighten surviving prose.** Read cold with zero conversation history. Every
   surviving sentence must carry a principle, a why, or a pointer; turn
   restatements into links.
4. **Verify links and commands.** Confirm every relative link in scope resolves
   and run any documented setup/check commands where safe and feasible. Done
   when every claim matches code, links resolve, and no duplicated facts remain.

## Council pack

Use with [`council`](../council/SKILL.md) to audit a repository's documentation
tree or a major guide.

- **Mode:** `both`
- **Artifact & gates:** root README, target doc tree, and the code/CLI surfaces
  they describe. Gate: all relative Markdown links resolve and documented
  verification commands succeed.
- **Reference & anchor:** *(for `hill-climb`)* compare against a clean
  reference README/docs set (or note `none (unanchored)`). `10` = zero drift,
  effortless cold-start orientation, crisp principles + pointers; `7` = accurate
  but wordy or partially duplicative; `5` = stale sections or rotting rosters;
  `<5` = misleading commands or broken navigation.
- **Rubric:** accuracy vs. code, signal-to-noise (glossary vs. transcription),
  cold-start navigability, one-home-per-fact deduplication, and actionable
  quick-start/commands.
- **Perspectives:**
  1. **Cold-Start Newcomer** — Reads from the root README with zero context.
     Flags jargon, missing entry points, broken onboarding commands, and dead
     ends in the link tree.
  2. **Maintainer / Rot Hunter** — Flags anything that races code (rosters,
     constants, changelogs, duplicated facts across files) and demands pointers
     instead of transcriptions.
  3. **Accuracy Verifier** — Cross-checks every stated path, command, flag,
     default, and architectural claim directly against the live codebase.
- **Fix handoffs:** apply doc edits directly with `write-docs`; if docs expose
  a genuine code/API naming defect, hand off to
  [`refactor-scratch`](../refactor-scratch/SKILL.md).

## Provenance

Adapted from [`dzhng/skills`](https://github.com/dzhng/skills/tree/main/skills/engineering/write-docs)
at `50d0752` (MIT, see [`LICENSE`](LICENSE)) via [`rusenask/skills`](https://github.com/rusenask/skills/tree/b3954ae/write-docs)
at `b3954ae`. Added explicit scope/mode branching (create, edit, audit-only),
command verification, and a `Council pack`.
