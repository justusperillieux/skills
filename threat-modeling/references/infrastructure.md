# Infrastructure Threat Modeling

Use the prompts that match the deployed infrastructure. Verify effective
controls against the environment and version under review.

## Infrastructure and virtualization scope

When the focus is infrastructure, establish what the tenant already controls
inside the workload or guest. Start the analysis at the first infrastructure
decision, such as placement or assignment of a machine identity. Follow the
paths that can affect another workload, shared capacity or operator authority.
Include dependencies outside the host, even when an application initiates
the request.

Keep application features as context unless they change infrastructure
authority. For example, a published app serving traffic inside the allocated
guest needs no separate app policy section. If publication allocates a host
port, model the port's owner, destination VM and release on reassignment.
Likewise, distinguish a shell in the workload from administrative access to
the host. Cover application authorization separately when requested.

## Show where separate paths meet

Draw from top to bottom. Put the coordinating actor above the work it
assigns. Place two representative workloads side by side, each directly
above its own runtime or scoped identity. Draw a shared component once
where the paths meet, then branch to its dependencies. Keep independent
resources separate even if they use the same technology. Omit layers the
system lacks. Use short labels and alignment instead of grouping boxes.

For example, a fictional print shop assigns two orders to separate
renderers. Both renderers submit sheets to one queue.

```mermaid
flowchart TD
    desk["Print desk"] -->|Assign| book["Book order"]
    desk -->|Assign| poster["Poster order"]
    book --- pages["Page renderer"]
    poster --- art["Poster renderer"]
    pages -->|Submit pages| queue["Shared print queue"]
    art -->|Submit artwork| queue
    queue -->|IPP| press["Sheet printer"]
    queue -->|IPP| plotter["Wide-format printer"]
    classDef actor fill:#F3ECFF,stroke:#7946AD,color:#452066
    classDef work fill:#FFF1D6,stroke:#B45C12,color:#693308
    classDef scoped fill:#E1EEFF,stroke:#2769AD,color:#153C6A
    classDef shared fill:#DCF6E8,stroke:#21734F,color:#154831
    class desk actor
    class book,poster work
    class pages,art scoped
    class queue,press,plotter shared
```

Use purple for outside actors, amber for workloads, blue for scoped
components and green for shared infrastructure. Keep those roles in the
boundary views. Label arrows with actions or protocols, use plain lines
for attachments and reserve two-headed arrows for two-way exchanges.
Mark prohibited actions with a labeled cross-ended edge (`--x` in
Mermaid). Explain enforcement separately. Check that readers can trace
each path without color and that the lanes stay aligned when rendered.

When adapting a private diagram for reusable guidance, keep only the
visual conventions. Invent an unrelated example from scratch. Leave
private names, links, topology and operational details in their source.

## Customer scope and independent controls

- Distinguish the same user on separate runs, different users in one team,
  different teams in one organization, unrelated organizations and the next
  occupant of reused hardware. Model collaborators, automation and privileged
  operators separately. A plan tier or capacity reservation alone does not
  establish physical exclusivity. State which placements are allowed by the
  customer's agreement and which are verified at runtime.
- Where placement matters, compare shared capacity, exclusive occupancy and
  separate node pools. Include active and pending assignments, idle capacity,
  fallback, maintenance and failover. Name what remains shared even under
  dedicated placement, such as storage, network fabric and management.
- Model one failed control at a time. For example, process confinement and
  the integrity of a shared kernel have different consequences. When a host
  is untrusted, include all workloads resident during the affected interval,
  including stopped runs. Bound wider impact using independent evidence
  from the scheduler, network fabric, storage and destination services.
  Apply the same reasoning to each other boundary.
- Use the deployed stack's names. Distinguish containers from the guest OS,
  a hypervisor process from its host, device assignment from fabric membership,
  and host filtering from physical network policy. Separate storage mounts
  from storage administration, object grants from filesystem exports, and
  artifact delivery from publication and signing. For shared management
  services identify the managed population and actual consumers separately.
  Omit layers that do not apply.

## Multi-tenant job and VM control planes

