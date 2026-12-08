---
name: data-migrations
description: >-
  Design, write, or audit zero-downtime relational SQL schema migrations
  (Postgres, MySQL/InnoDB, SQLite; Alembic, Django, Rails, Prisma, Flyway,
  gh-ost), lock-safe DDL, batched data backfills, expand-and-contract rollouts,
  and migration-related EXPLAIN query/index plans. Use when modifying tables,
  columns, constraints, or indexes on a live or shared database, planning a
  live backfill or schema refactor, or verifying query plans for a migration or
  known slow query. If a migration is causing a live outage right now, start
  with incident-response and use this skill for the lock-safe rewrite. For
  multi-agent migration reviews, start with council. Not for greenfield data
  modeling with no deployed data (backend-design), written migration RFCs
  (rfc-design), open-ended latency tuning (auto-research), non-schema app bugs
  (debug-root-cause), code hygiene (diff-review), or infra provisioning
  (infra-design).
---

# Data Migrations & Query Plans

A careless migration does not just fail — it grabs a table-wide exclusive lock
that queues every application query behind it and turns a 2-second deploy into
an outage. Treat every change on a live database as **backward-compatible with
currently running code, lock-bounded, and safely phased**.

## Mode & hard safety gate

- **Design / write:** produce lock-safe migration SQL/scripts, backfill plan,
  and rollback notes; test on a disposable local/staging copy with realistic
  row counts.
- **Audit-only:** inspect migration files, schema diffs, or `EXPLAIN` output
  without editing; return ranked `file:line` findings with lock mode, blast
  radius, and safe rewrites.
- **Hard safety gate:**
  - Never execute migrations or backfills against live/production databases
    without explicit user approval and a verified fresh backup/snapshot.
  - Always start with plain `EXPLAIN` (never `ANALYZE`) on live databases. Run
    `EXPLAIN ANALYZE` on mutating (`INSERT`/`UPDATE`/`DELETE`) or
    side-effecting statements **only on isolated disposable copies** with
    external integrations disabled (a `ROLLBACK` cannot undo every side effect)
    and an explicit runtime budget.

## Zero-Downtime Migration Rules

1. **Phase breaking changes across separate deploys (expand → backfill → switch
   → contract).** Never drop, rename, or tighten a column/table in the same
   deploy that still reads or writes it. Name the authoritative field during
   dual-write, guard batch updates (`WHERE new_col IS NULL` or atomic trigger)
   against concurrent writers, run a **reconciliation check** before switching
   reads, and state the exact point after which rollback stops being lossless.
2. **Bound lock waits separately from long-running DDL.**
   - *Postgres:* keep `lock_timeout` short (e.g., `2s`) via `SET LOCAL` inside
     transactional DDL or on a dedicated, resettable session for non-
     transactional DDL. Size `statement_timeout` per operation — a blanket 30 s
     timeout aborts healthy `CREATE INDEX CONCURRENTLY` or `VALIDATE
     CONSTRAINT` builds.
   - *MySQL/InnoDB:* set session `lock_wait_timeout` and remember **MySQL DDL
     implicitly commits** open transactions.
   - *SQLite:* set `PRAGMA busy_timeout` and remember table-rebuilding
     `ALTER TABLE` takes a database-wide write lock.
3. **Avoid full-table locks and rewrites on hot tables.**
   - *Indexes:* on **Postgres**, run `CREATE/DROP INDEX CONCURRENTLY` outside a
     transaction block (note partitioned tables require concurrent builds per
     partition then attach); check `pg_index.indisvalid` afterward and drop any
     `INVALID` index before retrying (an `INVALID` `UNIQUE` index still
     enforces uniqueness and slows writes). On **MySQL**, specify
     `ALGORITHM=INPLACE, LOCK=NONE` (or use `gh-ost` / `pt-online-schema-change`
     for large table copies).
   - *Constraints:* on **Postgres**, verify legacy writers already satisfy the
     rule **before** adding `NOT VALID` (new writes are checked immediately!),
     commit the `NOT VALID` addition, then run `VALIDATE CONSTRAINT` in a
     **separate transaction** (`SHARE UPDATE EXCLUSIVE`; note FKs lock both
     referenced and referencing tables). On Postgres < 18, keep the validated
     `CHECK (col IS NOT NULL)` in place through `SET NOT NULL`. On **MySQL**,
     use `NOT ENFORCED` where supported before enforcing.
   - *Defaults & column types:* on **Postgres 11+**, adding a column with a
     non-volatile default evaluated at statement time avoids a full table
     rewrite (still acquires a brief table lock); volatile defaults (`random()`,
     `clock_timestamp()`, `gen_random_uuid()`) and most `ALTER COLUMN TYPE`
     changes rewrite the table under `ACCESS EXCLUSIVE` — use expand-and-
     contract instead.
