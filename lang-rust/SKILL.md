---
name: lang-rust
description: >-
  Modern Rust and Cargo coding defaults and non-obvious footguns (error
  handling, async Tokio/mutex & cancellation-safety traps, unsafe invariants,
  checked casts, and clippy hygiene). Use when writing, editing, or reviewing
  Rust / Cargo code, or as a language overlay during diff-review, review-loop,
  or council passes. Language overlay: for bug investigations
  (debug-root-cause), closeout loops (review-loop), or architecture
  (backend-design), lead with that skill and load this alongside.
---

# Rust Best Practices & Footguns

Lean Rust craft focused on reliability, async, and `unsafe` footguns agents
repeatedly introduce. Respect the workspace's `Cargo.toml`, MSRV, feature
matrix, and lint settings first. When used as an overlay during a review or
`council` pass, the primary skill's action mode and gates govern.

## Toolchain & Verification

Use one consistent workspace/member and feature scope (matching CI):
- **Format & lint:** `cargo fmt --check`,
  `cargo clippy --workspace --all-targets -- -D warnings` (add repo feature
  flags such as `--all-features` when CI enables them).
- **Tests:** `cargo test --workspace` (run `cargo miri test` when editing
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
