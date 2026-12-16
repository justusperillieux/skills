---
name: security-audit
description: >-
  Review code or architecture for evidence-backed security findings, coverage
  gaps, and fixes. Use for security reviews of PRs, APIs, auth, tenant
  isolation, VM and host boundaries, containers, cloud IAM, Kubernetes, or IaC,
  including end-to-end pre-launch reviews. Use threat-modeling to create or
  review a threat model or security data-flow diagram. Route general PR review
  to diff-review, service design to backend-design, network design or debugging
  to networking, rollouts to infra-design, CI-only hardening to ci-pipelines,
  and assume-breach pre-mortems or AI agent stress tests to red-team.
---

# Security Audit

Review the controls that protect a named asset or privileged action. Ground
findings in the code, design, and effective deployment available for review.
Review read-only by default. Make remediation edits when the task calls for them.

## Workflow

1. **Pin scope and choose a review.** Record the repository, target revision
   or working tree, paths, target environments, and any exclusions. For a PR
   pin its base and head, review the changes from their merge base to head,
   and inspect relevant surrounding controls. For a design use the supplied
   revision and identify deployed and proposed pieces.
   Choose code analysis, architecture review, or comprehensive review in
   [review modes](references/review-modes.md).
2. **Start with the security model.** Read applicable `SECURITY.md`, design
   docs, and the supplied or repository threat model. Check its environment
   and assumptions against the boundaries affected at the target revision.
   When the model is missing, incomplete, or stale for the change, sketch
   the affected actors, assets, boundaries, and control gaps inline. For an
   architecture or comprehensive review that needs more context, load
   `threat-modeling` when available. Keep the model or delta in the report.
   Reuse valid IDs and label new boundaries and testable goals so findings
   can refer to them. Save a model only for a requested documentation edit.
   For cloud infrastructure,
   multi-tenant compute, or virtualization, use the infrastructure prompts
   in `threat-modeling` if installed. Otherwise summarize the supplied
   evidence for guest and host isolation, virtual machine monitor privileges,
   cloud identity scope, cluster admission and network policies, and access
   to infrastructure plans and state as applicable.
3. **Verify each candidate against the control.** Follow the input or
   delegated authority from its origin to the sensitive operation. Check
   callers, middleware, identities, policy conditions and applicable denies,
   and the config that determines which path runs. Check for evidence that
   the control already holds. Use source, rendered config, and tests that
   exercise the real guard for implementation evidence. Use supplied redacted
   runtime evidence to establish what is enforced in a deployed environment.
   Limit execution to local, non-destructive verification of expected controls.
4. **Report findings and coverage.** For each supported finding give the
   severity (`critical`, `high`, `medium`, `low`), confidence, evidence
   (`file:line`, design section, or redacted resource reference), actor and
   preconditions, failed control, impact and blast radius, minimal fix, and
   a regression check for the intended behavior. Cite the model's goal and
   boundary IDs where they apply. Include a CWE when the mapping is clear.
   For deployment-dependent issues, distinguish design or implementation
   from observed behavior in each environment. Use the threat model's status
   labels when available. Otherwise describe what the evidence confirms.
   Mark deployment `unverified` when target evidence is missing and name
   the records needed.
   Rank by impact and realistic exposure. Mark confidence high when direct
   evidence supports the relevant path and controls, or medium when a named
   prerequisite bounds a supported finding. Put low-confidence hypotheses and
   evidence needed under open questions.
5. **Close out.** State the reviewed scope, priority findings (or no findings
   in the reviewed evidence), and material coverage gaps. For remediation,
   fix the affected boundary, run the relevant existing checks or a focused
   denial or isolation regression test, and record any remaining risk.

## Council pack

The workflow runs in one session. For a requested independent panel, use
`council` when installed.

- **Mode** `critique` with `review-only` action mode.
- **Artifact & gates** Freeze the review scope, revision, threat model,
  and sanitized configuration evidence. Recheck findings against the source
  or design and deduplicate by failed control before grading the result.
- **Rubric** Evidence quality, authorization and isolation, effective
  deployment controls, impact calibration, and remediation fit. In Council's
  three-level severity field, map critical findings to `high` and retain
  the critical rating in the finding text.
- **Perspectives**
  1. **Code and data flow** traces untrusted data to sensitive operations and
     checks validation, ownership, and existing guards.
  2. **Architecture and isolation** checks delegated authority and security
     goals across service, tenant, guest, and host boundaries.
  3. **Deployment controls** checks cloud and cluster policy, secrets,
     dependencies, release integrity, and the state of safeguards.
- **Fix handoffs** When installed, use `test-strategy` for regression coverage,
  `infra-design` for IaC changes, and `networking` for network enforcement.

## Provenance

Original workflow informed by Bitwarden's code analysis, architecture review,
and security review skills. It adds a Council pack and
boundary checks for infrastructure and virtualization. [Bitwarden security
engineer skills](https://github.com/bitwarden/ai-plugins/tree/b97e083ab3f6838427ee70739fe8fdc72bbd3e73/plugins/bitwarden-security-engineer/skills)