4. **Backfill with keyset pagination, never `OFFSET`.** Batch by primary-key
   ranges (`WHERE id > $last_id ORDER BY id LIMIT 1000`), advance the checkpoint
   only after commit, throttle between batches to protect replication lag and
   autovacuum, and keep batches resumable and idempotent.
5. **Verify query plans before shipping index/query changes.** Run plain
   `EXPLAIN` first, then engine-appropriate execution plans on realistic data
   (*Postgres* `EXPLAIN (ANALYZE, BUFFERS)`, *MySQL* `EXPLAIN ANALYZE`,
   *SQLite* `EXPLAIN QUERY PLAN`) to catch full scans, high `Rows Removed by
   Filter`, wrong composite index column order, and regressions on existing
   queries.

## Workflow

1. **Map engine, version, table size & live callers.** Identify DB engine +
   version, approximate row counts, and every service/worker/replica touching
   the affected tables.
2. **Audit or author against Rules 1–5.** Confirm runner transaction mode
   (disable wrapping transactions for `CONCURRENTLY`), split unsafe drops or
   renames into separate deploys, and verify writer compatibility.
3. **Test on realistic data & verify plans.** On a disposable copy, verify
   forward migration, old-code + new-schema compatibility, backfill
   idempotency/reconciliation, and query plans.
4. **Document rollback & operational bounds.**
   - **Done when:** *(design/write)* migrations apply cleanly on a disposable
     copy with Rules 1–5 satisfied, compatibility/plan checks pass, and
     rollback bounds are explicit; *(audit-only)* ranked `file:line` findings
     with lock modes and safe rewrites are delivered.

## Council pack

Use with [`council`](../council/SKILL.md) to audit high-risk schema changes,
large backfills, or query-plan refactors.

- **Mode:** `both`
- **Artifact & gates:**
  - *Schema/backfill change:* migration SQL/files, target schema, affected app
    read/write call sites, engine/version, and table sizes. Gate: migrations
    apply cleanly on a disposable copy and compatibility/app tests pass.
  - *Query/index-only change:* target SQL, schema/indexes, representative
    parameters, and `EXPLAIN` output. Gate: plan output matches target schema
    and engine version.
- **Reference & anchor:** *(for `hill-climb`)* compare against a clean
  expand-contract migration in the repo (or `none (unanchored)`). `10` =
  zero-downtime phased rollout, bounded locks, resumable reconciled backfill,
  verified plans, clear rollback; `7` = safe at current scale with minor
  missing timeouts or phasing polish; `5` = risks brief stalls or brittle
  backfill; `<5` = full-table lock, same-deploy breaking drop, or data loss.
- **Rubric:** lock & outage safety, expand-contract backward compatibility,
  backfill idempotency & reconciliation, query/index plan efficiency, and
  rollback clarity.
- **Perspectives:**
  1. **Lock & Zero-Downtime Auditor** — Checks engine-appropriate lock timeouts
     and non-blocking DDL guards (e.g., Postgres `CONCURRENTLY`/`NOT VALID`/
     `lock_timeout`, MySQL `ALGORITHM=INPLACE, LOCK=NONE` & implicit commit).
  2. **Data Integrity & Backfill Engineer** — Audits dual-write races,
     `NOT VALID` writer compatibility, keyset batching, reconciliation gates,
     replication lag, and partial-failure resumability.
  3. **Query Plan & Rollback Reviewer** — Checks composite index order, plan
     filter/buffer waste, old-code compatibility during rolling deploys, and
     exact rollback cutoff points.
- **Fix handoffs:** revise migrations with `data-migrations`, update app
  queries/models via [`backend-design`](../backend-design/SKILL.md) /
  [`refactor-scratch`](../refactor-scratch/SKILL.md), and audit diffs via
  [`diff-review`](../diff-review/SKILL.md).
