---
name: infra-design
description: >-
  Design, edit, or audit cloud infrastructure and Kubernetes fleet IaC —
  Terraform/OpenTofu state and blast-radius isolation, multi-cluster GitOps
  overlays, Helm/Kustomize rollouts, workload resilience, drift control, and
  cost/quota hygiene. Use for Terraform/OpenTofu stacks, Kubernetes manifests,
  fleet rollouts, or non-network infra/rollout failure triage (load
  lang-terraform-helm alongside for HCL/Helm template syntax and authoring
  footguns). For multi-model, multi-perspective, or combined infra + security
  reviews, start with council.
  Do not use for network topology, CIDR/DNS/TLS, firewall/routing rules,
  Kubernetes NetworkPolicies/Ingress/Gateway API/CNI, or connectivity debugging
  (use networking — even when defined in Terraform or K8s manifests), dedicated
  security/threat-model audits or IAM/RBAC/container vulnerability hardening
  (use security-audit), CI workflow YAML and release automation (use
  ci-pipelines), pre-code architecture specs (use rfc-design), or application
  code hygiene (use diff-review).
---

# Cloud Infra & Kubernetes Fleets

Infrastructure changes carry irreversible blast radius: one careless replace in
a plan or one broken fleet overlay can wipe stateful data, drop traffic across
clusters, or deadlock reconciliation. Treat every change as **plan-first,
context-verified, small-blast-radius, and rollback-ready**.

## Mode & hard safety gate

- **Design / edit:** follow Steps 1–5; stop before any live mutation to review
  rendered plans/diffs with the user.
- **Audit-only:** evaluate IaC, manifests, and rollout pipelines against the
  rules below without editing; return ranked findings (`file:line` or live
  resource ID), blast radius, and concrete fixes.
- **Hard safety gate:** never execute live-mutating commands (`terraform`/`tofu`
  `apply`/`destroy`/`state`, `kubectl` `apply`/`delete`/`patch`/`replace`/
  `scale`/`rollout`/`cordon`/`drain`/`taint`, `helm` `install`/`upgrade`/
  `uninstall`/`rollback`, `argocd app sync`, `flux reconcile`) against live or
  shared environments without verifying active target context, presenting the
  exact redacted plan/diff + rollback plan, and getting explicit user approval.

## High-Signal Infrastructure Rules

1. **Isolate state and guard stateful resources.** Split Terraform/OpenTofu
   state by environment, region, and change cadence (foundation separate from
   clusters and workloads) on encrypted, locked remote backends. Set
   `prevent_destroy` on stateful resources — and remember **deleting the HCL
   block bypasses `prevent_destroy`**, so review every `destroy`/`replace` in
   the plan.
2. **Refactor state without destroy-and-recreate.** When moving existing
   resources or migrating `count` → `for_each`, build an explicit old-address
   to new-key mapping using declarative `moved`, `import` (Terraform ≥ 1.5 /
   OpenTofu ≥ 1.6), and `removed` (≥ 1.7) blocks (on older pinned toolchains,
   back up state before explicitly approved `state mv/rm`), and verify the plan
   shows zero unintended destroys. For HCL/Helm syntax traps (`for_each`,
   `lifecycle`, `nindent`, `lookup`), load
   [`lang-terraform-helm`](../lang-terraform-helm/SKILL.md).
3. **Pin every dependency and separate fleet overlays.** Lock Terraform/OpenTofu
   versions, `.terraform.lock.hcl`, Helm chart versions, and container image
   digests/immutable tags. Keep shared add-ons in reusable components/modules
   and per-cluster differences in thin overlays/values. Note that `helm upgrade`
   does **not** automatically update `crds/` — plan CRD upgrades explicitly.
4. **Prevent Kubernetes drain and rollout failures.**
   - **Voluntary evictions / node drains:** size `PodDisruptionBudget` safely
     (`minAvailable: 1` on a 1-replica Deployment or `maxUnavailable: 0`
     deadlocks drains and node upgrades).
   - **Rolling updates:** evaluate rollout progress separately via
     `strategy.rollingUpdate` (`maxUnavailable`/`maxSurge`), readiness probes,
     and cluster scheduling capacity.
   - Never couple liveness probes to downstream dependencies (causes cascading
     restart storms); use startup + readiness probes for slow boot and traffic
     gating.
   - Set CPU/memory requests (and GPU/node selectors/tolerations), topology
     spread across failure domains, and graceful shutdown (`preStop` sleep +
     `terminationGracePeriodSeconds` exceeding max in-flight request drain; see
     [`networking`](../networking/SKILL.md) for LB/proxy drain timers).
