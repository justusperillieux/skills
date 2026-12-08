---
name: networking
description: >-
  Design, configure, audit, or debug cloud, host, and Kubernetes networking —
  VPC/VNet CIDR planning, subnet tiers, routing, NAT/egress, DNS cutovers,
  TLS/mTLS, L4/L7 load balancing, Kubernetes CNI/Services/Ingress/Gateway API/
  NetworkPolicies, and firewall/packet-filter rules. Use when designing network
  topology, writing or reviewing VPC/firewall/routing/DNS/TLS or Kubernetes
  Service/Ingress/Gateway API/NetworkPolicy configs, or diagnosing timeouts,
  DNS failures, TLS errors, or unreachable services. For multi-model,
  multi-perspective, or combined network + security reviews, start with
  council. Do not use for non-network Terraform/Kubernetes workload, state, or
  fleet rollout management (use cloud-infra), application-layer security
  audits, threat modeling, or security-focused PR reviews (use security-audit),
  pre-implementation RFCs/design docs (use rfc-design), application code
  hygiene diffs (use diff-review), or non-network application bugs (use
  debug-root-cause).
---

# Networking

Network failures become obvious once you trace the packet path layer by layer.
Never guess at policies or open `0.0.0.0/0` — verify the exact addressing,
routing, filtering, and protocol boundary where traffic fails.

## Mode & safety gate

- **Design / configure:** apply Topology & Security Rules and follow the
  Design/Edit validation flow.
- **Audit-only:** evaluate network configs, diagrams, or live topologies
  without editing; return ranked findings (`file:line` or live resource ID) and
  concrete fixes.
- **Debug connectivity:** follow Layer-by-Layer Triage using read-only probes
  from the failing vantage point; escalate to
  [`debug-root-cause`](../debug-root-cause/SKILL.md) if all network layers pass.
- **Hard safety gate:** verify active cloud/cluster context before live probes
  or changes, and never mutate live firewalls, security groups/NSGs, route
  tables, load balancers, Ingress/Gateway resources, TLS certs, DNS records,
  NAT/peering/transit attachments, or `NetworkPolicy` without presenting a
  plan, a **management-plane self-lockout check** (confirming SSH/VPN/API
  reachability survives), and a rollback plan for explicit user approval.

## Topology & Security Rules

1. **Plan non-overlapping CIDRs upfront.** Allocate disjoint CIDR blocks across
   all environments, regions, VPCs/VNets, VPN/mesh ranges, and Kubernetes
   pod/service CIDRs so future peering or multi-cluster routing never collides.
   Size subnets for IP exhaustion (node/pod density, secondary IPs/NIC limits,
   and LB surge).
2. **Default-deny segmentation without self-inflicted outages.**
   - Keep workloads and datastores in private subnets behind edge LBs/ingress
     with multi-AZ NAT/egress for availability and cross-AZ cost control.
   - Enforce default-deny ingress + explicit least-privilege allow rules across
     cloud packet filters (stateful security groups/NSGs vs. stateless ACLs
     requiring ephemeral return ports) and Kubernetes `NetworkPolicy`.
   - **Two classic `NetworkPolicy` traps:** (a) enabling default-deny *egress*
     without explicitly allowing `UDP/TCP 53` to CoreDNS/`kube-dns` immediately
     breaks all cluster DNS; (b) `NetworkPolicy` is a silent no-op on CNIs
     without policy enforcement — verify CNI enforcement before relying on it.
3. **DNS & cutover safety.** Lower TTLs ahead of migrations, verify
   split-horizon (private vs. public DNS zones/views) and Kubernetes `ndots`
   search-path amplification, and delete dangling CNAME/alias records before
   releasing IPs or load balancers.
4. **TLS, keep-alive, and LB drain alignment.** Verify full cert chain + SNI +
   hostname matching and automated rotation. Prevent intermittent 502s during
   deploys and idle reuse by enforcing:
   - `backend keep-alive timeout > proxy/LB idle timeout`
   - `LB drain/deregistration >= max in-flight request drain`
   - `pod terminationGracePeriodSeconds > preStop propagation sleep + max in-flight drain`
     (see [`cloud-infra`](../cloud-infra/SKILL.md) for pod lifecycle guards).
5. **Account for MTU & proxy header trust.** Reduce or clamp MTU across
   encapsulation tunnels (WireGuard, VXLAN, Geneve, IPsec) to prevent PMTU
   blackholes. Preserve client IPs safely (`X-Forwarded-For` trusted hops /
   PROXY protocol / `externalTrafficPolicy: Local` trade-offs) without trusting
   caller-spoofed headers.

## Design / Edit Validation Flow

1. Verify CIDR non-overlap, subnet sizing, and default-deny/DNS/drain rules
   against the target topology.
2. Run read-only local validation (`terraform`/`tofu` `fmt`/`validate`/`plan`
   or `kubectl apply --dry-run=client -f -` / `kubectl diff` when live creds
   exist; redact any secrets).
3. Document cutover sequence, TTL prep, management-plane lockout check, and
   rollback steps before any live apply.

## Layer-by-Layer Connectivity Triage (Debug Mode)

