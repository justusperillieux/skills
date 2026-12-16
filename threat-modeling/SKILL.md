---
name: threat-modeling
description: >-
  Create, update, or review evidence-backed threat models for infrastructure,
  virtualization, APIs, and services. Use to document security goals, trust
  boundaries, or security data-flow diagrams for cloud identities, network
  segmentation, guest and host isolation, or API authorization and data access.
  Prefer Mermaid when helpful. For code or architecture security findings use
  security-audit, for IaC design and rollouts use infra-design, and for
  assume-breach pre-mortems use red-team.
---

# Threat Modeling

Model how infrastructure and virtualized workloads protect identities, data,
and privileged operations. Use the same workflow for a standalone API or
service. Cite the available evidence and give each security goal a way to
verify it.

## Mode

- **Create or update** the requested model. When revising, keep stable IDs and
  recorded risk decisions and update claims using current evidence.
- **Review read-only** when checking an existing model or supporting an
  audit. Limit the workflow to the claims and boundaries in scope.

## Workflow

1. **Establish scope and baseline.** Record the deployment or design under
   review, its revision, environments, and affected components. Include
   infrastructure scope such as accounts, clusters, or hosts when applicable.
   Start with the supplied model or the project's documented baseline, which
   may live under `docs/security/` or in its repository security guidance.
   Review relevant `AGENTS.md`, `SECURITY.md`, architecture docs, and
   implementation. Check claims against the scoped revision and effective
   config. If an audit lacks a baseline, sketch only the affected flows inline.
2. **Map security-relevant flows.** Follow representative requests, data and
   credentials, and privileged operations through the real entry points.
   For each boundary give both components, the actor and input or delegation,
   the asset or operation, the enforcing control, and evidence. Record what
   the actor already controls and what further authority would cause harm.
   Include the relevant management, workload, and build and release paths.
   - For infrastructure and virtualization, follow cloud identities, network
     segments, host isolation, and provisioning or recovery paths. Use the
     [infrastructure prompts](references/infrastructure.md) that fit the deployment.
   - For APIs and services, follow representative requests through caller
     authentication, object-level authorization, downstream services, and
     sensitive storage. Include background jobs, callbacks, or alternate entry
     points when they cross those boundaries.
3. **Show the boundaries.** Prefer a Mermaid `flowchart` when flows cross
   multiple trust zones or identity changes are hard to follow. Use subgraphs
   for trust zones and label the edges with boundary IDs and the data or
   authority crossing them. Tie those IDs to the evidence in the model. Mark
   proposed flows when relevant. The boundary table is sufficient for a
   simple flow.
4. **State goals, threats, and status.** Write testable goals covering the
   most important assets and attach the controls that enforce each goal. For
   each credible threat record the actor's starting capability, affected
   boundary, condition, impact, mitigation, and residual risk. Rank by
   exposure and impact and give a short rationale. Use [STRIDE](https://learn.microsoft.com/en-us/azure/security/develop/threat-modeling-tool-threats#stride-model)
   to check for blind spots. Label open prerequisites as hypotheses and give
   a way to resolve them. Record design and deployment separately.
   - For design and implementation, use `planned` for intent or `defined`
     for a control present in source or configuration. Cite relevant tests.
   - For each target environment, use `enforced` for verified prevention,
     `audit-only` for detection alone, or `absent` for a verified gap. Use
     only supplied, sanitized evidence such as applied policy or running
     configuration within the authorized scope. Without it, mark deployment
     `unverified`, even when local tests pass.
5. **Deliver by mode.** Cite source locations, design sections, or sanitized
   policy and resource references. Redact credentials and customer data.
   Check any diagram's boundary IDs against the table and validate its syntax
   when a Mermaid validator is available.
   - **Review** ends when each scoped claim has evidence or a named gap.
     Report suggested changes inline against existing IDs where available,
     or state that no changes are needed. Skip the full template.
   - **Create or update** using the [model template](templates/threat-model.md).
     Honor the requested path. Without one, edit an existing model in place
     only for an explicit update. Return a new narrow model inline. For a new
     repository-wide model use the repo convention or `docs/security/threat-model.md`.

A model is complete when every material boundary has evidence or a named
open question and each priority threat has a linked goal, blast radius,
control status, mitigation, and verification action. Record residual risk
and its owner when known. Record acceptance only with the owner's decision.
Revisit the model when exposure, identities, privileged flows, or deployment
controls change. Use `security-audit` when installed to validate specific findings.

## Council pack

The workflow runs in one session. For a requested independent panel, use
`council` when installed.

- **Mode** `critique` with `review-only` action mode.
- **Artifact & gates** Freeze the scope, model, any diagram, and sanitized
  artifacts. Verify any diagram's syntax and boundary IDs, surface assumptions,
  and check that every mitigation maps to a testable goal.
- **Rubric** Boundary accuracy, evidence quality, actor realism, and fit of
  security goals, mitigations, and tests.
- **Perspectives**
  1. **Architecture reviewer** compares actors and flows with real entry
     points and effective configuration.
  2. **Isolation reviewer** checks authority and data at tenant, guest,
     host, and cloud boundaries.
  3. **Controls reviewer** checks control status, residual risk, and the
     proposed verification evidence.
- **Fix handoff** Correct the model with source evidence and route confirmed
  findings to `security-audit`.

## Provenance

Adapted the model selection and source verification workflow from OpenAI's
Codex Security `threat-model` skill and its companion reference. This version
uses ordinary Markdown files and adds an infrastructure checklist and Mermaid
template. [OpenAI threat-model skill](https://github.com/openai/codex-security/blob/42c465671c5300722abd270dc343bd3152072fd4/plugins/codex-security/skills/threat-model/SKILL.md),
[OpenAI modeling reference](https://github.com/openai/codex-security/blob/42c465671c5300722abd270dc343bd3152072fd4/plugins/codex-security/references/threat-model.md),
[Apache-2.0 license](LICENSE)

The goal and control-status structure draws on Bitwarden's security definitions.
The deployment assumptions and review priorities follow OpenAI's repository
threat model guide. [Bitwarden threat-modeling skill](https://github.com/bitwarden/ai-plugins/blob/b97e083ab3f6838427ee70739fe8fdc72bbd3e73/plugins/bitwarden-security-engineer/skills/threat-modeling/SKILL.md),
[OpenAI repository threat model guide](https://learn.chatgpt.com/docs/security/threat-model)
