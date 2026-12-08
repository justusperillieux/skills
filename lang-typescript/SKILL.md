---
name: lang-typescript
description: >-
  Modern TypeScript / Node / Bun / Deno / React coding defaults and non-obvious
  footguns (strict typing, runtime boundary validation, discriminated unions,
  fetch/AbortSignal hygiene, ESM circular-import traps). Use when writing,
  editing, or reviewing TypeScript or modern JS code, or as a language overlay
  during diff-review, review-loop, or council passes. Language overlay: for bug
  investigations (debug-root-cause), closeout loops (review-loop), backend
  architecture (backend-design), or UI/UX work (ui-design, ux-audit), lead with
  that skill and load this alongside.
---

# TypeScript Best Practices & Footguns

Lean modern TypeScript craft focused on type soundness and runtime traps agents
repeatedly hit. Respect the target repo's package manager, `tsconfig.json`, and
linter/formatter config first. When used as an overlay during a review or
`council` pass, the primary skill's action mode and gates govern.

## Toolchain & Verification

- **Greenfield defaults:** `"strict": true` and
  `"noUncheckedIndexedAccess": true` in `tsconfig.json`; match repo tooling
  (`biome` or `eslint` + `prettier`; `vitest` or Node test runner).
- **Verification gate *(standalone edits)*:** run the repo's pinned typecheck
  script (e.g., `npm run typecheck` or `tsc -b --noEmit` for solution
  `tsconfig.json` projects — bare `tsc --noEmit` on a solution config can check
  zero files), plus the repo's non-mutating lint/format check and test suite.

## High-Signal Footguns & Idioms

1. **Validate untrusted I/O at runtime — `as Foo` vanishes at runtime.** Treat
   `JSON.parse`, HTTP bodies, env vars, and third-party payloads as `unknown`
   and parse them through a runtime schema validator (e.g., Zod/Valibot) or
   explicit type guards. Avoid non-null assertions `!` and checker suppressions
   (see [`diff-review`](../diff-review/SKILL.md) for general type-derivation
   and suppression hygiene).
2. **Model states with discriminated unions + `never` exhaustiveness.** Prefer
   `{ status: "ok"; data: T } | { status: "err"; error: E }` over bags of
   optional booleans (`isLoading?`, `data?`, `error?`), and assert `never` in
   `switch` defaults so new variants fail at compile time.
3. **Handle `noUncheckedIndexedAccess` and prototype keys safely.** Indexed
   lookups (`arr[i]`, `record[key]`) can be `undefined`; check `Object.hasOwn`
   *and* narrow the value against `undefined`, or prefer `Map`/`Set` for
   user-supplied keys so `__proto__` / `constructor` cannot collide.
4. **Bound `fetch` and check `res.ok`.**
   - `fetch` rejects only on network errors or aborts — **not** HTTP 4xx/5xx;
     always check `res.ok`.
   - Always pass an `AbortSignal` (`AbortSignal.timeout(ms)` where supported by
     the target runtime, or `AbortController` + `setTimeout`/`clearTimeout`).
   - Never leave floating unhandled promises; use `Promise.allSettled` (or
     per-item `try/catch`) for independent batch items.
5. **Avoid ESM circular-import `undefined` traps.** Skip empty `export *`
   barrels (they mask cycles that evaluate to `undefined` at runtime and slow
   typechecking), and use `import type` when `verbatimModuleSyntax` is enabled.
