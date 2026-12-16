---
name: lang-go
description: >-
  Modern Go coding defaults, non-obvious footguns (context propagation,
  goroutine lifecycles, error wrapping, net/http & resource cleanup, slice
  aliasing, typed-nil interfaces, race detection), module/package layout, and
  dependency choices for services, CLIs, and tests.
  Use when writing, editing, or reviewing Go code, selecting dependencies, or
  as a language overlay during diff-review, review-loop, or council passes.
  Leads for Go-specific layout questions (package placement, local import
  cycles, internal visibility). For bug investigations (debug-root-cause),
  closeout loops (review-loop), multi-package restructures (refactor-scratch),
  or whole-service architecture (backend-design), lead with that skill and
  load this alongside.
---

# Go Best Practices & Footguns

Lean modern Go craft focused on concurrency and reliability traps agents
repeatedly introduce. Respect the repo's `go.mod` version and linter config
first. When used as an overlay during a review or `council` pass, the primary
skill's action mode and gates govern.

## Toolchain & Verification

When execution is permitted by the active task or primary skill's action mode,
run the repository's own CI/Makefile checks first. When none exist, fall back
to these per affected Go module (or workspace-aware entry point):
- **Format:** `gofmt -l .` must produce **empty output** (`gofmt -l` exits `0`
  even when listing unformatted files).
- **Vet & lint:** `go vet ./...` and `golangci-lint run` (when configured).
- **Tests:** `go test -race ./...` (if `-race` is unsupported on the target
  OS/arch/toolchain, report race coverage as unrun and execute `go test ./...`).

## High-Signal Footguns & Idioms

1. **Propagate `context.Context`; never store it in structs.** Pass `ctx` as
   the first parameter to I/O, RPC, DB, and cancelable work, and `defer
   cancel()` immediately after `context.WithTimeout` / `WithCancel`.
2. **Bound every goroutine's lifetime.** Never fire-and-forget `go func()`
   without a cancellation signal and wait (`errgroup.WithContext` or
   `sync.WaitGroup`). Select on `ctx.Done()` around channel sends/receives so
   senders cannot leak forever when receivers exit early.
3. **Wrap errors properly and check write `Close()` errors.** Wrap with
   `fmt.Errorf("op: %w", err)` and inspect via `errors.Is` / `errors.As` (never
   `err ==` or string matching). Check `Close()` errors on writable files and
   streams — a bare deferred `f.Close()` silently drops flush failures.
4. **Harden `net/http` clients and servers.**
   - Never use `http.DefaultClient` or `http.Get` in production (infinite
     timeout); construct an explicit `&http.Client{Timeout: ...}` with
     transport timeouts.
   - `defer resp.Body.Close()` after checking `err == nil`, and drain bounded
     unread bodies (`io.Copy(io.Discard, io.LimitReader(...))`) so keep-alive
     connections are reused.
   - Set `ReadHeaderTimeout` and `IdleTimeout` on `http.Server`.
5. **Avoid `defer` inside loops and timer leaks.** `defer` runs on function
   return, not per iteration — extract the loop body into a helper. Always
   `defer ticker.Stop()` on `time.NewTicker`.
6. **Watch slice aliasing and typed-nil interfaces.**
   - To return independently owned slice storage, copy with `slices.Clone(s)`
     (Go 1.21+, or explicit `make`+`copy`; note cloning is shallow for pointer
     elements). Full-slice capacity clipping (`s[:n:n]`) only forces `append`
     to reallocate — indexed writes `s[0] = x` still mutate the shared backing
     array.
   - Returning a typed `nil` pointer as an `error` or interface creates a
     non-nil interface (`err != nil` is true) — return untyped `nil`.
7. **Keep interfaces small and consumer-owned.** Define 1–3 method interfaces
   at the consumer side instead of exporting giant producer interfaces.

## Module & Package Layout

When creating a new Go module or application, extracting packages, fixing import
cycles, or reviewing package boundaries, read
[references/package-layout.md](references/package-layout.md). Skip it for
routine edits inside existing packages or diffs that don't add, move, or
re-export packages.

## Dependency Selection

When choosing a Go dependency, read
[references/package-selection.md](references/package-selection.md) for
preferred packages and when to use them.
