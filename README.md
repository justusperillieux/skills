# skills

Reusable agent skills for common workflows, portable across coding agents.

Most domain skills include a `## Council pack` (rubric, objective gates, and
orthogonal reviewer perspectives) so they work standalone and composed with
[`council`](./council) across multiple model families or isolated sessions.

### Meta & Review

| Skill | What it does |
|-------|--------------|
| [`write-skill`](./write-skill) | Author, refactor, or audit reusable agent skills. |
| [`suggest-skill`](./suggest-skill) | Mine repeatable workflows and recurring corrections to propose high-value new skills or upgrades. |
| [`council`](./council) | Run multi-model or multi-perspective panels to critique or hill-climb any artifact. |
| [`red-team`](./red-team) | Adversarially stress-test designs, AI/agent systems, launches, and security boundaries with break chains. |
| [`review-loop`](./review-loop) | Closeout pass on your own finished code change until shape, diff, and docs are clean. |
| [`diff-review`](./diff-review) | Single-pass hygiene and design audit of a git diff, PR diff, or file set. |
| [`refactor-scratch`](./refactor-scratch) | Refactor code to the clean shape it would have if designed from scratch today. |
| [`write-docs`](./write-docs) | Write, trim, and audit project docs as a glossary of principles and pointers. |

### Engineering & Architecture

| Skill | What it does |
|-------|--------------|
| [`keep-files-small`](./keep-files-small) | Keep source files within an agent-readable token budget and install a pre-commit/CI ratchet. |
| [`debug-root-cause`](./debug-root-cause) | Reproduce, isolate, and falsify hypotheses to fix root causes with regression tests. |
| [`test-strategy`](./test-strategy) | Design, write, or audit behavior-anchored tests that survive refactoring. |
| [`rfc-design`](./rfc-design) | Write or review concise technical RFCs with honest tradeoffs, contracts, and rollback plans. |
| [`backend-design`](./backend-design) | Audit or hill-climb long-term backend architecture, interfaces, edge cases, and operability. |
| [`data-migrations`](./data-migrations) | Design, write, or audit zero-downtime SQL schema migrations, backfills, and query plans. |
| [`sdk-cli-design`](./sdk-cli-design) | Design or audit developer-facing CLIs and SDKs for ergonomics, automation, and stability. |
| [`security-audit`](./security-audit) | Review code, security architecture, and deployment controls with evidence-backed findings. |
| [`fork-patch-queue`](./fork-patch-queue) | Maintain upstream forks with GNU `quilt` patch series so upstream stays cleanly pullable. |

### Infrastructure, Networking & Operations

| Skill | What it does |
|-------|--------------|
| [`infra-design`](./infra-design) | Design, edit, or audit Terraform/OpenTofu stacks and Kubernetes/fleet IaC with plan-first safety. |
| [`threat-modeling`](./threat-modeling) | Map the system architecture, then derive security boundaries, enforcement and customer impact in the requested format. |
| [`networking`](./networking) | Design, configure, audit, or debug cloud, host, and Kubernetes networking — routing, DNS, TLS, load balancing, and policies. |
| [`ci-pipelines`](./ci-pipelines) | Design, harden, speed up, or audit CI/CD workflows (GitHub Actions, GitLab CI, Buildkite), pinning, caching, and releases. |
| [`observability`](./observability) | Design, instrument, or audit SLIs/SLOs, structured logs, Prometheus/OTel metrics & traces, cardinality, and alerting. |
| [`incident-response`](./incident-response) | Run mitigation-first live incident triage, crisp status comms, and blameless postmortems. |

### Product, Design, Media & Research

| Skill | What it does |
|-------|--------------|
| [`product-discovery`](./product-discovery) | Frame product problems, research substitutes, map riskiest assumptions, and size validation experiments. |
| [`prioritize-ice`](./prioritize-ice) | Rank backlogs, roadmaps, and initiatives with calibrated, evidence-backed ICE scoring. |
| [`ux-audit`](./ux-audit) | Audit and improve user flows, IA, onboarding, empty/loading/error states, and WCAG accessibility. |
| [`ui-design`](./ui-design) | Audit, style, and polish web/app UI visual craft with Playwright captures and overflow checks. |
| [`video`](./video) | Make motion-graphics videos in code (Remotion) with cue-locked audio, human timing, and verified claims. |
| [`auto-research`](./auto-research) | Run hypothesis-driven benchmark experiments with matched comparisons and a parameter-effect map. |

### Language Overlays (`lang-*`)

Compact, high-signal toolchain defaults and non-obvious footguns (no
`Council pack` — load standalone while coding or layer onto `diff-review`,
`review-loop`, `council`, and domain skills):

| Skill | Focus |
|-------|-------|
| [`lang-python`](./lang-python) | `uv`, `ruff`, `ty`/`pyright`, `pytest`, typing, `asyncio`, and subprocess/encoding footguns. |
| [`lang-go`](./lang-go) | Concurrency, `context`, `net/http`, error wrapping, slice aliasing, `-race` testing, package layout, and dependency choices. |
| [`lang-typescript`](./lang-typescript) | Strict TS, boundary schema validation, discriminated unions, `fetch`/`AbortSignal`, and ESM. |
| [`lang-shell`](./lang-shell) | Defensive Bash/POSIX quoting, `set -euo pipefail` traps, GNU/BSD portability, and `shellcheck`. |
| [`lang-rust`](./lang-rust) | Error boundaries, async Tokio/mutex traps, `unsafe` invariants, checked casts, `clippy`, and crate/workspace layout. |
| [`lang-swift`](./lang-swift) | Swift 6 strict concurrency, actor reentrancy, SwiftUI state ownership, and lifecycle cancellation. |
| [`lang-terraform-helm`](./lang-terraform-helm) | HCL (`for_each`, validation, `lifecycle`) and Helm Go-template (`nindent`, falsy defaults, `lookup`). |

Each skill is a self-contained top-level directory with a `SKILL.md` entry point
plus any `references/`, `scripts/`, or `templates/` it needs. Skills adapted
from external sources carry their upstream `LICENSE` and a `## Provenance`
section inside the skill directory.

## Install

- **Symlink-based agents (Claude Code, Codex, Antigravity, `~/.agents`)**
  discover one skill per `<skills-dir>/<name>/SKILL.md`. Run
  [`scripts/install`](scripts/install) after cloning and after pulling updates:

  ```sh
  scripts/install                                  # auto-detect existing agent dirs
  scripts/install --dry-run                        # preview without changes
  scripts/install ~/.claude/skills ~/.agents/skills
  ```

  With no arguments (and no `SKILLS_DIR` override), it automatically links into
  every detected agent home (`~/.claude/skills`, `~/.codex/skills`,
  `~/.agents/skills`, `~/.gemini/config/skills`), falling back to
  `~/.claude/skills` if none exist yet.

- **Directory-based agents** (e.g. OpenCode) can point their skill search paths
  directly at this repository root once.

## Adding a skill

Follow [`write-skill`](write-skill/SKILL.md), add the skill to the matching
section above, and run `node scripts/check-skills.mjs` (see
[`scripts/check-skills.mjs`](scripts/check-skills.mjs) for enforced checks).
