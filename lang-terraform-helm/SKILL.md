---
name: lang-terraform-helm
description: >-
  HCL (Terraform/OpenTofu) and Helm Go-template authoring defaults and
  non-obvious language footguns (for_each vs count migrations, variable
  validation, lifecycle traps, Helm nindent/quoting/falsy-default/lookup traps,
  deterministic rollout annotations, and local lint/render checks). Use when
  writing, editing, or reviewing .tf HCL modules or Helm chart templates, or as
  a language overlay during diff-review, infra-design, networking, or council
  passes. Language overlay: for infrastructure architecture, state/blast-radius
  boundaries, or live fleet rollouts, lead with infra-design; for network
  topology/policies, use networking; for IaC/IAM/container security hardening,
  use security-audit.
---

# Terraform HCL & Helm Template Footguns

Lean language-level craft for writing bug-free Terraform/OpenTofu HCL and Helm
Go templates. For state boundaries, blast radius, Kubernetes workload
resilience, and live plan/apply safety, lead with
[`infra-design`](../infra-design/SKILL.md). When used as an overlay during a
review or `council` pass, the primary skill's action mode and gates govern.

## Toolchain & Verification

- **HCL *(backend-free, per affected root with pinned lockfiles)*:**
  `terraform fmt -check -recursive`, `terraform init -backend=false` (run in
  scratch if uncached providers would mutate the working dir; swap `tofu` for
  OpenTofu), `terraform validate`, and `tflint` (when installed).
- **Helm *(truly offline)*:** resolve pinned chart dependencies (`helm
  dependency build` when needed), `helm lint <chart>`, render to a file with
  the target release, namespace, values, and `--api-versions` (plus
  `--include-crds` when CRDs are in scope), check `helm template`'s exit status
  first, then validate the rendered YAML offline with `kubeconform` (with
  pinned K8s/CRD schemas; `kubectl apply --dry-run=client` contacts the API
  server unless `--validate=false`). Test override edge cases (`0`, `false`,
  empty maps).

## Terraform / OpenTofu HCL Footguns

1. **Prefer `for_each` with stable map keys over `count` — and migrate safely.**
   Use `count` only for binary `0 | 1` toggles. When converting **existing**
   `count` resources to `for_each`, always pair the change with explicit
   `moved` blocks (or an approved state migration) mapping each old index to
   its new key and verify the plan shows zero unintended destroys.
2. **Validate inputs and forbid silent nulls.** Give every variable an explicit
   type, `nullable = false` where `null` is invalid, and `validation { ... }`
   blocks for enums, CIDRs, or naming rules so bad inputs fail at plan time.
3. **Keep `try()` narrow.** Wrap only optional attribute lookups — never wrap
   complex expressions where `try()` silently masks typos. (For `sensitive =
   true` state/plan exposure rules, see [`infra-design`](../infra-design/SKILL.md).)
4. **Use `lifecycle` rules with coexistence checks.**
   - Before setting `create_before_destroy = true`, verify the resource
     supports temporary coexistence (no fixed unique name collision, quota cap,
     or singleton API) and note that Terraform propagates it to dependencies.
   - `replace_triggered_by` accepts managed-resource references only — to
     trigger replacement from a plain variable/expression, bridge through a
     `terraform_data` resource (Terraform ≥ 1.4 / OpenTofu ≥ 1.6).
   - Avoid `local-exec` / `remote-exec` provisioners (impure, non-idempotent).
5. **Keep child modules pure and provider-free.** Never put `provider` or
   `backend` blocks inside reusable child modules — pass providers explicitly
   from root modules.

## Helm / Go-Template Footguns

1. **Match rendering to value type.** Use `toYaml | nindent N` for nested maps
   and lists (verify `{{-` / `-}}` chomping so keys never glue onto one line),
   and `| quote` for scalar strings (`"0123"`, `"yes"`, `"on"`, `"1.10"`) so
   YAML 1.1 parsers never coerce them into octal, booleans, or floats.
2. **Beware `default` and `if` on falsy `false` and `0`.** In Sprig templates,
   `{{ .Values.replicas | default 3 }}` turns an explicit `0` into `3` and
   `false` into `true`. Use `hasKey` or `kindIs "invalid"` when `0` or `false`
   are valid inputs.
3. **Know `lookup` and `randAlphaNum` render traps.**
   - `lookup` returns empty in `helm template` and client `--dry-run` (it only
     queries the cluster on live installs/upgrades and `--dry-run=server`) —
     guard against empty maps so offline rendering and GitOps never break.
   - Never regenerate random secrets on every `helm upgrade` without reading
     existing state or delegating to an external-secret controller.
4. **Trigger config rollouts deterministically and centralize labels.** Add a
   `checksum/config: {{ include (print $.Template.BasePath "/configmap.yaml")
   . | sha256sum }}` pod annotation when ConfigMaps/Secrets should roll pods,
   and share standard `app.kubernetes.io/*` labels via `_helpers.tpl`
   (truncating generated names to 63 chars with `trunc 63 | trimSuffix "-"`).
