---
name: observability
description: >-
  Design, instrument, or audit production observability — SLIs/SLOs, structured
  logging, Prometheus/OpenTelemetry/Datadog metrics and distributed tracing,
  multiplicative cardinality safety, dashboards, and actionable low-noise
  alerting. Use when adding telemetry to a service, fixing alert fatigue or
  noisy pages, reviewing Prometheus/OTel/Grafana alert rules or dashboards
  (even when shipped as Helm/CRDs), or closing blind spots in production
  monitoring. For multi-agent / separate-session observability reviews, start
  with council instead. Not for live outage mitigation or postmortems
  (incident-response), general backend architecture (backend-design), or
  non-telemetry Terraform/Kubernetes stack management (infra-design).
---

# Observability

Observability exists to **answer unknown failure questions quickly without
waking humans for noise**. Extra metrics and chatty logs usually make incidents
*harder* to diagnose and inflate telemetry bills — optimize for bounded
cardinality, correlated signals, and symptom-based alerting.

## Mode

- **Design / instrument:** add or refine SLIs/SLOs, metrics, structured logs,
  traces, dashboards, and alert rules in code/config.
- **Audit-only:** inspect instrumentation, alert rules, and dashboard configs
  without editing; return ranked `file:line` findings (cardinality traps, blind
  spots, noisy alerts) with concrete fixes.

## Core Observability Rules

1. **Budget multiplicative metric cardinality ruthlessly.** Cardinality is
   **multiplicative**: `distinct(label_1) × distinct(label_2) × buckets ×
   targets`. Never place unbounded or high-cardinality values (`user_id`,
   unbounded `tenant_id`, `request_id`, `pod_ip`, raw URL paths with IDs,
   exception strings) into metric labels/attributes. Use normalized route
   templates (`/orders/:id`) and bounded status classes in metrics; keep
   high-cardinality IDs in **structured logs and trace spans**.
2. **Alert on user-impacting symptoms, never noisy causes.**
   - **Page** only when an SLO error budget is burning (multi-window,
     multi-burn-rate alerts) or hard saturation is imminent *and* an on-call
     human has a concrete action to take now.
   - Demote transient spikes, single pod restarts, or raw CPU thresholds to
     dashboards or low-urgency tickets. Every paging alert links to a runbook
     (or states the exact first triage check) and includes soak/pending
     durations (e.g., Prometheus `for:`).
3. **Emit wide, correlated structured logs — not chatty play-by-play.**
   - Emit structured JSON with consistent correlation fields (`trace_id`,
     `span_id`, `request_id`, `service`, `env`, `version`, `outcome`,
     `duration_ms`).
   - Prefer one canonical wide-event log per request/job over scattered `INFO`
     lines; log errors once at the handling boundary (do not log and re-throw
     at every layer). Redact secrets, tokens, and PII before emission (defer
     deep exposure audits to [`security-audit`](../security-audit/SKILL.md)).
4. **Follow ecosystem metric naming, units, and histogram aggregation.**
   - *Backend-agnostic invariants:* record explicit units, monotonic counters,
     and aggregatable raw histograms/sketches — **never average pre-computed
     client-side quantiles** across pods. Note that `sum / count` computes a
     **mean**, not a percentile.
   - *Prometheus / OpenMetrics:* snake_case with base SI suffixes (`_seconds`,
     `_bytes`, `_total`); aggregate classic histograms keeping `le`
     (`histogram_quantile(0.95, sum by (le) (rate(...)))`), use explicit
     threshold buckets for classic latency SLIs, or aggregate native histograms
     directly.
   - *OpenTelemetry:* dot-separated semantic names
     (`http.server.request.duration`) with separate `unit` metadata — **never**
     bake `_total` or `_seconds` into OTel instrument names (exporters append
     them, causing `_total_total` / `_seconds_seconds`).
   - *Vendor distribution sketches (e.g., Datadog):* emit distribution metrics
     so percentiles aggregate accurately server-side.
5. **Propagate trace context and engineer tail sampling honestly.** Pass W3C
   `traceparent` across HTTP, gRPC, queues, and background jobs. Tail sampling
   does **not** automatically retain 100% of error/slow traces if spans split
   across collectors, arrive late, or overflow buffers — route spans by
   `trace_id` to consistent gateway collectors, size decision windows/buffers,
   and measure actual retained error/slow traces and dropped spans.
6. **Build dashboards around RED & USE.** Every service dashboard starts with
   **RED** (Rate, Errors, Duration) and every resource starts with **USE**
   (Utilization, Saturation, Errors). Cut vanity panels that answer no triage
   question.

## Workflow

1. **Define user-facing SLIs & critical failure paths.** Name 2–4 core
   operations, their availability/latency/freshness SLIs, and downstream
   dependencies that can fail silently.
2. **Audit or wire telemetry, alerts & dashboards against Rules 1–6.**
3. **Validate rules and behavior.** Run syntax checks and alert unit tests
   where applicable (for Prometheus: `promtool check rules <rules.yml>` for
   syntax AND `promtool test rules <tests.yml>` covering burn, recovery,
   missing data, and low-traffic edge cases — syntax checks alone miss bad
   paging logic).
   - **Done when:** *(design/instrument)* telemetry builds/passes tests,
     applicable rule syntax + unit tests pass, and Rules 1–6 hold;
     *(audit-only)* ranked `file:line` findings and concrete fixes are
     delivered.

## Council pack

Use with [`council`](../council/SKILL.md) to audit a service's telemetry,
SLOs, alert rules, and dashboards.

- **Mode:** `both`
- **Artifact & gates:** instrumentation code, OpenTelemetry/Prometheus/Datadog
  configs, alert rules, alert unit tests, and dashboard specs. Gate: build/
  tests pass and applicable rule validators (`promtool check rules` / `test
  rules`) pass.
- **Reference & anchor:** *(for `hill-climb`)* compare against the team's
  best-instrumented service (or `none (unanchored)`). `10` = bounded
  multiplicative cardinality, clean RED/USE dashboards, zero-noise SLO paging,
  correlated logs/traces; `7` = solid basics with mild alert noise or partial
  trace propagation; `5` = chatty logs, cause-based pages, or cardinality
  risks; `<5` = blind to user outages, unbounded label bombs, or unredacted
  secrets in logs.
- **Rubric:** cardinality & cost safety, alert signal-to-noise (SLO alignment),
  log/trace correlation & sampling rigor, metric/histogram correctness, and
  triage usability.
- **Perspectives:**
  1. **On-Call & Alert-Fatigue Skeptic** — Challenges every paging alert
     ("would waking someone at 3 AM change anything?"), checks burn/recovery/
     low-traffic test coverage, missing runbooks, and silent blind spots.
  2. **Cardinality & Telemetry Architect** — Budgets multiplicative series
     fan-out, catches OTel-vs-Prometheus double-suffixing, wrong histogram
     aggregation, averaged quantiles, and duplicate error logging.
  3. **Triage & Correlation Engineer** — Walks a hypothetical production outage
     using only the defined dashboards, logs, and traces to catch broken
     `traceparent` propagation, tail-sampling drops, or missing context.
- **Fix handoffs:** apply instrumentation/alert edits with `observability`,
  wire collector/alert infra via [`infra-design`](../infra-design/SKILL.md),
  deep exposure audits via [`security-audit`](../security-audit/SKILL.md), and
  close out via [`review-loop`](../review-loop/SKILL.md).
