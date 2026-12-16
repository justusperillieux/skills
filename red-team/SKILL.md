---
name: red-team
description: >-
  Adversarially stress-test an architecture, launch plan, AI/agent or prompt
  pipeline (prompt injection, tool/MCP abuse, agent privilege escalation),
  incentive/pricing model, or security posture by assuming failure or
  compromise has already happened and building concrete multi-step break
  chains, pre-mortem scenarios, and disarming countermeasures. Use when asked
  to red-team, pre-mortem, adversarially test, or try to break a design, plan,
  or agent/tool system. Use threat-modeling for a standalone threat model or
  trust-boundary diagram. For multi-agent / separate-session adversarial panels,
  start with council (seats load red-team as the lens playbook). Not for
  evidence-backed code, PR, architecture, or IAM audits (security-audit), RFC
  completeness/tradeoff reviews (rfc-design), code hygiene (diff-review), or
  active live incidents (incident-response).
---

# Red Team (Adversarial Stress-Testing & Pre-Mortem)

Defensive reviews ask *"did we follow best practices?"* Red-teaming asks
***"how would a motivated adversary — or worst-case reality — break this
anyway?"*** Start from the premise that the system **has already been breached,
gamed, or failed catastrophically**, then work backward to construct concrete
break chains and the cheapest structural countermeasures that neutralize them.

## Mode & hard safety gate

- **Analytical red-team / pre-mortem *(default — strictly read-only)*:**
  inspect code, architecture, RFCs, prompts/tools, launch plans, or
  business/incentive models without running live probes; deliver ranked break
  chains and disarming countermeasures.
- **Authorized defensive sandbox validation *(opt-in only)*:** run benign
  adversarial inputs (e.g., prompt-injection test cases, malformed payloads,
  fault injection) **only** when the user explicitly authorizes: (1) exact
  local/staging target, (2) allowed checks, (3) synthetic data only, (4) live
  connectors, prod credentials, and external egress disabled, and (5) explicit
  budgets and stop conditions. Missing or failed authorization restricts the
  run to **analytical mode only**.
- **Hard safety gate:** never develop working exploits, run unauthorized
  scans, credential attacks, DoS traffic, or destructive probes against
  production or third-party systems. Redact any discovered credentials
  immediately.

## Target Domains & Attack Surfaces

Focus on cross-layer blind spots and adversarial dynamics. Use
[`security-audit`](../security-audit/SKILL.md) to review implementation and
deployment controls and [`threat-modeling`](../threat-modeling/SKILL.md) to
document the baseline boundaries.

- **Cross-layer security chaining:** low-severity flaws chained across
  boundaries (e.g., SSRF → metadata → IAM pivot, cross-tenant cache poisoning,
  webhook replay, race/TOCTOU windows, CI-to-prod pivot).
- **AI / agent / prompt systems:** indirect prompt injection via retrieved
  docs/web/tickets/tool outputs, tool-argument smuggling, privilege escalation
  across MCP/subagent boundaries, data exfiltration via URLs/markdown/logs,
  eval/reward hacking, and unbounded loop/cost amplification.
- **Operational pre-mortem:** correlated failures (zone loss + retry storm,
  thundering herd after cache flush, poison-pill queue loop, broken rollback
  mid-migration, silent corruption discovered weeks later).
- **Product, pricing & incentives:** free-tier/credit farming, quota or
  referral abuse, metric gaming (Goodhart's Law), competitor counter-moves, and
  trust/regulatory blowback.

## Workflow

1. **Define crown jewels, adversary profiles & rules of engagement.** Name the
   top 2–4 catastrophic outcomes, define 2–3 realistic adversary or failure
   profiles with explicit capabilities, and confirm analytical-only vs.
   authorized sandbox boundaries.
2. **Invert every load-bearing assumption.** List explicit and implicit
   assumptions across the applicable Target Domains above and trace what breaks
   if each assumption fails or is deliberately violated.
3. **Construct concrete, labeled break chains (no vague FUD).** For each
   scenario include:
   - **Title & Severity:** `critical` | `high` | `medium` | `low` (map
     `critical` → `high` in `council`'s 3-level template).
   - **Evidence status:** `artifact-supported` (every link cited in frozen
     artifact), `observed (authorized sandbox)`, or `hypothetical` (name exact
     unresolved preconditions).
   - **Adversary / Precondition:** exact access level or failure trigger.
   - **Break Chain:** numbered steps citing exact `file:line`, spec section,
     prompt/tool boundary, or mechanism.
   - **Impact & Detectability:** blast radius and whether current monitoring
     would catch it.
   - **Cheapest Disarming Countermeasure:** minimal structural invariant,
     boundary check, budget cap, or kill switch that breaks the chain.
4. **Rank by realism × blast radius & hand off.** Drop theater that assumes
   pre-existing root/admin unless insider threat is explicitly in scope.
   - **Done when:** crown jewels and adversary profiles are stated, every
     scenario has a labeled step-by-step break chain with citations,
     unresolved preconditions, detectability, and a minimal countermeasure, and
     zero unauthorized probes were run.

## Council pack

Use with [`council`](../council/SKILL.md) to run an independent multi-model
red-team panel (seats are **strictly analytical-only**; default action mode is
**`review-only`** — propose handoffs rather than editing unless the user
explicitly scopes a fix pass).

- **Mode:** `critique` (`review-only` default)
- **Artifact & gates:** target RFC, architecture, code/prompt/tool specs, or
  launch plan plus stated crown jewels and scope. Gate: scope is pinned and
  strictly analytical; parent verifies cited claims against the frozen artifact
  and preserves `hypothetical` uncertainty labels in the final report.
- **Rubric:** realism of attack/failure chains, cross-layer chaining depth,
  non-obvious assumption/incentive coverage, detectability rigor, and
  practicality of countermeasures.
- **Perspectives:**
  1. **External Adversary / Chain Builder** — Chains untrusted inputs,
     indirect prompt/MCP tool injection, cross-boundary pivots, and quota abuse
     from zero or low privilege.
  2. **Pre-Mortem & Blast-Radius Adversary** — Assumes a single dependency,
     credential, migration, or operator fails catastrophically and traces
     cascading failure, silent corruption, and rollback traps.
  3. **Assumption & Incentive Breaker** — Attacks pricing, metric, adoption,
     and governance blind spots — how rational users, competitors, or agents
     game rules or bypass intended controls.
- **Fix handoffs *(proposed; execute only on user approval)*:** code/vuln
  remediation via [`security-audit`](../security-audit/SKILL.md) +
  [`test-strategy`](../test-strategy/SKILL.md), design revisions via
  [`rfc-design`](../rfc-design/SKILL.md), detection gaps via
  [`observability`](../observability/SKILL.md), and infra guardrails via
  [`infra-design`](../infra-design/SKILL.md).
