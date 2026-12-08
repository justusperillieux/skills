---
name: ux-audit
description: >-
  Audit and improve end-to-end UX, interaction flows, and WCAG accessibility —
  user journeys, IA, navigation, onboarding, friction, empty/loading/error
  states, microcopy, cognitive load, and accessibility (keyboard, focus,
  semantics, screen readers, WCAG contrast, text/target size, reduced motion).
  Use to simplify flows, fix onboarding or forms, or audit usability and
  accessibility/contrast compliance. For mixed flow + visual polish, run
  ux-audit first, then ui-design. For multi-agent / separate-session panels,
  start with council. Not for visual styling polish (use ui-design), feedback
  synthesis or feature prioritization (use product-discovery), written specs
  (use rfc-design), or CLI/SDK ergonomics (use sdk-cli-design).
---

# UX Audit & Flow Improvement

UX is **how effortlessly a real user finishes their job** — including the first
minute, slow networks, empty data, mistakes, and assistive technology. Fix
broken journeys, unclear state, and accessibility barriers before polishing
pixels.

## Mode & safety

- **Audit-only:** walk target flows via code, prototypes, or a verified
  staging/disposable fixture account (never mutating production data — exercise
  destructive or duplicate-submit paths via fixtures or code inspection when
  only production access exists) and return ranked findings (`flow step` +
  `file:line` / screen), state coverage (`observed` / `inferred` / `blocked`),
  and concrete fixes.
- **Improve / fix:** apply verified flow, state, copy, and accessibility fixes
  to the repo, verify with tests and keyboard/viewport checks, and close out
  via [`review-loop`](../review-loop/SKILL.md).

## Core UX & Accessibility Lenses

1. **Task completion & step friction:** count clicks, context switches, and
   forced form fields on the primary journey; cut redundant steps, supply
   sensible defaults, and avoid mystery-icon primary actions.
2. **Information architecture & navigation:** users always know *where they
   are*, *how they got there*, and *how to go back* without losing work. Group
   controls by user mental model, not backend tables.
3. **First-time onboarding & empty states:** every empty screen teaches the
   next concrete action; use progressive disclosure instead of dumping every
   advanced control on screen one.
4. **Loading, optimistic, partial, and error states:**
   - Show immediate feedback on slow actions (progress/skeletons, duplicate-
     submit guards) without jarring layout jumps.
   - Errors explain *what failed*, preserve user input, and offer direct
     recovery (retry, inline fix, undo) — never raw stack traces or silent
     failures.
   - Destructive actions state concrete impact and require undo or explicit
     confirmation.
5. **Microcopy & cognitive load:** use plain user verbs ("Save changes",
   "Delete project" — never ambiguous "OK" / "Submit") and one clear primary
   CTA per view.
6. **WCAG AA Accessibility (canonical owner):**
   - Full keyboard operability: logical tab order, visible focus rings, no
     traps, Esc closes overlays and restores trigger focus.
   - Semantic HTML first (`<button>`, `<a>`, `<label>`, ordered headings,
     landmarks) before ARIA; accessible names on icon-only controls; live
     regions for dynamic status/error updates.
   - WCAG AA contrast (`≥ 4.5:1` normal text, `≥ 3:1` large text & UI
     controls), readable text scaling, touch targets `≥ 44×44px` on mobile,
     color-independent state cues, and `prefers-reduced-motion` support.

## Workflow

1. **Pin journeys, roles & fixtures.** Name 2–5 core user tasks (including
   onboarding and an error/recovery path), exact account roles, seed data,
   state triggers, and target routes/components.
2. **Walk every journey and state.** Trace happy path, empty state, slow/error
   state, mobile task usability, and keyboard/screen-reader traversal. Tag each
   planned state as `observed` (live), `inferred` (code/prototype), or
   `blocked` (and why).
3. **Rank findings by user impact.** Put task blockers, data-loss traps, and
   WCAG failures ahead of copy nits; cite flow step + `file:line`/screen and
   state the concrete fix.
4. **Implement & verify *(fix mode only)*.** Apply edits cleanly, preserve or
   sweep test anchors (`data-*` / accessible names), and re-walk affected
   journeys (including keyboard tab/Esc and error recovery).
   - **Done when:** *(audit-only)* every pinned journey/state has a coverage
     tag and ranked findings with concrete fixes are delivered; *(fix)*
     high-impact friction and WCAG blockers are resolved, affected journeys +
     tests pass, and visual polish is handed to
     [`ui-design`](../ui-design/SKILL.md) if needed.

## Council pack

Use with [`council`](../council/SKILL.md) to audit or hill-climb an app's user
journeys, usability, and accessibility.

- **Mode:** `both`
- **Artifact & gates:** target routes/components, pinned fixture/role/state
  setup, user-journey map, and *(when a staging/local app is available)*
  screenshots/transcripts covering empty, loading, error, and populated states
  plus keyboard-focus / accessibility-tree observations. Gate: app builds and
  existing UI/e2e tests pass.
- **Reference & anchor:** *(for `hill-climb`)* compare against 1–2 best-in-class
  products for the same workflow. `10` = effortless first run, zero dead ends,
  crystal-clear recovery, strong WCAG AA compliance; `7` = usable with extra
  steps, weak empty/error states, or minor a11y gaps; `5` = visible confusion,
  lost state, or keyboard/contrast barriers; `<5` = blocks task completion or
  risks accidental data loss.
- **Rubric:** task efficiency & friction, information architecture, onboarding
  & empty states, loading/error recovery, microcopy & cognitive load, and WCAG
  accessibility.
- **Perspectives:**
  1. **First-Time User** — Walks onboarding and primary tasks cold; flags
     jargon, hidden affordances, missing empty-state guidance, and confusing
     navigation.
  2. **Power User & Edge-State Walker** — Probes slow networks, validation
     errors, back-button/refresh state loss, duplicate submits, destructive
     actions, and high-density repeat workflows.
  3. **Accessibility & IA Auditor** — Audits keyboard navigation, focus
     management, semantic landmarks, screen-reader labels, contrast/target
     size, color-independent cues, and structural grouping.
- **Fix handoffs:** apply UX/a11y changes via `ux-audit`, hand visual styling
  polish to [`ui-design`](../ui-design/SKILL.md), pre-implementation specs to
  [`rfc-design`](../rfc-design/SKILL.md), flow tests to
  [`test-strategy`](../test-strategy/SKILL.md), and close out via
  [`review-loop`](../review-loop/SKILL.md).
