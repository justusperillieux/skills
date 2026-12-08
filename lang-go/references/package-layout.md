# Go Module & Package Layout

Use the simplest layout that preserves clear dependency direction. Treat Ben
Johnson's Standard Package Layout as a useful application-design heuristic, not
as a mandatory or official Go standard.

## Inspect before designing

1. Inspect every `go.work` and `go.mod`, including the `go` and `toolchain`
   directives.
2. Map existing packages, imports, commands, generated code, and public APIs.
3. Identify whether the repository is a library, one command, multiple commands,
   or a dependency-heavy application.
4. Preserve established project conventions unless they cause a concrete
   problem or the user explicitly requests a redesign.

Never introduce language features, standard-library APIs, module directives, or
tooling that require a Go version newer than the applicable module's `go`
directive. A newer installed compiler does not raise the project's language
version. Respect per-file version build constraints and the repository's
`toolchain` directive.

## Choose the minimum layout

- Keep a small library as one root package.
- Keep a small command as one `package main` when supporting packages add no
  useful boundary.
- Put private supporting packages under `internal/`. In Go, `internal` restricts
  imports to packages rooted at the parent directory of `internal` (matching
  that import-path prefix in module mode), not merely to the same module—verify
  all intended importers live under that parent before moving a package into a
  nested `internal/`.
- Use `cmd/<binary>/` when the module produces multiple binaries or when a thin
  composition root materially improves a larger application.
- Create a new package only when it owns a cohesive concept, isolates a
  dependency, provides an import boundary, or is independently reusable.
- Avoid generic layer directories such as `models`, `controllers`, `handlers`,
  `services`, or `utils` unless those names describe genuinely cohesive
  packages.

Do not create `pkg/`, `internal/`, `cmd/`, or a domain package merely to match a
template.

## Apply dependency-oriented application boundaries

For a dependency-heavy application, prefer this direction:

```text
cmd/<binary>  ──wires──>  adapters  ──implement/use──>  domain contracts
```

- Keep domain types and rules independent of databases, transports, frameworks,
  cloud SDKs, and other implementation details.
- Group adapter packages by the dependency or protocol they isolate, such as
  `postgres`, `http`, `stripe`, or `gcp`, when that produces a coherent API.
- Let adapters depend inward on domain types. Do not make the domain import its
  adapters.
- Keep `main` small: parse process-level configuration, construct dependencies,
  connect adapters, start the application, and handle lifecycle concerns.
- Layer implementations through small contracts when useful, such as a cache
  wrapping a persistent store.
- Keep consumer-owned small interfaces per [`../SKILL.md`](../SKILL.md); place a
  contract in the domain package only when it is genuinely part of the shared
  domain language.
- Prefer constructor injection and ordinary Go values over service locators,
  global registries, or dependency-injection frameworks.

## Name packages and APIs

- Use short, lower-case, single-word package names when possible.
- Name packages for what they provide, not for a broad implementation category.
- Avoid stutter such as `users.User` or `http.HTTPHandler`.
- Keep exported APIs minimal so external modules do not couple to internals.
- Avoid import aliases except to resolve a real collision or clarify an
  otherwise misleading package name.

## Design tests with the boundary

- Keep tests beside the package they exercise.
- Prefer small hand-written fakes or function fields for narrow contracts.
- Share a `mock` or test-support package only when multiple packages truly reuse
  the same stable test contract; do not centralize every mock by default.
- Test adapters against their real protocol boundary where practical, and test
  domain rules without external systems.
- Avoid exporting production internals solely for tests.

## Proposing a restructuring

When proposing or reviewing a restructuring, show the smallest useful directory
tree and the intended dependency direction, and explain which concrete problem
each new package solves. If no split is justified, recommend keeping the current
layout.

## Layout verification

When execution is permitted by the active task or primary skill's action mode,
follow the verification precedence in [`../SKILL.md`](../SKILL.md) (project
checks first, baseline fallbacks second) without silently changing tool versions
or dependency files. To verify package discovery and exact import edges under
the repository's build settings, run `go list -deps -json ./...` from each
affected module root (or pass explicit member patterns from a `go.work`
workspace root; add `-test` when test imports are in scope) and inspect
`ImportPath` and `Imports`.

## Sources

- [Standard Package Layout](https://www.gobeyond.dev/standard-package-layout/)
  (Ben Johnson) — dependency-oriented application heuristic.
- [Organizing a Go module](https://go.dev/doc/modules/layout) — official layout
  guidance.
- [Go Modules Reference](https://go.dev/ref/mod),
  [Go Toolchains](https://go.dev/doc/toolchain), and
  [Internal Directories](https://pkg.go.dev/cmd/go#hdr-Internal_Directories) —
  module, language-version, and `internal/` visibility rules.
- [Effective Go: package names](https://go.dev/doc/effective_go#package-names) —
  package naming conventions.
