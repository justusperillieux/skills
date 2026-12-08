#!/usr/bin/env node
// overflow.mjs — read-only Playwright document-width & off-screen fixed-element
// overflow detector (objective responsive gate for UI reviews).
//
//   node <skill-dir>/scripts/overflow.mjs --config ui-design.config.json
import { parseArgs } from "node:util";
import {
  failUsage,
  launchChromium,
  loadConfig,
  loadPlaywright,
  navigateChecked,
} from "./lib.mjs";

const usage = `Usage:
  overflow.mjs --config <json> [--base-url <url>] [--tolerance <px>] [--playwright-from <dir>]

Checks every configured screen × viewport for horizontal document overflow
(documentElement.scrollWidth > innerWidth + tolerance) and visible fixed/sticky
or unclipped elements extending past the left or right viewport edges.
Default tolerance: 1px (integer in [0, 100]).
Exit codes: 0 = no overflow, 1 = overflow or navigation/HTTP failure, 2 = usage/config/dependency error.`;

let values;
try {
  ({ values } = parseArgs({
    options: {
      config: { type: "string" },
      "base-url": { type: "string" },
      tolerance: { type: "string", default: "1" },
      "playwright-from": { type: "string" },
      help: { type: "boolean" },
    },
  }));
} catch (err) {
  failUsage("overflow", err.message);
}

if (values.help) {
  console.log(usage);
  process.exit(0);
}
if (!values.config) {
  console.error(usage);
  failUsage("overflow", "--config is required.");
}
if (!/^[0-9]+$/.test(values.tolerance)) {
  failUsage("overflow", `--tolerance must be an integer in [0, 100], got "${values.tolerance}".`);
}
const tolerance = Number(values.tolerance);
if (!Number.isSafeInteger(tolerance) || tolerance > 100) {
  failUsage("overflow", `--tolerance must be an integer in [0, 100], got "${values.tolerance}".`);
}

const cfg = loadConfig("overflow", values.config, values["base-url"]);
const pw = loadPlaywright("overflow", values["playwright-from"]);
const browser = await launchChromium("overflow", pw, cfg.launchOptions);

let violations = 0;

try {
  for (const vp of cfg.viewports) {
    const ctxOpts = { viewport: { width: vp.width, height: vp.height } };
    if (cfg.storageState) ctxOpts.storageState = cfg.storageState;
    const context = await browser.newContext(ctxOpts);
    const page = await context.newPage();

    for (const screen of cfg.screens) {
      try {
        await navigateChecked(page, screen, cfg);
        const result = await page.evaluate((tol) => {
          const vw = window.innerWidth;
          const sw = document.documentElement.scrollWidth;
          const offenders = [];

          const isClippedByAncestor = (el) => {
            let cur = el.parentElement;
            while (cur && cur !== document.documentElement && cur !== document.body) {
              const ox = getComputedStyle(cur).overflowX;
              if (ox === "hidden" || ox === "clip" || ox === "auto" || ox === "scroll") {
                return true;
              }
              cur = cur.parentElement;
            }
            return false;
          };

          const labelOf = (el) => {
            const tag = el.tagName.toLowerCase();
            const id = el.id ? `#${el.id}` : "";
            const cls =
              typeof el.className === "string" && el.className.trim()
                ? `.${el.className.trim().split(/\s+/).slice(0, 2).join(".")}`
                : "";
            return `${tag}${id}${cls}`;
          };

          for (const el of document.querySelectorAll("*")) {
            const style = getComputedStyle(el);
            if (style.display === "none" || style.visibility === "hidden") continue;
            const rect = el.getBoundingClientRect();
            if (rect.width <= 0 || rect.height <= 0) continue;
            const isFixed = style.position === "fixed";
            if (!isFixed && isClippedByAncestor(el)) continue;

            if (rect.right > vw + tol) {
              offenders.push(`${labelOf(el)} (right=${Math.round(rect.right)}px > ${vw}px)`);
            } else if (rect.left < -tol) {
              offenders.push(`${labelOf(el)} (left=${Math.round(rect.left)}px < 0px)`);
            }
            if (offenders.length >= 5) break;
          }

          return {
            vw,
            sw,
            docOverflow: sw > vw + tol,
            offenders,
          };
        }, tolerance);

        if (result.docOverflow || result.offenders.length > 0) {
          violations += 1;
          console.error(
            `FAIL  ${screen.name} @ ${vp.name} (${result.vw}px): scrollWidth=${result.sw}px (tol=${tolerance}px)`,
          );
          for (const o of result.offenders) console.error(`        ${o}`);
        } else {
          console.log(`ok    ${screen.name} @ ${vp.name} (${result.vw}px)`);
        }
      } catch (err) {
        violations += 1;
        console.error(`FAIL  ${screen.name} @ ${vp.name}: ${err.message.split("\n")[0]}`);
      }
    }
    await context.close();
  }
} finally {
  await browser.close();
}

process.exit(violations > 0 ? 1 : 0);
