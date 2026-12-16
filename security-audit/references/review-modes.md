# Security Review Modes

Use the audit workflow in [Security Audit](../SKILL.md) for evidence, severity,
and reporting. Scale each pass to the requested scope and the controls it touches.

## Code security analysis

Use for a PR, diff, or named code surface where the user wants security findings.

- Locate the changed or named entry points. Trace data through parsing,
  validation, identity binding, and ownership checks to the query, file,
  command, template, outbound request, or other sensitive operation.
- Check alternate routes, background tasks, retries, and error branches for
  consistent authorization. Verify tenant and object identity at the operation
  that reads or changes state. Expect privilege checks to deny missing or
  invalid identity or policy. Check redirect, parser, and filesystem controls
  at the layer that interprets the input.
- Review tokens, credentials, and identifiers at their use and disclosure
  points. Check cryptographic library usage, log and error fields, and the
  bounds on untrusted input or expensive operations where relevant. Cite
  exposed credential locations with the value redacted and recommend rotation.
- Treat scanner output as a lead. Verify affected calls, applicable versions,
  guards, and preconditions before converting it to a finding.

## Security architecture review

Use for a design, RFC, or boundary change where security goals and controls
need review.

- List the security goals at stake and the component responsible for enforcing
  each goal. Identify who can reach each ingress, management API, or workload
  channel and which identity authorizes a privileged operation downstream.
- Follow the life cycle of sensitive data and credentials through creation,
  access, rotation, revocation, backup, restore, and deletion as applicable.
  Check ownership, integrity protection, and isolation at each handoff.
- Review normal operations and recovery paths. Check the behavior when policy,
  identity, or an upstream service is unavailable or stale. For each control,
  cite current evidence and report its status using the audit workflow.
  Identify the decision or evidence needed to resolve each material gap.

## Comprehensive security review

Use for an end-to-end or pre-launch review across components and deployment
controls.

- For a branch comparison verify the base and use the merge-base-to-head
  range. For working-tree review include in-scope staged, unstaged, and
  untracked files. State any partial checkout or missing refs that limit
  coverage.
- Cover code and authorization, architecture and isolation, secrets and data
  exposure, resolved dependencies and release provenance, and deployment
  controls. Record an evidence-backed result or coverage limitation for each
  applicable area. Match published advisories to resolved versions or image
  digests and relevant usage. Record unavailable advisory checks as a coverage
  gap. Redact any credentials found in files or logs.
- Recheck candidates in a verification pass. Confirm entry point, control,
  actor permissions, deployment prerequisites, and incremental impact. Fold
  duplicate findings under the shared control and preserve the affected
  locations. Give any unresolved deployment assumption a verification item.
- For a requested panel use the [Council pack](../SKILL.md#council-pack).
  Report the evidence verified by the reviewer. Name the files or ranges
  examined and distinguish derived conclusions from supplied context.
