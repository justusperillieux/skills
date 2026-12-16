# Threat model for the system under review

Use the real system name. Replace the illustrative multi-tenant export service
below with the scoped stack and evidence. Keep the structure for each
boundary. Omit these authoring instructions from the deliverable.

## Customer impact and scope

A customer is an organization. Members can run exports against authorized
datasets, consume their purchased quota and discard their own results.
A failed private export within that allocation has limited isolation impact.
Access to a different customer's result or control of the shared job dispatcher
deserves first review. Unauthorized access to a teammate's private result
also matters, even within one organization.

State the review date, environments, assumptions and exclusions. Link the
existing architecture where available. Use a short overview to connect the
actors, resources and shared dependencies. Distinguish communication from
permission.

```mermaid
flowchart TD
    member["Project member"] --> api["Export API"]
    api --> queue["Shared job dispatcher"]
    queue --> worker["Worker for this export"]
    worker --> objects["Customer object storage"]
    operator["Service operator"] --> admin["Dispatcher administration"]
    admin --> queue
```

## Export results in object storage

**What it protects** · A worker may write the assigned export while the job
is active. It cannot change another job's output or administer storage.
Sharing a dispatcher gives workers no additional rights.

```mermaid
flowchart TD
    worker["Export worker"] --> check["Object store checks role, key and action"]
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

**How it is enforced** · The dispatcher issues a short-lived worker identity
bound to a job. The object store evaluates its write permission against the
destination key. A separate administrative role controls bucket policy.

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
