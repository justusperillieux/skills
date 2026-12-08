# Council Round Ledger

Copy this template to a scratch file outside the skill directory before logging.

- **Series:** `<name and start date>`
- **Domain skill:** `<skill name>`
- **Mode:** `critique` | `hill-climb` (`fix` | `review-only`)
- **Target bar / cap:** `<e.g. gap >= -0.5 vs best reference, 0 verified high findings; cap 3 rounds>`
- **Frozen reference(s):** `<names/paths or "none (unanchored)">`

## Score & Gap Trend *(hill-climb only)*

| Round | Artifact / SHA | Reviewer (Model / Lens) | Target | Best Ref | Gap (`T - R`) | Verified High | Notes |
|---|---|---|---|---|---|---|---|
| 1 | `<sha>` | `<seat 1>` | — | — | — | 0 | |
| 1 | `<sha>` | `<seat 2>` | — | — | — | 0 | |
| 1 | `<sha>` | `<seat 3>` | — | — | — | 0 | |

## Round `<N>` Summary

### Verified findings & actions
- **[High | consensus or lens]** `<evidence>` — `<issue>` → `<fix applied or commit>`

### Rejected / unverified claims
- `<seat>` claimed `<claim>` at `<location>` — **rejected:** `<actual observed state>`

### Deferred / open tradeoffs
- `<finding>` — `<why deferred or decision needed>`
