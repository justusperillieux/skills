// Shared config validation, origin allowlisting, and Playwright resolution for
// ui-design capture and overflow scripts. Requires Node 18.3+.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";

const SAFE_NAME = /^[a-zA-Z0-9._-]+$/;
const VALID_WAIT = new Set(["load", "domcontentloaded", "networkidle", "commit"]);

export const DEFAULT_VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 },
];

export function failUsage(prefix, msg) {
  console.error(`${prefix}: ${msg}`);
  process.exit(2);
}

export function loadConfig(prefix, configPath, baseUrlOverride) {
  const absConfig = resolve(configPath);
  const configDir = dirname(absConfig);
  let cfg;
  try {
    cfg = JSON.parse(readFileSync(absConfig, "utf8"));
  } catch (err) {
    failUsage(prefix, `failed to read config "${configPath}": ${err.message}`);
  }
  if (cfg === null || typeof cfg !== "object" || Array.isArray(cfg)) {
    failUsage(prefix, `config "${configPath}" must be a JSON object.`);
  }

  const baseUrlRaw = baseUrlOverride ?? cfg.baseUrl;
  if (typeof baseUrlRaw !== "string" || !baseUrlRaw) {
    failUsage(prefix, "config requires a non-empty http(s) baseUrl.");
  }
  let baseUrl;
  try {
    baseUrl = new URL(baseUrlRaw);
  } catch {
    failUsage(prefix, `invalid baseUrl "${baseUrlRaw}".`);
  }
  if (baseUrl.protocol !== "http:" && baseUrl.protocol !== "https:") {
    failUsage(prefix, `baseUrl must use http or https, got "${baseUrl.protocol}".`);
  }

  const allowedOrigins = new Set([baseUrl.origin]);
  if (cfg.allowedOrigins !== undefined) {
    if (!Array.isArray(cfg.allowedOrigins)) {
      failUsage(prefix, "config allowedOrigins must be an array of origin strings.");
    }
    for (const o of cfg.allowedOrigins) {
      if (typeof o !== "string") failUsage(prefix, "allowedOrigins entries must be strings.");
      try {
        allowedOrigins.add(new URL(o).origin);
      } catch {
        failUsage(prefix, `invalid allowedOrigins entry "${o}".`);
      }
    }
  }

  const rawViewports = cfg.viewports === undefined ? DEFAULT_VIEWPORTS : cfg.viewports;
  if (!Array.isArray(rawViewports) || rawViewports.length === 0) {
    failUsage(prefix, "config viewports must be a non-empty array when provided.");
  }
  const seenVp = new Set();
  const viewports = rawViewports.map((vp, i) => {
    if (!vp || typeof vp !== "object") failUsage(prefix, `viewports[${i}] must be an object.`);
    if (typeof vp.name !== "string" || !SAFE_NAME.test(vp.name) || vp.name.includes("..")) {
      failUsage(prefix, `viewports[${i}].name "${vp.name}" must be filename-safe ([a-zA-Z0-9._-], no "..").`);
    }
    if (seenVp.has(vp.name)) failUsage(prefix, `duplicate viewport name "${vp.name}".`);
    seenVp.add(vp.name);
    if (
      !Number.isInteger(vp.width) || vp.width < 100 || vp.width > 10000 ||
      !Number.isInteger(vp.height) || vp.height < 100 || vp.height > 10000
    ) {
      failUsage(prefix, `viewports[${i}] width/height must be integers in [100, 10000].`);
    }
    return { name: vp.name, width: vp.width, height: vp.height };
  });

  if (!Array.isArray(cfg.screens) || cfg.screens.length === 0) {
    failUsage(prefix, "config screens must be a non-empty array.");
  }
  const seenScreen = new Set();
  const screens = cfg.screens.map((s, i) => {
    if (!s || typeof s !== "object") failUsage(prefix, `screens[${i}] must be an object.`);
    if (typeof s.name !== "string" || !SAFE_NAME.test(s.name) || s.name.includes("..")) {
      failUsage(prefix, `screens[${i}].name "${s.name}" must be filename-safe ([a-zA-Z0-9._-], no "..").`);
    }
    if (seenScreen.has(s.name)) failUsage(prefix, `duplicate screen name "${s.name}".`);
    seenScreen.add(s.name);
    if (typeof s.path !== "string" || !s.path) {
      failUsage(prefix, `screens[${i}].path must be a non-empty string.`);
    }
    let url;
    try {
      url = new URL(s.path, baseUrl);
    } catch {
      failUsage(prefix, `screens[${i}].path "${s.path}" is not a valid URL/path.`);
    }
    if (!allowedOrigins.has(url.origin)) {
      failUsage(prefix, `screens[${i}] resolves to disallowed origin "${url.origin}" (allowed: ${[...allowedOrigins].join(", ")}).`);
    }
    if (s.readySelector !== undefined && typeof s.readySelector !== "string") {
      failUsage(prefix, `screens[${i}].readySelector must be a string.`);
    }
    if (s.expectedPathPrefix !== undefined && typeof s.expectedPathPrefix !== "string") {
      failUsage(prefix, `screens[${i}].expectedPathPrefix must be a string.`);
    }
    return {
      name: s.name,
      path: s.path,
      url: url.toString(),
      readySelector: s.readySelector ?? null,
      expectedPathPrefix: s.expectedPathPrefix ?? null,
    };
  });

  const waitUntil = cfg.waitUntil ?? "load";
  if (typeof waitUntil !== "string" || !VALID_WAIT.has(waitUntil)) {
    failUsage(prefix, `waitUntil must be one of ${[...VALID_WAIT].join(", ")}.`);
  }

  const settleMs = cfg.settleMs ?? 300;
  if (!Number.isInteger(settleMs) || settleMs < 0 || settleMs > 30000) {
    failUsage(prefix, "settleMs must be an integer in [0, 30000].");
  }

  const storageState =
    typeof cfg.storageState === "string" && cfg.storageState.trim()
      ? resolve(configDir, cfg.storageState)
      : null;

  const launchOptions =
    cfg.launchOptions && typeof cfg.launchOptions === "object" && !Array.isArray(cfg.launchOptions)
      ? { ...cfg.launchOptions }
      : {};
  if (process.env.PLAYWRIGHT_EXECUTABLE_PATH && !launchOptions.executablePath) {
    launchOptions.executablePath = process.env.PLAYWRIGHT_EXECUTABLE_PATH;
  }

  return {
    baseUrl: baseUrl.toString(),
    allowedOrigins,
    viewports,
    screens,
    waitUntil,
    settleMs,
    storageState,
    launchOptions,
  };
}

