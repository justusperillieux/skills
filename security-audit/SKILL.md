---
name: security-audit
description: >-
  Threat-model and audit code, PR diffs, APIs, auth flows, IAM/RBAC,
  container/IaC security configs, or CI workflows (as part of a broader threat
  model) for exploitable vulnerabilities — trust boundaries, auth/authz &
  tenant isolation, injection, secrets hygiene, SSRF/path traversal, unsafe
  deserialization, data exposure, and supply-chain posture. Use for security
  reviews, security PR checks, threat models, pre-launch checks, or
  security/IAM/container hardening. For multi-agent or combined security +
  architecture/infra reviews, start with council. Not for code hygiene
  (diff-review), backend design (backend-design), non-security Terraform/K8s
  rollouts (infra-design), CI workflow permissions/pinning/injection hardening
  alone (ci-pipelines), assume-breach attack chains, pre-mortems, or AI
  prompt-injection/MCP tool-abuse stress tests (red-team), or network
  topology/debugging (networking).
---

# Security Audit

A **read-only, evidence-based** defensive security audit (modify code only when
explicitly asked to remediate). Report **real, reachable attack paths**, not
generic compliance checklists or speculative FUD. Every finding must identify
an attacker entry point, a broken trust boundary, and a concrete impact.

## Workflow

1. **Map trust boundaries & assets.**
   - Identify untrusted inputs (public HTTP/RPC, webhooks, uploads, CLI args,
     headers, third-party responses, untrusted PR inputs in CI).
   - Identify protected assets (credentials, tenant data, billing/admin
     actions, host filesystem, internal metadata/network endpoints, signing
     keys).
2. **Audit high-miss trust-boundary hotspots in scope.**
   - **Auth & tenant isolation:** missing auth middleware, caller-supplied
     `actorId`/`tenantId`/`orgId` spoofing, IDOR (child ID not verified against
     auth-derived parent/tenant), broken JWT/session checks (`alg`, signature,
     expiry, audience, timing-unsafe secret comparison).
   - **Execution & parser boundaries:** injection into queries, shells
     (`shell: true`), templates, HTML, or regex; unsafe deserialization on
     untrusted payloads.
   - **Filesystem & egress boundaries:** path traversal / symlink escapes /
     zip-slip, SSRF into internal networks or cloud metadata endpoints, open
     redirects.
   - **Secrets, PII & abuse limits:** hardcoded credentials, secrets/PII leaked
     into logs/errors/client bundles, missing TLS verification, missing rate or
     body/query bounds on unauthenticated or costly endpoints.
   - **CI, supply chain & runtime privilege:** `pull_request_target` with
     untrusted code + secrets, unpinned third-party actions/images, wildcard
     IAM/RBAC or unnecessary root/privileged containers.
3. **Trace exploitability before reporting.**
   - Verify whether upstream middleware, framework defaults, parameterized
     queries, or schema validators already neutralize the issue.
   - Discard theoretical findings with no reachable path; note missing context
     explicitly if a boundary lives outside the inspected files.
4. **Report & *(if asked)* remediate.**
   - Rank findings by severity (`critical` | `high` | `medium` | `low`; map
     `critical` → `high` if logging into `council`'s 3-level template).
   - For each finding include: **Location (`file:line`)**, **Attack path &
     preconditions**, **Impact**, and **Minimal concrete remediation**.
   - **Done when:** *(audit-only, default)* all in-scope trust boundaries are
     traced, every reported finding is verified reachable with redacted
     secrets, and an explicit clear/findings-found verdict is delivered;
     *(remediation)* every confirmed `critical`/`high` finding is fixed at its
     trust boundary with a negative security test via
     [`test-strategy`](../test-strategy/SKILL.md).

## Rules

- **No security theater.** Never recommend broad refactors, extra crypto
  layers, or noisy lint rules that do not close a verified attack path.
- **Fail closed.** Auth checks, allowlists, signature verifiers, and permission
  gates must deny on missing, malformed, or unexpected inputs.
- **Never expose real secrets in reports.** Redact any discovered credential
  values while citing exact `file:line` and recommending immediate rotation.

## Council pack

Use with [`council`](../council/SKILL.md) for pre-launch, auth-boundary, or
high-risk security audits.

- **Mode:** `critique`
- **Artifact & gates:** target code, auth/API routes, configs/manifests, and
  CI workflows (frozen at a commit). Gate: scope and trust boundaries are
  identified; no live destructive testing against external targets.
- **Rubric:** exploitability rigor, auth/tenant isolation, injection & boundary
  safety, secret/data hygiene, and supply-chain/runtime least privilege.
- **Perspectives:**
  1. **Attacker / Exploit Hunter** — Traces untrusted inputs end-to-end looking
     for concrete injection, SSRF, path traversal, deserialization, and bypass
     chains.
  2. **Auth & Data-Boundary Auditor** — Checks every route, query, and token
     flow for missing auth, IDOR/cross-tenant leaks, privilege escalation, and
     PII/secret exposure in logs or responses.
  3. **Ops & Supply-Chain Defender** — Audits CI workflows, dependency pinning,
     container/IAM/RBAC least privilege, rate/resource bounds, and fail-open
     defaults.
- **Fix handoffs:** apply verified fixes and add negative regression tests via
  [`test-strategy`](../test-strategy/SKILL.md); audit the resulting diff with
  [`diff-review`](../diff-review/SKILL.md).
