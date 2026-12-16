---
name: threat-modeling
description: >-
  Create, update, or review threat models and security boundary diagrams for
  infrastructure, virtualization, APIs, and services. Use for intended access,
  tenant isolation, control enforcement, customer impact, and blast radius
  across layers. Produces top-down Mermaid diagrams with evidence and failure
  consequences. Route security findings to security-audit, IaC and rollout
  design to infra-design, and assume-breach pre-mortems to red-team.
---

# Threat Modeling

Start with what customers are entitled to control and who can be harmed.
For every material boundary show the intended access rule, the technical
control and its evidence, and what changes if it fails. Give shared authority
and customer impact more weight than the novelty of a failure.

## Mode

- **Create or update** using the [model template](templates/threat-model.md).
  Honor the requested scope, destination and format. When the user names
  specific boundaries, mention adjacent systems only to explain those
  boundaries. Preserve recorded risk decisions and existing references.
  Link a supplied overview where it lives. Use descriptive names instead
  of adding numbered IDs.
- **Review read-only** when checking a model or supporting an audit. Compare
  scoped claims with the rules below and suggest corrections inline by
  section or existing reference. Skip the full template and leave files intact.

## Workflow

1. **Establish scope.** Read the supplied architecture, existing model,
   project guidance and relevant design, implementation and deployment
   evidence. Record the revision or date, environment and limits of coverage.
   Resolve naming differences and qualify conflicting evidence. Use verified
   technology names in the model. Keep source paths, exact code citations and
   internal identifiers out of the narrative unless requested. Point to
   sanitized architecture, policy or operational evidence for key claims.
2. **Define ownership and starting authority.** Identify the customer unit,
   organization, team or project, user, workload and current assignment as
   applicable. Include service identities and operators. Describe what each
   can already do. Separate billing tiers from authorization and contractual
   isolation guarantees. State assumptions when the customer unit is unclear.
3. **Trace each material boundary.** Follow real requests, data, delegated
   authority and resource ownership from entry through release or recovery.
   Include allowed sharing, revocation, retries, management and software
   delivery where they change the trust relationship. For infrastructure and
   virtualization use the [infrastructure prompts](references/infrastructure.md).
   For APIs follow caller identity, object and action checks, downstream
   services, storage and asynchronous work. Split controls that can fail
   independently. Give every layer the same treatment.
4. **Draw the intended policy.** Lead with a short overview, then a top-down
   Mermaid flowchart per boundary. Show named actors, the enforcing component
   or check, allowed resources and prohibited actions. Use labeled edges or
   distinct arrowheads so meaning survives without color. Avoid grouping
   boxes and decision questionnaires by default. Keep one clear diagram for
   a single boundary. Adapt to the user's requested format.
5. **Explain each diagram.**
   - **What it protects** names the resource, permitted actor and action,
     denied actor or operation, and the grant's lifetime or scope.
   - **How it is enforced** names the actual runtime, protocol, identity,
     policy and enforcement point where known. Explain what the mechanism
     checks. Separate the ideal rule from current enforcement. State which
     component the control trusts and what enforces limits independently.
   - **If it fails** identifies the additional authority or harm, the
     affected resources and time window, what remains protected and under
     which assumptions. Distinguish access to a service from permission to
     administer it. Explain what evidence would widen or narrow the scope.
6. **Prioritize and verify.** Apply the impact and evidence rules below to
   every boundary and detailed scenario. Use [STRIDE](https://learn.microsoft.com/en-us/azure/security/develop/threat-modeling-tool-threats#stride-model)
   as a coverage check. Put detailed scenarios, mitigations, verification
   criteria and residual risks under their boundary, using expandable
   sections when supported. Include owners when known. Record acceptance
   only with the owner's decision.

## Customer impact and blast radius

- Review unauthorized cross-customer access and control of shared management
  services first. One customer's private record can justify urgent action.
  A powerful shared grant may put many customers at risk before harm is
  confirmed. Also account for unauthorized harm within one customer,
  service disruption, shifted costs and broken isolation commitments.
- Treat self-inflicted loss as low isolation concern only when the actor
  controls the resource, stays within authorized and paid limits, and
  imposes no harm on others. A platform damaging one customer's data or a
  stranger controlling one workload is a different outcome.
- For **every boundary and scenario**, use the template's four-column impact
  table. Separate the current workload, other workloads of the same customer,
  other customers, and shared infrastructure or management. State which
  dependency extends harm or why it stays contained. For short outputs keep
  the four labels and shorten each entry. Adapt scopes to the system's real
  principals and resources. Avoid inventing tenants for single-user systems.
- Separate potential exposure from confirmed harm. Count affected identities,
  resources, customers and duration when known. Trace downstream consumers
  and later reuse. Distinguish reads, changes, execution, downtime and cost.
  Label unknowns and give the evidence needed. Follow project severity policy
  for demonstrated findings. Hypothetical impact alone earns no incident rating.

## Evidence and completion

Use **planned** for intent and **defined** for controls present in source or
configuration. For each environment report **enforced** only with evidence of
prevention, **audit-only** for detection alone, **absent** for a verified gap
and **unverified** otherwise. Scope partial observations to their sample,
release and environment. A successful allowed request does not prove denial.
Use authorized, sanitized evidence. Redact secrets and customer data.

Check that every allowed and denied outcome in the diagrams agrees with the
text and that each material boundary has the three explanations, impact by
scope and a way to verify the control. Render Mermaid when a validator is
available. For a review, stop when each scoped claim has evidence or a named
gap. For a new model without a destination, return a narrow model inline or
use the repository convention for a repository-wide model, falling back to
`docs/security/threat-model.md`. Revisit when authority or deployment changes.

## Council pack

Run in one session by default. For a requested independent panel, use
`council` when installed.

- **Mode** `critique` with `review-only` action mode.
- **Artifact & gates** Freeze the model, diagrams and sanitized evidence.
  Check that diagram permissions match the text and each control has a
  verification criterion.
- **Rubric** Realistic starting authority, technical accuracy, evidence
  quality, customer consequences and independent containment.
- **Perspectives**
  1. **Architecture reviewer** compares named flows and enforcement points
     with the scoped design and configuration.
  2. **Isolation reviewer** checks ownership, affected populations and
     independent controls across boundaries.
  3. **Controls reviewer** checks deployment claims, residual risk and
     verification evidence.
- **Fix handoff** Correct the model against evidence. Use `security-audit`
  for a requested assessment of specific findings.

## Provenance

OpenAI's [threat-model skill](https://github.com/openai/codex-security/blob/42c465671c5300722abd270dc343bd3152072fd4/plugins/codex-security/skills/threat-model/SKILL.md)
and [modeling reference](https://github.com/openai/codex-security/blob/42c465671c5300722abd270dc343bd3152072fd4/plugins/codex-security/references/threat-model.md)
informed how this skill selects a baseline and verifies claims against sources.

The goal and control-status structure draws on Bitwarden's security definitions.
The deployment assumptions and review priorities follow OpenAI's repository
threat model guide. [Bitwarden threat-modeling skill](https://github.com/bitwarden/ai-plugins/blob/b97e083ab3f6838427ee70739fe8fdc72bbd3e73/plugins/bitwarden-security-engineer/skills/threat-modeling/SKILL.md),
[OpenAI repository threat model guide](https://learn.chatgpt.com/docs/security/threat-model)