5. **Protect IaC state and GitOps secret boundaries.** Never store plaintext
   secrets in `.tfvars`, Helm values, or GitOps repos — reference external
   secret managers. Remember `sensitive = true` redacts ordinary CLI output
   only; **persisted Terraform state and saved `.tfplan` files still retain
   recoverable secret values**. Defer deep IAM/RBAC/container privilege
   auditing to [`security-audit`](../security-audit/SKILL.md).

## Workflow

1. **Verify context, scope & blast radius.** Confirm local toolchain matches CI
   and verify the effective Terraform backend, workspace, cloud account/project
   identity, and `kubectl config current-context` before any connected command.
   Identify touched environments, clusters, and stateful resources.
2. **Validate & render locally first *(redacting secrets in any output)*.**
   - *Terraform/OpenTofu:* `fmt -check`, backend-free `init -backend=false`
     (in scratch or per affected root with pinned lockfiles; note provider
     downloads may still need network if uncached) or connected
     `init -lockfile=readonly`, `validate`, optional `tflint`, and (only for an
     explicitly scoped, verified target) `plan -out=tfplan` (acquires remote
     locks and refreshes state). Apply only that exact `tfplan` once approved,
     then delete `tfplan` immediately.
   - *Kubernetes / Helm / Kustomize:* render manifests to a file (`helm
     template` / `kustomize build`, checking exit status first), run offline
     schema validation with `kubeconform` (with pinned K8s/CRD schemas; note
     `kubectl apply --dry-run=client` still contacts the API server for OpenAPI
     validation unless `--validate=false` syntax-only), and run connected diffs
     (`kubectl diff`, `helm diff` if installed, or `--dry-run=server`) only
     against a verified target.
3. **Audit risk, state backups & cost.** Inspect every `replace`/`destroy`,
   PDB/drain safety, CRD changes, quota headroom, and cost surfaces (orphaned
   LBs, disks, unbounded autoscalers). Before any *intended* destructive
   stateful change (DB, PVC, KMS, CRD), verify fresh backup/snapshot and
   `Retain` reclaim policy.
4. **Present the plan & rollback path.** Report exact resource deltas, target
   context, rollback steps (git revert + reconciler convergence or restore
   procedure), and request explicit approval before live mutations.
5. **Verify convergence *(after approved rollout)*.** Confirm clean post-apply
   plan / GitOps sync health, ready workloads, and quiet alerts.
   - **Done when:** *(design/edit)* local validation/renders pass with zero
     unintended destructive diffs, explicit rollback steps (and offline status
     noted if live creds were unavailable, or post-apply convergence verified
     if applied); *(audit-only)* ranked findings (`file:line` or resource ID),
     blast radius, and concrete fixes are delivered.

## Council pack

Use with [`council`](../council/SKILL.md) to review or hill-climb Terraform
stacks, Kubernetes fleet repos, or high-blast-radius infra changes.

- **Mode:** `both`
- **Artifact & gates:** target IaC modules/manifests/overlays plus any
  available rendered manifests/templates (and redacted connected plan/diff when
  an explicit target environment is verified). Gate: `fmt`, `validate`, and
  manifest rendering pass with zero errors; run connected `plan`/`diff` gates
  only for explicitly scoped, verified targets (never against ambient default
  credentials).
- **Reference & anchor:** *(for `hill-climb`)* compare against the team's
  cleanest reference stack/component (or `none (unanchored)`). `10` = minimal
  blast radius, pinned reproducible versions, clean overlays, drain-safe
  workloads; `7` = works reliably with minor duplication or missing guards;
  `5` = drift-prone snowflakes or risky plans; `<5` = silent destroys, leaked
  secrets, or broken reconciliation.
- **Rubric:** blast-radius & state safety, Kubernetes/workload resilience,
  module & overlay maintainability, state/secret/IAM hygiene, and
  rollout/cost operability.
- **Perspectives:**
  1. **SRE & Blast-Radius Reviewer** — Hunts hidden destroys/replaces, `count`
     index shifts, PDB drain deadlocks, liveness probe storms, and unsafe
     rollbacks.
  2. **IaC & Fleet Architect** — Evaluates state boundaries, overlay vs.
     component duplication, lockfile/CRD pinning, and multi-cluster
     maintainability.
  3. **Security & Cost Auditor** — Audits state/storage encryption, infra IAM
     blast radius, plaintext secret leaks into state/manifests, and runaway
     cost surfaces.
- **Fix handoffs:** edit IaC/manifests locally with `infra-design` (using
  [`lang-terraform-helm`](../lang-terraform-helm/SKILL.md) for HCL/Helm syntax
  craft; **never** run live `apply`/rollout between council rounds without
  explicit user approval); hand network configs to
  [`networking`](../networking/SKILL.md), deep threat models to
  [`security-audit`](../security-audit/SKILL.md), and pre-commit hygiene to
  [`diff-review`](../diff-review/SKILL.md).
