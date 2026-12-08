# Truth

A film is a claim at 60 frames a second. Every number on screen must
survive someone checking it.

## Data files

- **Fetch once, into a committed file** (`data/<subject>.ts`, exported as
  `as const`). Rendering reads the file and never the network, so renders are
  reproducible and parallel-safe. Keep the fetch script beside it
  (`scripts/fetch-data.ts`), and keep API keys in the environment, never in
  the file or the logs.
- **Compute in `src/story.ts`:** multiples, lows, peaks, counts. Scenes import
  computed values and never type a number. Floor multiples, so a headline
  never overstates.
- **Series:** one registry of story configs (`STORIES[KEY]`, each holding the
  data file, act dates, the hits and the spotlight), picked by
  `process.env.REMOTION_STORY`. Remotion passes `REMOTION_*` variables
  through at render time, so one bundle renders every episode.

## Audit the data before you film it

Real data is messy, and a film amplifies the mess. Problems seen in practice:

- **Mixed resolution:** a weekly long series and a daily recent one. Merge
  them, or the peak gets understated.
- **Stale or unadjusted series:** a stock split not applied. Check splits,
  and adjust in the fetch step.
- **Duplicates:** the same row stored two or three times under different
  wording. Dedupe what you name; say what the counts include.
- **Reversed or mislabeled rows:** a customer stored as a supplier, or a
  bearish event filed as a catalyst. Never name one on screen; file a data
  issue.
- **Missing coverage:** a company that discloses no customers can't carry a
  "who's buying" episode. Pick another subject; never invent the missing
  part.
- **Inflated counters:** page views that include crawlers. Leave them out
  unless they are verified.
- **Mixed currencies:** a market-cap sort that mixes them ranks the wrong
  companies first.

## Claims

- **Every hit must be true of the frame it lands on.**
  - Before writing "Stuck under $14", check the closes on screen during that
    window.
  - Before writing "Going nowhere", check the start and the end of the
    window.
  - Look at the rendered frame, because the number under the hit is what the
    viewer checks it against.
- **End a line at its true end.** If the film stops at a peak, label the
  peak's date on screen, and say where it is now in the README and captions.
- **Use the product's own definitions.** A % shown should use the stored
  field's meaning (e.g. "share of the supplier's revenue tied to this
  customer") and carry a short label that says so.
- **No picks.** Don't say a stock will move, and never label one company
  "next". Point at unlabeled nodes instead.
- **Disclaimer:** once, on the end card and in the caption, if the subject
  calls for one. Research and due diligence don't need hedging on every
  frame.

## The package README's claims block

For each film, list every on-screen number and named fact with its source
(data file field, row id, date) and its exact computation. List what the film
deliberately does not claim, and the data oddities found with what was done
about each.
