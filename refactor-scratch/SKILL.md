---
name: refactor-scratch
description: >-
  Refactor code to the clean shape it would have if designed from scratch today
  instead of layering compatibility sediment. Use for structural redesigns,
  cross-cutting renames of stale or misleading concepts, deleting obsolete
  owners/guards/adapters left by changed scope, collapsing duplicated concepts
  or parallel abstractions, or splitting an overloaded module into cohesive
  owners (pair with matching lang-* overlays for language idioms and layout).
  Not for trivial single-symbol renames, splitting oversized/god files
  to meet a file-size budget or adding a size ratchet (use keep-files-small),
  backward-compatible public SDK/CLI API evolution (use sdk-cli-design), a
  hygiene audit of a diff or file set (use diff-review), or a full closeout
  pass (use review-loop).
---

# Refactor From Scratch

Replace the old shape with the simpler shape the codebase would want if it were
designed today. Refactoring is not adding a compatibility layer beside the
problem; it is moving ownership until **every concept has exactly one clear
home**. That cuts both ways: merging N duplicated owners into one, and
splitting one overloaded module into the cohesive owners it was hiding.

## Workflow

1. **Pin scope and confirm a green baseline.** Identify the target area (diff,
   module, or subsystem) and verify existing tests and build checks pass before
   restructuring (or record any pre-existing failures explicitly).
2. **Sweep names in every touched path**, even when no structural change is
   needed. Ask whether each name describes the concept's current scope. Rename
   misleading files, symbols, imported bindings, and shared exports
   immediately; update every consumer, test, doc, and agent instruction in the
   same pass, then grep again for stale references.
3. **Name the concept that lacks one clear owner** — either duplicated across
   several owners, or multiple concepts fused into one overloaded module
   (environment, pricing rule, state machine, data contract, API shape, UI
   state, or test oracle).
4. **Map every current owner and consumer.** Treat wrappers, aliases,
   pass-local constants, copied structs, migration comments, and "temporary"
   branches as sediment until proven otherwise.
5. **Run a deletion pass before relaxing checks or making inputs optional.**
   For each input, flag, guard, fallback, and adapter in the affected path, ask
   what required behavior breaks if it disappears. Trace writers, transport,
   readers, validators, and consumers against the authoritative owner. Making a
   redundant input optional is not completion — if removing it preserves
   required behavior, delete the mechanism and its call-site, test, and doc
   residue.
6. **Promote each surviving concept to its natural home.** Pick the module that
   would own it from scratch, point old call sites directly at that owner, and
   delete or collapse the stale path in the same pass.
7. **Keep compatibility only for an identified consumer and concrete behavior.**
   Old inputs that can safely be ignored need no parser, validator, or adapter.
   If a bridge is genuinely needed, keep it tiny and attach a removal
   condition; hypothetical callers do not count.
8. **Verify through consumers and checks.** Run the project's test suite,
   type-check, and build, and grep again for removed mechanisms across code,
   tests, docs, and agent instructions. Done only when checks are green and
   every retained mechanism has a named consumer and behavior it preserves;
   report any retained bridges and their removal conditions.

## Rules

- **Every line is debt — the best mechanism is the one you don't write.**
  Before adding any guard, validator, convergence protocol, or cleanup path,
  two checks gate it:
  1. **Does the platform already do this?** Read the framework/component before
     coding around its retries, defaults, or lifecycles.
  2. **Does the guarded failure change a real outcome?** Trace the condition to
     its consumer. If the invariant is already established by the single write
     path and the branch can only fire on hand-corrupted state, delete it. The
     bar is not "is this correct?" — it is "what breaks, for whom, if this line
     doesn't exist?" No concrete answer → no line.
- **Measure the change; a bad size-to-behavior ratio is a shape defect.**
  Count production logic added separately from tests, docs, and comments — e.g.:
  ```sh
  git diff --numstat HEAD -- <exclude repo test and doc globs>
  ```
  (or `<base>...HEAD` for branch diffs). A small behavioral change that costs
  many lines is a red flag that the change is fighting the existing shape
  rather than fitting it. Rework the shape instead of explaining why it had to
  be big. When committing, keep incidental formatter churn in a separate commit
  rather than reverting it, and call out new ongoing surfaces (crons, columns,
  indexes, endpoints, flags, dependencies) separately from line count.
- **Do not over-weigh sunk cost.** "It already exists and works" is not an
  argument for keeping a bad shape. Pin required behavior with consumer-surface
  tests and redraw the seams underneath into the shape the codebase wants
  today.
- **Prefer one shared primitive over N adapters.** An adapter is justified only
  at an external boundary or as a short-lived migration seam.
- **Split modules that own unrelated concepts.** When a file or function has
  accreted unrelated responsibilities, divide along ownership seams so each
  module owns a nameable concept and import pressure drops. Do not split
  solely for line count if doing so scatters one cohesive concept.
- **Zero lineage signaling.** Name things for what they *are*, never for where
  they came from (`foo-v2`, `foo-new`, `foo-legacy`, wrappers named after the
  replaced API, comments saying "previously called X"). History lives in git,
  not in identifiers.
- **Prefer idempotent contracts over refusals.** Reaching the requested end
  state when it already holds should succeed unless a *different* entity
  occupies the name and honoring the request would destroy or shadow it.
- **Constrain the model to what production actually writes.** Do not force
  every consumer to handle general cases (lists, extra states) that no writer
  produces; enforce constraints at the write path and widen when needed.
- **Never re-derive a value the owner already computes.** Export and consume
  the owner's computed value so checks and secondary consumers cannot silently
  drift.
- **Re-verify asymmetric behavior when replacing placeholders.** A symmetric
  stand-in can hide coordinate, orientation, or ordering bugs until real data
  or assets replace it.
- **Slice wide refactors.** If a refactor starts pulling in unrelated behavior,
  land the clean shared contract first, then port consumers in reviewable
  passes.

## Council pack

Use with [`council`](../council/SKILL.md) when planning or auditing a major
structural refactor.

- **Mode:** `critique`
- **Artifact & gates:** target module/package and its diff or consumer map.
  Gate: existing tests, type-check, and build are green.
- **Rubric:** single ownership per concept, absence of sediment/wrappers,
  size-to-behavior ratio, naming clarity (zero lineage signaling), consumer
  simplicity, and safe migration slicing.
- **Perspectives:**
  1. **Clean-Slate Architect** — Ignores how the code evolved and asks: "If we
     wrote this module from scratch today, what ownership boundaries and
     primitives would exist?"
  2. **Sediment Hunter** — Hunts redundant guards, compatibility shims,
     re-derived values, lineage names, dead options, and wrappers whose callers
     can talk directly to the real owner.
  3. **Consumer & Blast-Radius Reviewer** — Checks external contracts,
     idempotency, test pinning at consumer surfaces, and whether the refactor
     should be sliced into safer passes.
- **Fix handoffs:** apply structural edits with `refactor-scratch`, audit the
  resulting diff with [`diff-review`](../diff-review/SKILL.md), and update docs
  with [`write-docs`](../write-docs/SKILL.md).

## Provenance

Adapted from [`dzhng/skills`](https://github.com/dzhng/skills/tree/main/skills/engineering/refactor-clean)
at `e370d6a` (MIT, see [`LICENSE`](LICENSE)) via [`rusenask/skills`](https://github.com/rusenask/skills/tree/b3954ae/refactor-clean)
at `b3954ae`. Renamed to `refactor-scratch`, added scope/baseline/verification
bookends, generalized diff exclusions, and added a `Council pack`.
