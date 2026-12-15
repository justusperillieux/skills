---
name: lang-rust
description: >-
  Modern Rust and Cargo coding defaults, non-obvious footguns (error handling,
  async Tokio/mutex & cancellation-safety traps, unsafe invariants, checked
  casts, clippy hygiene), and crate/module/workspace layout. Use when writing,
  editing, or reviewing Rust / Cargo code, or as a language overlay during
  diff-review, review-loop, or council passes. Leads for Rust-specific layout
  questions (crate/workspace placement, local dependency cycles, module
  visibility); for bug investigations (debug-root-cause), closeout loops
  (review-loop), multi-crate restructures (refactor-scratch), or whole-service
  architecture (backend-design), lead with that skill and load this alongside.
---

# Rust Best Practices & Footguns

Lean Rust craft focused on reliability, async, and `unsafe` footguns agents
repeatedly introduce. Respect the workspace's `Cargo.toml`, MSRV, feature
matrix, and lint settings first. When used as an overlay during a review or
`council` pass, the primary skill's action mode and gates govern.

## Toolchain & Verification

When execution is permitted by the active task or primary skill's action mode,
run the repository's own CI/Makefile/xtask checks first. When none exist, fall
back to one consistent workspace/package, target, and feature scope (matching CI
and repo lint policy):
- **Format & lint:** `cargo fmt --all --check` for workspace-wide checks (or
  `cargo fmt -p <package> --check` for package-scoped checks),
  `cargo clippy <scope-flags> --all-targets -- -D warnings` (omit `-D warnings`
  if the repo lint policy does not deny warnings; default `<scope-flags>` is
  `--workspace` plus any CI feature flags).
- **Tests:** `cargo test <scope-flags>` (run `cargo miri test` when editing
  `unsafe` code if the project's toolchain supports Miri; otherwise note Miri
  as unrun).

## High-Signal Footguns & Idioms

1. **No panicking paths on untrusted or runtime input.** Never use `.unwrap()`,
   `.expect()`, or unchecked slice indexing `xs[i]` outside tests or provably
   infallible invariants (document the invariant when `.expect()` is truly
   justified). Propagate with `?`, `.get()`, or `Result`.
2. **Choose the right error crate and boundary.** Use structured typed errors
   (`thiserror`) in libraries so callers can match variants; use `anyhow` (or
   equivalent) with `.context(...)` in binaries/CLIs.
3. **Avoid async runtime deadlocks, starvation, and cancellation bugs.**
   - Never hold a `std::sync::MutexGuard` / `RwLock` guard across an `.await`
     point — scope the lock tightly, or use an async lock only when holding
     across `.await` is genuinely required.
   - Never run blocking CPU work or sync file/network I/O directly on a Tokio
     worker thread — offload to `tokio::task::spawn_blocking`.
   - Futures inside `tokio::select!` can be **cancelled at any `.await`** —
     ensure dropped branches leave shared state consistent (cancellation
     safety).
4. **Guard `unsafe` and integer conversions.**
   - Every `unsafe { ... }` block requires a `// SAFETY:` comment proving every
     precondition the callee relies on; wrap FFI/raw pointers behind a small
     sound safe abstraction.
   - Prefer `TryFrom`/`TryInto` and `checked_*`/`saturating_*` arithmetic over
     lossy `as` casts that silently truncate or wrap across 32/64-bit targets.
5. **Prevent silent drops and `Drop` panics.** Do not discard `#[must_use]`
   results (especially `Result` / channel sends), and never panic inside
   `Drop::drop` (double-panicking aborts the process).

## Crate, Module & Workspace Layout

When creating a new Rust package or workspace, splitting modules or crates,
resolving cyclic dependencies, or reviewing crate/module visibility layout, read
[references/package-layout.md](references/package-layout.md). Skip it for
routine edits inside existing modules or diffs that don't add, move, or
re-export modules or crates.
