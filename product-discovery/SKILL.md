---
name: product-discovery
description: >-
  Frame product problems, run structured competitive and user research,
  generate and filter product ideas, map riskiest assumptions, and size
  lightweight validation experiments before writing an RFC or code. Use when
  brainstorming features, evaluating whether a product idea is worth building,
  synthesizing user feedback or support tickets into opportunities, comparing
  competitor gaps, or deciding which opportunities are worth pursuing. For
  multi-agent / separate-session product critique panels, start with council
  instead. Do not use for scoring or ranking an existing backlog or roadmap
  list (use prioritize-ice), technical engineering specs/architecture (use
  rfc-design), usability audits of a named UI flow (use ux-audit), visual
  styling polish (use ui-design), or video concepts and storyboards (use
  video).
---

# Product Discovery

Most wasted engineering comes from building the right solution to the wrong
problem. Product discovery separates **observed user pain from solution bias**,
exposes the riskiest assumptions early, and tests the scariest one with the
cheapest possible experiment before committing build time.

## Mode

- **Discover / frame:** confirm where the opportunity brief lives (repo doc,
  scratch note, or inline reply) and follow Steps 1–6.
- **Critique / audit-only:** evaluate an existing pitch, roadmap, or feature
  idea against Steps 1–6 without rewriting it; return ranked gaps, unvalidated
  assumptions, and an evidence-gated build / experiment / drop verdict.

## Workflow

1. **Anchor on the user and job-to-be-done (not the feature).**
   - Name the exact target user segment, where pain occurs today, current
     workarounds, and what friction costs them.
   - Cite concrete signals (tickets, interviews, usage data, public docs) and
     label every unverified claim `[hypothesis]` — never present speculation as
     fact.
2. **Survey real substitutes (including "do nothing").**
   - Compare 2–4 alternatives users actually reach for today. Users only switch
     when the new gain clearly beats migration + learning cost.
   - Identify where incumbents over-serve, under-serve, or create switching
     friction, and check whether a crisp wedge exists.
3. **Generate divergent options, then cut ruthlessly.**
   - Produce at least 3 distinct solution shapes (including a minimal workflow
     fix and a bold wedge), not minor variations of one feature.
   - Drop ideas lacking a distribution path, copying an incumbent with no clear
     edge, or stacking multiple hard bets at once.
4. **Map the riskiest assumptions (value, usability, feasibility, viability).**
   - List the top 3–5 assumptions that, if false, kill the idea, ranked by
     **impact × uncertainty** — test the scariest assumption first, not the
     easiest.
5. **Size the cheapest falsifying experiment for the #1 assumption.**
   - Pick the fastest real test (clickable mock, concierge service, data query,
     landing probe, or 1-day prototype) with an explicit **pass/fail threshold
     committed in advance**. Queue remaining assumptions as untested follow-ups
     rather than prescribing a multi-week build.
6. **Deliver an evidence-gated recommendation.**
   - Recommend **build** *(only when key assumptions are backed by concrete
     evidence → hand off to [`rfc-design`](../rfc-design/SKILL.md))*,
     **experiment** *(default when evidence is insufficient)*, or **drop**,
     plus explicit non-goals.
   - **Done when:** *(discover)* evidence vs. `[hypothesis]` claims are
     separated, ≥ 2 real substitutes are compared, the #1 assumption has a
     ready-to-run experiment with pre-committed pass/fail thresholds (remaining
     assumptions queued), and an evidence-gated verdict is stated; *(critique)*
     ranked gaps, unvalidated assumptions, and an evidence-gated verdict are
     delivered.

## Council pack

Use with [`council`](../council/SKILL.md) to pressure-test product pitches,
roadmaps, or feature proposals before investing engineering cycles.

- **Mode:** `both`
- **Artifact & gates:** opportunity brief, pitch, or roadmap plus cited user
  signals / competitor notes. Gate: target user, problem statement, and
  candidate idea(s) are explicitly stated.
- **Reference & anchor:** *(for `hill-climb`)* compare against a strong prior
  validated product brief. `10` = evidence-backed pain, sharp differentiation,
  falsifiable assumptions, minimal first test; `7` = plausible opportunity with
  mild solution bias or loose success criteria; `5` = feature-first pitch with
  unexamined assumptions; `<5` = solution looking for a problem or ignores
  obvious substitutes.
- **Rubric:** problem & evidence grounding, differentiation vs. substitutes,
  assumption honesty, experiment sizing & pass/fail rigor, and strategic focus.
- **Perspectives:**
  1. **User Advocate** — Evaluates real workflow pain, switching friction,
     mental model fit, and whether the proposal solves the underlying job
     rather than a surface symptom.
  2. **Skeptic / Devil's Advocate** — Attacks unverified claims, distribution
     assumptions, incumbent responses, and hidden costs; asks "why won't users
     actually adopt this?"
  3. **Strategist / Build-vs-Skip** — Tests opportunity cost, smallest
     falsifying experiment, timing/wedge clarity, and what to cut or defer.
- **Fix handoffs:** refine the brief with `product-discovery`; hand validated
  technical designs to [`rfc-design`](../rfc-design/SKILL.md) and interaction
  flows to [`ux-audit`](../ux-audit/SKILL.md).
