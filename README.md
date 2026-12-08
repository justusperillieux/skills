<img src="assets/icon.svg" width="64" height="64" alt="">

# skills

Reusable agent skills for common workflows, portable across coding agents.

Most domain skills include a `## Council pack` (rubric, objective gates, and
orthogonal reviewer perspectives) so they work both standalone and composed
with [`council`](./council) across multiple models or isolated sessions.

| Skill | What it does |
|-------|--------------|
| [`write-skill`](./write-skill) | Author, refactor, or audit reusable agent skills. |
| [`council`](./council) | Run multi-model or multi-perspective panels to critique or hill-climb any artifact. |
| [`refactor-scratch`](./refactor-scratch) | Refactor code to the clean shape it would have if designed from scratch today. |
| [`diff-review`](./diff-review) | Single-pass hygiene and design audit of a git diff, PR diff, or file set. |
| [`write-docs`](./write-docs) | Write, trim, and audit project docs as a glossary of principles and pointers. |
| [`review-loop`](./review-loop) | Closeout pass on your own finished change until shape, diff, and docs are clean. |
| [`keep-files-small`](./keep-files-small) | Keep source files within an agent-readable token budget and install a pre-commit/CI ratchet. |
| [`debug-root-cause`](./debug-root-cause) | Reproduce, isolate, and falsify hypotheses to fix root causes with regression tests. |
| [`test-strategy`](./test-strategy) | Design, write, or audit behavior-anchored tests that survive refactoring. |
| [`rfc-design`](./rfc-design) | Write or review concise technical RFCs with honest tradeoffs, contracts, and rollback plans. |
| [`backend-design`](./backend-design) | Audit or hill-climb long-term backend architecture, interfaces, edge cases, and operability. |
| [`sdk-cli-design`](./sdk-cli-design) | Design or audit developer-facing CLIs and SDKs for ergonomics, automation, and stability. |
| [`security-audit`](./security-audit) | Threat-model and audit code, APIs, auth flows, and CI for exploitable vulnerabilities. |
| [`fork-patch-queue`](./fork-patch-queue) | Maintain upstream forks with GNU `quilt` patch series so upstream stays cleanly pullable. |
| [`cloud-infra`](./cloud-infra) | Design, edit, or audit Terraform/OpenTofu stacks and Kubernetes/fleet IaC with plan-first safety. |
| [`networking`](./networking) | Design, configure, audit, or debug cloud, host, and Kubernetes networking — routing, DNS, TLS, load balancing, and policies. |
| [`product-discovery`](./product-discovery) | Frame product problems, research substitutes, map riskiest assumptions, and size validation experiments. |
| [`ux-audit`](./ux-audit) | Audit and improve user flows, IA, onboarding, empty/loading/error states, and accessibility. |
| [`ui-design`](./ui-design) | Audit, style, and polish web/app UI visual craft with Playwright captures and overflow checks. |
| [`video`](./video) | Make motion-graphics videos in code (Remotion) with cue-locked audio, human timing, and verified claims. |

Each skill is a self-contained top-level directory with a `SKILL.md` entry point
plus any `references/`, `scripts/`, or `templates/` it needs. Skills adapted
from external sources carry their upstream `LICENSE` and a `## Provenance`
section inside the skill directory.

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

Follow [`write-skill`](write-skill/SKILL.md), add the skill to the table above,
and run `node scripts/check-skills.mjs` (see
[`scripts/check-skills.mjs`](scripts/check-skills.mjs) for enforced checks).