0. **Confirm probe vantage point & context.** Run probes from the **failing
   client's network namespace** (host/VPC/pod — use `kubectl debug` or an
   ephemeral debug container for minimal/distroless pods), not an unrelated
   workstation. Verify active cluster/cloud context first.
1. **DNS:** `dig <host>` (omit `+short` so `status:` `NXDOMAIN`/`SERVFAIL` and
   `SERVER:` split-horizon resolver stay visible) or `nslookup <host>`.
2. **Routing & addressing (L3):** `ip route get <dst>` *(Linux)* /
   `route -n get <dst>` *(macOS/BSD)*; inspect cloud route tables, peering/
   transit attachments, NAT gateways, and asymmetric return paths.
3. **Filtering & policy (L3/L4):** inspect cloud security groups/NSGs,
   stateless ACLs, host firewall (`nft list ruleset` / `iptables -S` on Linux),
   and Kubernetes `NetworkPolicy` (both target ingress **and** caller egress).
   Distinguish `connection refused` (reached host, no listener) from `timeout`
   (dropped in transit or policy).
4. **Transport, endpoints & MTU (L4):** check listeners (`ss -tulpn` *(Linux)*
   / `lsof -nP -iTCP -sTCP:LISTEN` *(macOS)*), Kubernetes `EndpointSlice` /
   `Service` targetPort & readiness, LB backend health, and PMTU blackholes
   when small packets succeed but large payloads hang
   (`ping -c 3 -M do -s 1472 <dst>` *(Linux)* / `ping -c 3 -D -s 1472 <dst>`
   *(macOS)*; use `1452` for IPv6, smaller across tunnels; or `traceroute`).
5. **TLS & L7 proxy (L7):**
   - `</dev/null openssl s_client -connect <host>:<port> -servername <host> -showcerts`
     (stdin closed so it never hangs; inspect SNI, chain, expiry).
   - `curl -sv --connect-timeout 5 --max-time 15 -o /dev/null <url>` (redact
     any auth headers; inspect Host header, redirects, 502/504, idle resets).

**Done when:**
- *Design/edit:* configs pass local validation with zero CIDR overlaps,
  wildcard openings, or lockout risks and include cutover/rollback steps (note
  if offline/conceptual with no live dry-run).
- *Audit-only:* ranked findings (`file:line` or resource ID) and concrete fixes
  are delivered without editing.
- *Debug:* the failing layer and exact rule/route/endpoint are proven with
  probe evidence — and either *(fix mode)* the approved minimal fix + post-fix
  probe restores connectivity, *(diagnosis-only)* the verified cause and fix
  proposal are reported, or *(all network layers pass)* the issue is handed off
  to [`debug-root-cause`](../debug-root-cause/SKILL.md).

## Council pack

Use with [`council`](../council/SKILL.md) to review or hill-climb network
topologies, firewall/NetworkPolicy sets, or migration cutovers.

- **Mode:** `both`
- **Artifact & gates:** redacted network IaC/manifests (VPC/VNet, subnets,
  routes, packet filters, Ingress/Gateway, `NetworkPolicy`, DNS/TLS config)
  plus CIDR allocation table or packet-flow diagram. Gate: applicable offline
  validators (`terraform`/`tofu validate`, `kubectl apply --dry-run=client`)
  pass when IaC/manifests are present (for design-only diagrams, CIDR table and
  packet flows are complete; in `review-only` mode, document pre-existing gate
  failures in the brief).
- **Reference & anchor:** *(for `hill-climb`)* compare against a clean
  reference VPC/cluster network config (or `none (unanchored)`). `10` =
  non-overlapping CIDRs, verified default-deny segmentation, multi-AZ
  resilience, aligned TLS/draining, easy to trace; `7` = mostly isolated with
  minor over-broad rules or tight IP headroom; `5` = flat permissive rules,
  fragile DNS/MTU, or single-AZ bottlenecks; `<5` = CIDR collisions, `0.0.0.0/0`
  internal exposure, or lockout/unrecoverable cutover risk.
- **Rubric:** addressing & routing soundness, segmentation & zero-trust
  posture, availability/failover & draining, DNS/TLS/MTU correctness, and
  simplicity/debuggability.
- **Perspectives:**
  1. **Reliability & Failover Engineer** — Checks single-AZ NAT/LB SPOFs, IP
     exhaustion, asymmetric routing, MTU/encapsulation blackholes, LB/backend
     timeout mismatches, and DNS cutover rollback.
  2. **Segmentation & Zero-Trust Auditor** — Hunts over-broad CIDRs/packet
     filters, un-enforced or DNS-breaking `NetworkPolicy`, spoofable proxy
     headers, unencrypted east-west hops, and dangling DNS records.
  3. **Simplicity & Debuggability Reviewer** — Flags tangled overlapping rules,
     unnecessary transit/mesh layers, undocumented CIDR allocations, and
     topologies an on-call engineer cannot trace under pressure.
- **Fix handoffs:** edit network IaC/manifests locally via `networking` and
  [`cloud-infra`](../cloud-infra/SKILL.md) (**never** run live network
  mutations between council rounds without explicit user approval); hand deep
  threat modeling to [`security-audit`](../security-audit/SKILL.md) and
  pre-commit checks to [`diff-review`](../diff-review/SKILL.md).
