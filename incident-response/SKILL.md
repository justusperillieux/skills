---
name: incident-response
description: >-
  Run structured mitigation-first triage during live production or security
  incidents (outages, degraded services, credential leaks, suspected
  compromise), draft crisp stakeholder updates, and write or review blameless
  postmortems (RCAs) with evidence-backed timelines and systemic action items.
  Use when coordinating an active incident, stabilizing an outage (load
  data-migrations for live schema-lock outages, networking for network faults,
  or security-audit for exploit/exposure analysis), drafting status updates, or
  writing/reviewing a postmortem. For multi-agent postmortem reviews, start
  with council. Not for offline bug debugging outside an active incident
  (debug-root-cause), hypothetical assume-breach or pre-mortem exercises with
  no live incident (red-team), or long-term monitoring setup (observability).
---

# Incident Response & Blameless Postmortems

During a live incident, **stop the bleeding first — root-cause second**. A
2-minute rollback beats a 45-minute deep dive while users are down. After
recovery, write a **blameless, evidence-backed postmortem** that fixes the
system conditions that allowed the outage rather than blaming the operator.

## Mode & hard safety gate

- **Live triage / mitigation:** follow Workflow A; prioritize impact reduction
  and evidence preservation.
- **Postmortem (author or review-only):** confirm target path (repo doc,
  scratch file, or inline reply) and follow Workflow B; in review-only mode,
  return ranked evidence-linked gaps without editing.
- **Hard safety gate:** never execute live mitigations (rollbacks, traffic
  shifts, pod restarts, DB failovers, credential revocations, firewall changes,
  scaling, or external status-page posts) without naming the approver,
  presenting the exact command and blast radius, and getting explicit approval.

## Workflow A: Live Triage & Mitigation

1. **Establish command, channel, scope & severity.** Confirm the **incident
   lead**, **authoritative comms channel**, start time (UTC), affected
   services/regions/customers, user-visible symptom, and blast radius. Check
   deploys, config/flag flips, schema migrations, and upstream changes from the
   last hour first. For security incidents (leaked keys, suspected compromise),
   contain exposure immediately and load
   [`security-audit`](../security-audit/SKILL.md) alongside.
2. **Preserve volatile evidence *before* destructive recovery.** Before
   restarting pods, failing over, or rolling back, capture quick ephemeral
   diagnostics (error log slice, metric snapshot, thread/goroutine dump, pod
   events, DB lock/wait snapshot) into an **access-controlled incident record**
   recording source, time range, and capture timestamp. Never paste raw
   secrets or customer PII into shared channels or reviewer briefs.
3. **Propose the fastest safe mitigation.** Prefer reversible, low-risk levers
   in order: (a) revert/roll back the offending deploy or flag, (b) shed load
   or rate-limit, (c) fail over or drain unhealthy nodes/zones, (d) scale
   capacity. State rollback risk and get explicit approval before running.
4. **Send crisp status updates on a cadence.** Name the next update owner and
   UTC time; state only verified facts:
   - **Impact:** affected scope and user-visible symptom.
   - **Status:** `investigating` | `identified` | `mitigating` | `monitoring` |
     `resolved`.
   - **Current action** and **Next update (UTC)**.
5. **Verify recovery with concrete thresholds & window.** Confirm affected SLIs
   (error rate, latency, queue depth) return within target thresholds and stay
   clean across an explicit observation window (e.g., 15–30 min across affected
   cohorts) — never declare resolved solely because a restart finished. If
   impact continues at handoff, require an **acknowledged handoff** to the next
   lead.

## Workflow B: Blameless Postmortem

1. **Reconstruct an evidence-backed UTC timeline.** Cite exact sources (alert,
   deploy SHA, dashboard shift, mitigation command, recovery) and compute:
   - **TTD:** incident start → alert/human detection
   - **TTM:** detection → user impact mitigated
   - **TTR:** detection → full service/backlog recovery
   Label estimated or unknown timestamps explicitly rather than guessing.
2. **Analyze contributing factors — never stop at "human error."** Require
   (a) the immediate trigger, (b) latent conditions that allowed or amplified
   blast radius, (c) why pre-deploy gates, detection, or mitigation lagged, and
   (d) what worked well. Forbid single-cause blame framing.
3. **Write concrete, tracked action items.** Every item specifies **owner**,
   **priority**, **category** (*prevent*, *detect faster*, or *mitigate
   faster*), **tracker link/ID** (or "to file"), and a **verifiable completion
   criterion** — ban vague promises ("be more careful", "improve monitoring").
   Route follow-ups to the matching specialist skill listed in `Fix handoffs`
   below.
4. **Verify completion.**
   - **Done when:** *(live triage)* SLIs clear recovery thresholds across the
     monitoring window (or an acknowledged handoff + preserved evidence record
     exists); *(postmortem author)* UTC timeline is evidence-backed with
     defined TTD/TTM/TTR, strictly blameless analysis, and owner/priority/
     tracker-backed verifiable actions; *(review-only)* ranked evidence-linked
     gaps are delivered without editing.

## Council pack

Use with [`council`](../council/SKILL.md) to review a postmortem before
publishing or locking in follow-up work.

- **Mode:** `critique`
- **Artifact & gates:** draft postmortem plus **redacted** timeline excerpts
  (logs, alerts, PR/deploy links — zero raw PII or secrets). Gate: impact
  summary, UTC timeline, contributing factors, and action items sections are
  present.
- **Rubric:** evidence & timeline accuracy, blameless systems thinking, depth
  of contributing-factor analysis, action-item specificity/leverage, and
  communication clarity.
- **Perspectives:**
  1. **Blameless Systems Thinker** — Flags blame framing, superficial
     single-cause answers, and missing systemic guardrails (pre-deploy checks,
     blast-radius bounds, safe defaults).
  2. **Evidence & Timeline Verifier** — Cross-checks UTC timestamps, TTD/TTM/
     TTR math, estimated vs. verified labels, PII/secret redaction, and
     unverified root-cause leaps.
  3. **Action-Item & Recurrence Skeptic** — Rejects vague or unowned
     follow-ups and asks whether completing the listed actions would actually
     prevent or bound the same outage next quarter.
- **Fix handoffs:** revise the postmortem with `incident-response`; route
  follow-ups to [`observability`](../observability/SKILL.md),
  [`infra-design`](../infra-design/SKILL.md),
  [`data-migrations`](../data-migrations/SKILL.md),
  [`networking`](../networking/SKILL.md),
  [`security-audit`](../security-audit/SKILL.md),
  [`debug-root-cause`](../debug-root-cause/SKILL.md), or
  [`rfc-design`](../rfc-design/SKILL.md).