export function loadPlaywright(prefix, extraFrom) {
  const candidates = [];
  const fromPath = extraFrom ?? process.env.PLAYWRIGHT_NODE_MODULES;
  if (fromPath) candidates.push(join(resolve(fromPath), "package.json"));
  candidates.push(join(process.cwd(), "package.json"));
  candidates.push(import.meta.url);

  const pkgNames = ["playwright", "@playwright/test", "playwright-core"];
  for (const base of candidates) {
    let req;
    try {
      req = createRequire(base);
    } catch {
      continue;
    }
    for (const pkg of pkgNames) {
      try {
        return req(pkg);
      } catch {}
    }
  }
  failUsage(
    prefix,
    "playwright not found. Install `playwright` (and run `npx playwright install chromium`) in the project or pass --playwright-from <dir> / PLAYWRIGHT_NODE_MODULES.",
  );
}

export async function launchChromium(prefix, pw, launchOptions) {
  try {
    return await pw.chromium.launch(launchOptions);
  } catch (err) {
    failUsage(
      prefix,
      `failed to launch Chromium (${err.message.split("\n")[0]}). Run \`npx playwright install chromium\` or set PLAYWRIGHT_EXECUTABLE_PATH.`,
    );
  }
}

export async function navigateChecked(page, screen, cfg) {
  const resp = await page.goto(screen.url, { waitUntil: cfg.waitUntil, timeout: 30000 });
  if (!resp) throw new Error("navigation returned no HTTP response");
  const status = resp.status();
  if (status >= 400) throw new Error(`HTTP ${status} at ${resp.url()}`);

  const finalUrl = new URL(page.url());
  if (!cfg.allowedOrigins.has(finalUrl.origin)) {
    throw new Error(`redirected to disallowed origin ${finalUrl.origin}`);
  }
  if (screen.expectedPathPrefix && !finalUrl.pathname.startsWith(screen.expectedPathPrefix)) {
    throw new Error(`unexpected path "${finalUrl.pathname}" (expected prefix "${screen.expectedPathPrefix}")`);
  }
  if (screen.readySelector) {
    await page.waitForSelector(screen.readySelector, { timeout: 10000 });
  }
  if (cfg.settleMs > 0) await page.waitForTimeout(cfg.settleMs);
  return { status, finalUrl: finalUrl.toString() };
}
