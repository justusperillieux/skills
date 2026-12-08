---
name: lang-swift
description: >-
  Modern Swift (Swift 6 strict concurrency) coding defaults and non-obvious
  footguns (actor/MainActor isolation, Sendable, actor reentrancy, structured
  concurrency, SwiftUI state ownership, lifecycle cancellation, and typed
  throws). Use when writing, editing, or reviewing Swift code (SwiftUI, AppKit,
  UIKit, or SwiftPM packages), or as a language overlay during diff-review,
  review-loop, or council passes. Language overlay: for bug investigations
  (debug-root-cause), closeout loops (review-loop), or UI/UX work (ui-design,
  ux-audit), lead with that skill and load this alongside.
---

# Swift Best Practices & Footguns

Lean Swift 6 craft focused on concurrency, state ownership, and lifecycle traps
where agents often fall back to outdated Swift 5 patterns. Respect the
project's `Package.swift` / Xcode settings and minimum OS deployment target
first. When used as an overlay during a review or `council` pass, the primary
skill's action mode and gates govern.

## Toolchain & Verification

Select commands by **target platform** (an iOS-only Swift package cannot run
via host `swift build`):
- **macOS/Linux SwiftPM packages:** `swift build` and `swift test` (with strict
  concurrency checking enabled when supported).
- **Apple app / iOS / Xcode schemes:** `xcodebuild build` and `xcodebuild test`
  using the repo's pinned `-scheme` and `-destination` (SDK/simulator) from CI.

## High-Signal Footguns & Idioms

1. **Design for Swift 6 strict concurrency — no `@unchecked Sendable` crutches.**
   - Prefer immutable value types (`struct`, `enum`) for compiler-verified
     `Sendable` conformance.
   - Isolate UI state/view models on `@MainActor` and mutable shared state in
     an `actor`. Use `@unchecked Sendable` only around a real lock with a
     thread-safety comment (`Synchronization.Mutex` requires **macOS 15 /
     iOS 18+**; `OSAllocatedUnfairLock` is **Apple-only, macOS 13 / iOS 16+**;
     use `NSLock` or platform locks for older Apple or Linux targets).
2. **Respect actor reentrancy and structured concurrency.**
   - Actor state can change across every `await` suspension point — re-check
     invariants after `await` rather than assuming pre-`await` state still
     holds.
   - Prefer `async let` and `withThrowingTaskGroup` over unstructured `Task {}`
     or `Task.detached` (which drops priority, actor context, and cancellation
     propagation). Check `Task.isCancelled` / `try Task.checkCancellation()` in
     long loops.
3. **Cancel long-lived tasks at explicit lifecycle boundaries.** Capturing
   `[weak self]` alone does **not** prevent leaks if an unbounded async loop
   promotes `self` to a strong reference before awaiting — cancel stored `Task`
   handles explicitly on teardown (e.g., `onDisappear`, `.task` modifier, or
   `stop()`), not solely inside `deinit`.
4. **Use modern SwiftUI state ownership *(macOS 14 / iOS 17+)*.**
   - Prefer `@Observable` + `@State` / `@Bindable` over legacy
     `ObservableObject` + `@StateObject` / `@ObservedObject`.
   - Never initialize a reference-type `@ObservedObject` inline inside a `View`
     body (re-created on every redraw — use `@State` / `@StateObject`).
5. **Avoid silent `try?` and cooperative-pool blocking.** Propagate `throws`
   (or typed throws where callers switch on specific errors); reserve `try?`
   only when failure is genuinely equivalent to `nil`. Never call
   `DispatchQueue.main.sync`, blocking semaphores, or sync I/O on Swift
   Concurrency's cooperative thread pool.
