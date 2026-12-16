# Threat Model

## Scope and deployment

- Deployment, repository, or design and revision
- Environments, components, administrative scope, and exclusions
- Existing security model and verified deployment facts with citations
- Load-bearing assumptions and the evidence needed to resolve them

## Assets and actors

List the data, identities, privileged operations, and shared resources at risk.
For each material actor give the access, inputs, and privileges they start with.

## Data flow and trust boundaries

Replace the virtualized workload example and its rows with the actual flows.
For a simple API, the table alone can describe caller → API → data store.
Use the same boundary IDs throughout. Label each flow with the data or
authority transferred. Cite evidence for each control and its deployment
status in the target environment.

```mermaid
flowchart LR
  subgraph tenant["Tenant zone"]
    Tenant["Tenant client"]
  end
  subgraph management["Management plane"]
    API["Workload API"]
    Scheduler["Scheduler"]
  end
  subgraph compute["Compute host"]
    Agent["Host agent"]
    VMM["Virtual machine monitor"]
    Kernel["Host kernel and devices"]
  end
  subgraph workload["Guest zone"]
    Guest["Tenant VM"]
  end
  subgraph services["Shared services"]
    Store["Image and snapshot storage"]
    Network["Workload network"]
  end
  Tenant -->|"B1. Workload request"| API
  API -->|"B2. Delegated job specification"| Scheduler
  Scheduler <-->|"B3. Assignment and host status"| Agent
  Agent -->|"B4. VM configuration and launch"| VMM
  Guest <-->|"B5. Guest device I/O"| VMM
  VMM <-->|"B6. Host I/O and resource access"| Kernel
  Agent <-->|"B7. Image and snapshot operations"| Store
  Guest <-->|"B8. Workload traffic"| Network
```

| Boundary | Components, actor, and flow | Protected asset or action | Control and owner | Design or implementation | Deployment status | Evidence |
|----------|-----------------------------|---------------------------|-------------------|--------------------------|-------------------|----------|
| B1 | | | | | | |
| B2 | | | | | | |
| B3 | | | | | | |
| B4 | | | | | | |
| B5 | | | | | | |
| B6 | | | | | | |
| B7 | | | | | | |
| B8 | | | | | | |

## Security goals

| Goal ID and boundary | Testable security property | Verification criterion |
|----------------------|----------------------------|------------------------|
| G1 / B1 | | |

## Prioritized threats

| Goal and boundary | Actor and condition | Impact, blast radius, and priority | Deployment status and mitigation | Verification action | Residual risk and owner |
|-------------------|---------------------|------------------------------------|----------------------------------|---------------------|-------------------------|
| G1 / B1 | | | | | |

## Open questions and review priorities

- For each unknown, state how it changes the model and what evidence resolves it.
- Identify the boundaries and controls that future security reviews should prioritize.
