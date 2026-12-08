---
name: ui-design
description: >-
  Audit, style, and polish the visual design of a web or app UI — typography,
  visual hierarchy, spacing rhythm, color palette, surface/elevation restraint,
  component consistency, and responsive desktop + mobile layout craft. Use when
  asked to restyle, polish, or raise the visual quality of screens (including a
  single restyle toward a reference screenshot), tighten spacing/hierarchy, or
  fix responsive visual defects. When a request mixes flow friction and visual
  polish, run ux-audit first, then ui-design on the revised flow. For
  multi-agent panels or scored multi-round hill-climbing against frozen
  references, start with council instead. Do not use for user-flow, IA,
  onboarding flow/journey, or WCAG accessibility audits including contrast
  compliance (use ux-audit), feature ideation, prioritization, or build-vs-skip
  decisions (use product-discovery), motion-graphics videos (use video), or
  CLI/SDK ergonomics (use sdk-cli-design).
---

# UI Design

Raise a UI from "functional" to cohesive, calm, best-in-class visual craft.
Inspect **real rendered screens** at desktop (`1440`) and mobile (`390`)
viewports, run document-width/edge overflow checks, and fix the highest-impact
visual defects in your repo's UI code.

## Mode & capture safety

- **Audit-only:** inspect rendered captures (or user-provided screenshots /
  style code when live capture is unavailable) without editing; return ranked
  findings (`screen@viewport` + `file:line`, noting any unverified live checks)
  with concrete visual fixes.
- **Polish / fix:** apply CSS/component improvements, re-run overflow and
  capture checks to confirm visible progress, and close out via
  [`review-loop`](../review-loop/SKILL.md).
- **Multi-round visual hill-climbing:** start with
  [`council`](../council/SKILL.md) using the `Council pack` below.
- **Safe capture rule:** [`scripts/capture.mjs`](scripts/capture.mjs) and
  [`scripts/overflow.mjs`](scripts/overflow.mjs) execute page JavaScript and
  optional authenticated state; run them only against a **verified local,
  staging, or read-only fixture account** (never an admin account or sensitive
  production environment where GET routes or page scripts could mutate data).
  Both scripts enforce an origin allowlist, fail on HTTP 4xx/5xx or unexpected
  redirects, and resolve `storageState` relative to the config file.

## Visual Craft Principles

1. **Hierarchy & typography:** limit to 1–2 font families and a clear type
   scale (page title, section header, body, metadata). Keep prose line length
   comfortable (~55–75 ch) and use `tabular-nums` on aligned metrics/tables.
2. **Spacing & rhythm:** use one spacing scale (4/8 px base) with tighter inner
   spacing than outer section gaps; cut nested cards-inside-cards, redundant
   borders, and cramped padding.
3. **Color & restraint:** stick to one neutral ramp + one primary accent +
   semantic status colors; maintain readable contrast across light and dark
   modes (defer formal WCAG accessibility/contrast compliance audits to
   [`ux-audit`](../ux-audit/SKILL.md)). Cut heavy drop shadows and decorative
   clutter.
4. **Component & token consistency:** standardize button heights, border radii,
   input styling, icon stroke weights, and alignment across sibling screens
   using shared tokens rather than one-off hex/pixel overrides.
5. **Responsive & mobile integrity:** check phone width (`390px`) every pass
   for wrapping, clipping, cramped touch targets, and off-screen elements. Use
   [`scripts/overflow.mjs`](scripts/overflow.mjs) as the document-width &
   fixed-edge gate (default `1px` tolerance), and visually inspect for clipped
   `overflow: hidden` controls and usable nested horizontal scrollers.

## Workflow

1. **Pin screens & viewports.** Create a local config modeled on
   [`ui-design.config.example.json`](ui-design.config.example.json) (keep real
   internal URLs and auth `storageState` out of git; set `expectedPathPrefix`
   and `readySelector` on authenticated routes so login redirects fail loudly).
2. **Run objective gates & capture.**
   - Confirm repo build/lint checks pass.
   - Ensure `playwright` and Chromium (`npx playwright install chromium`) are
     available in the project or pass `--playwright-from <scratch-dir>` /
     `PLAYWRIGHT_NODE_MODULES` (Node 18.3+):
     ```sh
     node <skill-dir>/scripts/overflow.mjs --config <abs-cfg.json>
     node <skill-dir>/scripts/capture.mjs --config <abs-cfg.json> --out <fresh-scratch-dir>
     ```
   - *(Fallback when Playwright or a live server is unavailable: inspect
     user-provided screenshots or style/component code directly and explicitly
     note that live capture and overflow gates were not run.)*
3. **Critique rendered pixels against the 5 principles.** Inspect every desktop
   and mobile PNG directly — never judge visual polish from CSS/JSX alone.
4. **Apply high-leverage fixes & re-verify *(fix mode only)*.** Fix tokens,
   typography, spacing, and layout before micro-tweaks; re-run `overflow.mjs`
   and capture into a fresh output directory to confirm improvements.
   - **Done when:** *(fix)* `overflow.mjs` and `capture.mjs` exit `0`, build
     and tests pass, and before/after captures show clear visual gains;
     *(audit-only)* ranked findings (`screen@viewport` + `file:line`, or
     `file:line` + coverage caveat if offline) and concrete fixes are
     delivered.

## Council pack

Use with [`council`](../council/SKILL.md) to audit or hill-climb a web/app UI
against frozen reference products.

- **Mode:** `both`
- **Artifact & gates:** desktop + mobile full-page PNGs + `manifest.md` from a
  clean exit-0 [`scripts/capture.mjs`](scripts/capture.mjs) run (plus relevant
  token/component files). Gate: build/lint pass, `capture.mjs` exits `0`, and
  [`scripts/overflow.mjs`](scripts/overflow.mjs) exits `0` within tolerance.
- **Reference & anchor:** *(for `hill-climb`)* freeze equivalent-viewport
  screenshots of 2–3 real benchmark products users compare against. `10` =
  best-in-class craft on par with top references; `7` = competent but visibly
  behind references; `5` = usable with obvious visual roughness; `<5` = broken
  layout, unreadable contrast, or hurts trust.
- **Rubric:** typography, visual hierarchy, spacing & rhythm, color restraint,
  component & icon consistency, visual clarity, responsive/mobile polish, plus
  Overall.
- **Perspectives:**
  1. **Visual & Typography Designer** — Evaluates hierarchy, type scale,
     alignment, whitespace rhythm, color restraint, and first-impression craft
     beside frozen references.
  2. **Design-Systems & Consistency Reviewer** — Hunts mismatched radii,
     heights, spacing tokens, icon weights, duplicated card chrome, and ad-hoc
     styling drift across screens.
  3. **Responsive & Visual-Polish Auditor** — Inspects mobile (`390px`)
     wrapping, clipped `overflow: hidden` controls, left/right-edge alignment,
     dark/light mode balance, and visual clarity of dense tables/cards.
- **Fix handoffs:** apply visual/CSS fixes with `ui-design`, hand flow/IA/WCAG
  accessibility issues to [`ux-audit`](../ux-audit/SKILL.md), and close out via
  [`review-loop`](../review-loop/SKILL.md).
