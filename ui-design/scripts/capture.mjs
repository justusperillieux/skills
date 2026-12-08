#!/usr/bin/env node
// capture.mjs — read-only Playwright screenshot capture for UI design reviews.
// Loads configured routes at fixed viewports (desktop 1440 + mobile 390 by
// default) and writes deterministic full-page PNGs + manifest.md.
//
//   node <skill-dir>/scripts/capture.mjs --config ui-design.config.json --out <scratch-dir>
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { parseArgs } from "node:util";
import {
  failUsage,
  launchChromium,
  loadConfig,
  loadPlaywright,
  navigateChecked,
} from "./lib.mjs";

const usage = `Usage:
  capture.mjs --config <json> --out <dir> [--base-url <url>] [--playwright-from <dir>] [--allow-non-empty]

Config JSON shape (see ui-design.config.example.json):
  {
    "baseUrl": "http://localhost:3000",
    "allowedOrigins": [],        // optional extra allowed origins
    "viewports": [{ "name": "desktop", "width": 1440, "height": 900 }],
    "storageState": "",          // optional path resolved relative to config file
    "waitUntil": "load",         // load | domcontentloaded | networkidle | commit
    "settleMs": 300,
    "screens": [{ "name": "home", "path": "/", "readySelector": "", "expectedPathPrefix": "" }]
  }

Read-only: navigates via GET only against a verified staging/disposable account.
Exit codes: 0 = all screens captured, 1 = navigation/HTTP/capture failure, 2 = usage/config/dependency error.`;

let values;
try {
  ({ values } = parseArgs({
    options: {
      config: { type: "string" },
      out: { type: "string" },
      "base-url": { type: "string" },
      "playwright-from": { type: "string" },
      "allow-non-empty": { type: "boolean" },
      help: { type: "boolean" },
    },
  }));
} catch (err) {
  failUsage("capture", err.message);
}

if (values.help) {
  console.log(usage);
  process.exit(0);
}
if (!values.config || !values.out) {
  console.error(usage);
  failUsage("capture", "--config and --out are required.");
}

const cfg = loadConfig("capture", values.config, values["base-url"]);
const outDir = resolve(values.out);

if (!values["allow-non-empty"] && existsSync(outDir) && readdirSync(outDir).length > 0) {
  failUsage("capture", `--out "${outDir}" is non-empty (use a fresh directory or pass --allow-non-empty).`);
}

// Preflight output filenames for collisions or directory escape.
const seenFiles = new Set();
for (const vp of cfg.viewports) {
  for (const screen of cfg.screens) {
    const filename = `${screen.name}--${vp.name}.png`;
    const dest = resolve(outDir, filename);
    const rel = relative(outDir, dest);
    if (rel.startsWith("..") || rel.includes("/") || rel.includes("\\")) {
      failUsage("capture", `unsafe output filename "${filename}".`);
    }
    if (seenFiles.has(filename)) {
      failUsage("capture", `colliding output filename "${filename}".`);
    }
    seenFiles.add(filename);
  }
}

const pw = loadPlaywright("capture", values["playwright-from"]);
mkdirSync(outDir, { recursive: true });
const browser = await launchChromium("capture", pw, cfg.launchOptions);

const rows = [];
let failed = 0;

try {
  for (const vp of cfg.viewports) {
    const ctxOpts = { viewport: { width: vp.width, height: vp.height } };
    if (cfg.storageState) ctxOpts.storageState = cfg.storageState;
    const context = await browser.newContext(ctxOpts);
    const page = await context.newPage();

    for (const screen of cfg.screens) {
      const filename = `${screen.name}--${vp.name}.png`;
      const dest = join(outDir, filename);
      try {
        const { status } = await navigateChecked(page, screen, cfg);
        await page.screenshot({ path: dest, fullPage: true });
        rows.push(`| ${screen.name} | ${vp.name} (${vp.width}x${vp.height}) | ${status} | \`${filename}\` |`);
        console.log(`ok    ${filename} (HTTP ${status})`);
      } catch (err) {
        failed += 1;
        const msg = err.message.split("\n")[0];
        rows.push(`| ${screen.name} | ${vp.name} (${vp.width}x${vp.height}) | ERROR | ${msg} |`);
        console.error(`FAIL  ${filename}: ${msg}`);
      }
    }
    await context.close();
  }
} finally {
  await browser.close();
  const manifest = `# UI Capture Manifest

- **Base URL:** \`${cfg.baseUrl}\`
- **Matrix:** ${cfg.screens.length} screens × ${cfg.viewports.length} viewports
- **Failures:** ${failed}

| Screen | Viewport | Status | File / Error |
|---|---|---|---|
${rows.join("\n")}
`;
  writeFileSync(join(outDir, "manifest.md"), manifest);
}

process.exit(failed > 0 ? 1 : 0);
