# Threat model for the system under review

## System architecture

```mermaid
flowchart TD
    member["Project member"] -->|HTTPS export request| api["Export API"]
    api -->|Check membership| roles["Project directory"]
    api -->|Project and job identity| queue["Shared job queue"]
    queue -->|Queued job or retry| dispatcher["Shared dispatcher"]
    operator["Service operator"] -->|Manage assignments| dispatcher
    dispatcher -->|Request job grant| issuer["Identity service"]
    dispatcher -->|Assign job| worker["Per-job worker"]
    issuer -->|Short-lived role| worker
    publisher["Release operator"] -->|Publish| registry["Image registry"]
    registry -->|Worker image| worker
    worker -->|Read project data| source["Project dataset"]
    worker -->|Write result| objects["Shared object store"]
    admin["Storage administrator"] -->|Manage policy| objects
    api -->|Read result for member| objects
```

This example shows the export service from submission through result
retrieval. The queue, dispatcher, image registry and object store serve
multiple organizations. Each job has a distinct worker identity. The
arrows describe requests and data flows. Permission checks follow below.

Replace the example with the most complete supported diagram of the actual
system. Include scope, review date, environments, evidence limits and any
detail views here. Use the destination's diagram and table equivalents.
Remove authoring instructions from the deliverable.

## Customer impact and scope

A customer is an organization. Members can run exports against authorized
datasets, consume their purchased quota and discard their own results.
A failed private export within that allocation has limited isolation impact.
Access to a different customer's result or control of the shared job dispatcher
deserves first review. Unauthorized access to a teammate's private result
also matters, even within one organization.

## Boundaries derived from the architecture

| Mapped relationship | Why authority changes | Boundary to explain |
| --- | --- | --- |
| Project member → Export API → Project directory | A person requests an operation on project data. | Project access and result retrieval |
| Export API → Shared job queue → Shared dispatcher | Work may execute after the original grant changes. | Queued work and retries |
| Service operator → Shared dispatcher | One role can change assignments across customers. | Dispatcher administration |
| Shared dispatcher → Per-job worker | A shared scheduler selects a specific job and destination. | Worker assignment |
| Shared dispatcher → Identity service → Per-job worker | A shared service delegates one job's authority. | Worker identity and expiry |
| Release operator → Image registry → Per-job worker | Published software can affect many customers. | Release approval and image selection |
| Per-job worker → Project dataset | The assigned job reads customer inputs. | Dataset access |
| Per-job worker → Shared object store | A job writes into storage shared with other jobs. | Export results in object storage |
| Export API → Shared object store | A service reads on behalf of a member. | Project access and result retrieval |
| Storage administrator → Shared object store | Policy changes can affect every job. | Storage administration |

Use the same names in the diagram, coverage summary and boundary sections.
For a small system, put the mapped relationship directly in each section.
Repeat the worked section below for every distinct boundary in scope.

## Export results in object storage

**What it protects** · A worker may write the assigned export while the job
is active. It cannot change another job's output or administer storage.
Sharing a dispatcher gives workers no additional rights.

```mermaid
flowchart TD
    worker["Per-job worker"] --> check["Shared object store checks role, key and action"]
    check -->|Allow| own["Write assigned result"]
    check --x peer["Overwrite another result"]
    check --x policy["Change bucket policy"]
    classDef actor fill:#F1E9FF,stroke:#8051BA,color:#482875
    classDef control fill:#DFEDFF,stroke:#2872C4,color:#103E79
    classDef allowed fill:#DCF5E7,stroke:#238058,color:#14513A
    classDef denied fill:#FFEBE8,stroke:#BF4F48,color:#802A2A
    class worker actor
    class check control
    class own allowed
    class peer,policy denied
```

Arrows show permitted flow. A line ending in × marks a prohibited outcome.

**How it is enforced** · The identity service issues a short-lived role for
the assigned job. The shared object store evaluates write permission against
the destination key. A separate storage administrator controls bucket policy.

**Current evidence** · Defined in the example storage policy. A staging
record shows one authorized write. Denial of writes to other jobs and
production enforcement remain unverified.

**If it fails** · An overly broad write grant could corrupt results used by
downstream jobs. Independent read and policy permissions may still hold.
Compare the grant's lifetime and permitted keys with object versions, audit
events and actual consumers. Report accessible and modified objects separately.

| Current workload | Same customer, other workloads | Other customers | Shared infrastructure |
| --- | --- | --- | --- |
| A result may be replaced or lost. | Jobs consuming a changed result may need to rerun. | Include other organizations only if their objects or inputs are affected. | One write grant does not confer policy control. A faulty issuer may affect every grant it issued. |

### Scenarios and verification

Keep supporting detail under this boundary. For each scenario state the
starting authority, failure condition, four scopes of impact, mitigation,
evidence needed, priority rationale and residual risk. Example follows.

**Assignment persists after the job ends** · A worker retains write authority
over a result key later assigned to someone else. Prioritize where ownership
can transfer across customers.

| Current workload | Same customer, other workloads | Other customers | Shared infrastructure |
| --- | --- | --- | --- |
| Output integrity becomes uncertain. | A later run using the key may lose its result. | A new owner can be affected after reassignment, even without concurrent jobs. | Review all grants issued under the affected expiry policy. |

**Safeguard and verification** · Bind the grant to a unique job generation
and retire it on completion. Require records of an allowed write during the
assignment and a denied write after expiry. Previously copied results may
still circulate. Record the responsible owner and any accepted risk if known.

## Evidence and follow-up

Repeat the boundary section for the remaining material controls before
this closing section. Summarize the highest-impact unresolved assumptions,
the evidence needed to decide them and who can provide it. Keep evidence
links concise and sanitized. Preserve recorded decisions and their scope.
