# Rust Package, Crate & Workspace Layout

Use the smallest Cargo layout that preserves cohesion, a clear public API, and
one-way dependencies. Cargo supplies target-placement conventions, not an
application architecture.

## Inspect before designing

1. Inspect the root and member `Cargo.toml` files, including `[workspace]`,
   `edition`, `rust-version`, targets, features, and path dependencies.
2. Inspect `rust-toolchain` or `rust-toolchain.toml`, CI toolchains, and the
   repository's formatting, linting, and test configuration.
3. Map packages, crate roots, module declarations, public re-exports, binary
   targets, examples, integration tests, benchmarks, and build scripts.
4. Identify whether the repository is one library, one application, a package
   with both library and binary targets, or a multi-package workspace.
5. Preserve established conventions unless they cause a concrete problem or
   the user explicitly requests a redesign.

Do not introduce syntax, standard-library APIs, editions, Cargo features, or
tooling newer than the project's supported Rust version. Treat `rust-version`
as the declared MSRV when present, and also honor any pinned toolchain or older
CI jobs. A newer installed compiler does not raise the project's support floor.

## Choose the minimum layout

- Keep package, crate, module, and workspace boundaries distinct—do not mistake
  a file split for a new crate or package, and do not add a workspace merely to
  organize files.
- Keep a small library in `src/lib.rs` and a small application in `src/main.rs`.
- Split a module into another file only when cohesion or navigation improves.
- For a package with both a library and executable, keep reusable behavior in
  the library crate and keep binary roots (`src/main.rs`, `src/bin/`) focused on
  process configuration, dependency wiring, startup, and lifecycle handling.
- Put additional executables in `src/bin/`; use `src/bin/<name>/main.rs` when
  an executable needs multiple private modules.
- Put integration tests in `tests/`, examples in `examples/`, and benchmarks in
  `benches/` — do not create those directories before they are useful.
- Use `kebab-case` for binary, example, benchmark, and integration-test target
  names, and `snake_case` for modules, unless compatibility requires otherwise.
- Add a workspace or extract a package only when it needs an independently
  useful API, dependency or feature boundary, compilation boundary, release
  lifecycle, procedural macro crate, or platform-specific isolation.
- Keep mutually dependent production code in one crate or redesign the
  ownership: the normal package dependency graph must remain acyclic.

Do not create `crates/`, a workspace, or generic `models`, `controllers`,
`services`, or `utils` modules merely to match a template. Prefer modules named
for cohesive domain concepts or capabilities, and keep related data and
behavior close together.

## Shape the module tree deliberately

- Declare each external file module once with `mod`; use paths and `use` from
  other modules rather than redeclaring it.
- Prefer the modern layout `foo.rs` with children in `foo/bar.rs`. The older
  `foo/mod.rs` form remains supported, but do not mix styles without a local
  reason.
- Keep items private by default. Use the narrowest visibility that fits
  (`pub(super)`, `pub(crate)`) before making an item fully `pub`.
- Design library paths for callers: use deliberate `pub use` re-exports from
  `lib.rs` or module fronts to keep storage layout private so files can be
  rearranged without mirroring every filesystem level in the public API.
- Add a `prelude` only when a crate has a well-established group of commonly
  imported traits or types; avoid wildcard-heavy preludes for small crates.
- Use `#[path]` only for a concrete compatibility or generated-code need;
  normal module paths are easier to navigate.

When a package has both `src/lib.rs` and `src/main.rs`, do not declare the same
application modules independently in both crate roots. Import the library crate
from `main.rs` using its library target name from `[lib] name` in `Cargo.toml`
(or `cargo metadata` — by default, the package name with hyphens normalized to
underscores) so code is compiled and tested through one module tree.

## Apply dependency-oriented boundaries

For a dependency-heavy application, prefer this direction:

```text
binary target  ──wires──>  adapters  ──implement/use──>  core contracts
```

- Keep domain rules independent of databases, transports, frameworks, and
  vendor SDKs when that separation reflects the application.
- Group adapters by the dependency or protocol they isolate when this creates
  a cohesive module or crate.
- Let outer code depend inward. Do not introduce a workspace crate for every
  conceptual layer; modules often provide enough encapsulation.
- Use traits at consuming boundaries when substitution or abstraction is
  actually needed; do not create a trait for every implementation by default.

## Design tests with the boundary

- Keep unit tests beside the module they exercise in `#[cfg(test)]` modules;
  they can test private implementation details.
- Use `tests/` for integration tests that exercise the library as an external
  crate through its public API.
- Give a multi-file integration test its own `tests/<name>/main.rs` directory
  so helper files do not become separate test crates accidentally.
- Keep shared integration-test support in a submodule such as `tests/common/`
  only when multiple test targets genuinely reuse it.
- Use examples and doctests to validate intended public usage when appropriate.
- Avoid widening production visibility solely for tests.

## Proposing a restructuring

When proposing or reviewing a restructuring, show the smallest useful directory
tree, name each crate root, and state the intended dependency direction. Explain
which concrete problem each new module or package solves. If no split is
justified, recommend keeping the current layout.

## Layout verification

When execution is permitted by the active task or primary skill's action mode,
follow the verification precedence in [`../SKILL.md`](../SKILL.md) (project
checks first, baseline fallbacks second) without silently changing feature
flags, target selection, or lint policy. Inspect `workspace_members` and
`packages[].targets` (`name`, `kind`, `src_path`) via
`cargo metadata --no-deps --format-version 1` to verify workspace membership and
target discovery, run `cargo tree` when a crate split changes dependency
direction, and test against the declared MSRV when supported.

## Sources

- [Cargo Package Layout](https://doc.rust-lang.org/cargo/guide/project-layout.html)
  and [Cargo Targets](https://doc.rust-lang.org/cargo/reference/cargo-targets.html#the-name-field) —
  conventional target locations and target naming.
- [Separating Modules into Different Files](https://doc.rust-lang.org/book/ch07-05-separating-modules-into-different-files.html) —
  modern `foo.rs` + `foo/bar.rs` vs legacy `mod.rs` conventions.
- [Cargo Workspaces](https://doc.rust-lang.org/cargo/reference/workspaces.html) and
  [The `rust-version` field](https://doc.rust-lang.org/cargo/reference/manifest.html#the-rust-version-field) —
  workspace layout and MSRV declarations.