- Follow a tenant request through ingress, service authorization, job or VM
  scheduling, and the worker or host agent. Locate the check that binds the
  authenticated tenant to the workload, dataset, image, snapshot, or output at
  each privileged operation. Include service-to-service calls, retries, and
  recovery paths that act on stored workload state.
- Identify which principal can schedule, attach, restore, or delete another
  resource on behalf of a tenant. Verify effective credential scope in both
  directions, including what a worker or host agent can read or change in the
  control plane and whether its authority is limited to its own assignments.
  Include caches, object storage, logs, and telemetry where they can hold
  tenant data or delegated authority.
- Map management and workload ingress and egress independently. Verify which
  controls restrict access to internal services, metadata, or other tenants.
  Check where shared compute, storage, and network capacity are bounded and
  which tenants share the failure domain. Verify how disk, device, cache, and
  network state are cleared before a host is reassigned.

## Network segmentation

Draw intended reachability alongside the architecture. For each allowed
flow, give the source identity, destination, direction, service or protocol,
enforcement point and lifetime. Show which paths should be denied by
default. Cover local peers, routed traffic, external access, storage,
control and administration where present. Separate the right to connect
from permission to act.

Distinguish security groups, host filters, network firewalls and service
policies by what they actually cover. For each segment, identify what
still enforces isolation if the source loses integrity. Include rule
ownership, effective membership, expiry and address reuse. Label proposed
controls explicitly and keep deployment evidence with each boundary.

## Virtualization and host isolation

- Read the deployed hypervisor's threat model and security guidance. Establish
  what the virtual machine monitor (VMM) trusts and what the host launcher
  must enforce. Review who can reach management APIs or sockets and how the launcher
  validates or authorizes configuration submitted on a tenant's behalf.
- Map guest-facing devices and I/O, host-side backends, and host resources
  opened for the VM. Check the effective protections for host paths, file
  descriptors, device passthrough, and DMA isolation. Review the VMM and its
  backends' process identities, sandbox enforcement modes, and resource limits.
  Record what isolation depends on the host kernel, firmware, CPU sharing,
  and device reset or memory clearing before reuse.
- Trace trust and ownership for VM images, snapshots, restore, and migration.
  Check artifact provenance and destination constraints, how migration peers
  are authenticated and protect the state in transit, and how the launcher
  verifies snapshot ownership and integrity before restore. Include resource
  and credential cleanup after failures. Compare platform assumptions with
  the deployed hypervisor version and host configuration.

## Cloud IAM, Terraform, and Kubernetes

- Start with roots of trust and follow cloud org, project or account, cluster,
  namespace, and workload identities. Compare inherited grants, trust-policy
  conditions, impersonation, workload identity claims, resource-side policy,
  and applicable denies. Trace CI plan and apply identities and how their
  access is bound to the source, workflow, and environment. Check which
  providers, data sources, and credentials a plan can use and who can see its
  state and output. [Terraform plan](https://developer.hashicorp.com/terraform/cli/commands/plan),
  [Kubernetes RBAC guidance](https://kubernetes.io/docs/concepts/security/rbac-good-practices/)
- Verify the effective network policy, IAM, admission policy, and exposure in
  the target environment. Check what privileged workloads can reach on the
  node, including node identities, host files, and metadata. Verify that the
  cluster network plugin implements the relevant `NetworkPolicy` and check
  the admission mode and failure behavior. Confirm deployment status from
  supplied evidence.
  [Kubernetes NetworkPolicy](https://kubernetes.io/docs/concepts/services-networking/network-policies/),
  [Kubernetes Pod Security Admission](https://kubernetes.io/docs/concepts/security/pod-security-admission/)
- Cover state and plan artifacts, object storage policies, encryption and
  secret access, image provenance, and privileged change audit trails. For
  each material threat identify whether impact is scoped to one workload,
  tenant, host, environment, or the shared control plane. Link open control
  gaps to existing owners or tracking items when available.

When installed, use `infra-design` for plan and rollout checks and
`networking` for connectivity and policy diagnosis.
