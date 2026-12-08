#!/usr/bin/env node
// snapshot.mjs — pin a clean git commit's in-scope files into a review bundle
// and run read-only verification gates. Refuses dirty repos, red gates,
// mutating gates, or oversized bundles. Requires Node 18.3+.
//
//   node <skill-dir>/scripts/snapshot.mjs --out <scratch-dir> --path src/auth --path tests/auth
//   node <skill-dir>/scripts/snapshot.mjs --config review-snapshot.json --out <scratch-dir>
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseArgs } from "node:util";

const usage = `Usage:
  snapshot.mjs --out <dir> (--path <p>... | --config <json>) [--gate <cmd>...] [--max-tokens N]

Options:
  --out <dir>       Output directory for bundle.md and manifest.md (required)
  --path <p>        Repo-root-relative path or git pathspec (repeatable)
  --config <json>   JSON config with { "paths": [...], "gates": [...], "maxTokens": 60000 }
  --gate <cmd>      Read-only shell check that must exit 0 before bundling (repeatable)
  --max-tokens N    Estimated token ceiling (bytes / 4, default 60000)
  --help            Show this help

Requires Node 18.3+ and a clean git working tree.
Exit codes: 0 = snapshot created, 1 = gate/budget/dirty check failed, 2 = usage/git/config error.`;

const { values } = parseArgs({
  options: {
    out: { type: "string" },
    path: { type: "string", multiple: true },
    config: { type: "string" },
    gate: { type: "string", multiple: true },
    "max-tokens": { type: "string" },
    help: { type: "boolean" },
  },
});

if (values.help) {
  console.log(usage);
  process.exit(0);
}

let cfg = {};
if (values.config) {
  try {
    cfg = JSON.parse(readFileSync(values.config, "utf8"));
  } catch (err) {
    console.error(`snapshot: failed to read config "${values.config}": ${err.message}`);
    process.exit(2);
  }
  if (cfg === null || typeof cfg !== "object" || Array.isArray(cfg)) {
    console.error(`snapshot: config "${values.config}" must be a JSON object.`);
    process.exit(2);
  }
  if (cfg.paths !== undefined && !Array.isArray(cfg.paths)) {
    console.error(`snapshot: config "paths" must be an array of strings.`);
    process.exit(2);
  }
  if (cfg.gates !== undefined && !Array.isArray(cfg.gates)) {
    console.error(`snapshot: config "gates" must be an array of strings.`);
    process.exit(2);
  }
}

const outDir = values.out ? resolve(values.out) : null;
const paths = [...(cfg.paths ?? []), ...(values.path ?? [])];
const gates = [...(cfg.gates ?? []), ...(values.gate ?? [])];
const rawBudget = values["max-tokens"] ?? String(cfg.maxTokens ?? 60000);

if (!outDir || paths.length === 0) {
  console.error("snapshot: --out and at least one --path (or config.paths) are required.");
  console.error(usage);
  process.exit(2);
}
if (!/^[1-9][0-9]*$/.test(rawBudget)) {
  console.error(`snapshot: --max-tokens must be a positive integer, got "${rawBudget}".`);
  process.exit(2);
}
const maxTokens = Number(rawBudget);

const git = (args) =>
  execFileSync("git", args, {
    encoding: "utf8",
    maxBuffer: 1 << 30,
    stdio: ["pipe", "pipe", "pipe"],
  });

let root;
let sha;
try {
  root = git(["rev-parse", "--show-toplevel"]).trim();
  sha = git(["rev-parse", "HEAD"]).trim();
} catch {
  console.error("snapshot: run inside a git repository with at least one commit.");
  process.exit(2);
}

// Check repo-wide cleanliness so gates truly test commit HEAD rather than
// dirty dependencies outside --path.
const dirtyStatus = () =>
  git(["-C", root, "status", "--porcelain", "--untracked-files=all"]).trim();

const initialDirty = dirtyStatus();
if (initialDirty) {
  console.error(
    "snapshot: refused — repository has uncommitted changes. Commit or stash first:\n" +
      initialDirty,
  );
  process.exit(1);
}

// Use `git ls-files -s -z` to skip gitlink/submodule entries (mode 160000).
const files = git(["-C", root, "ls-files", "-s", "-z", "--", ...paths])
  .split("\0")
  .filter(Boolean)
  .flatMap((entry) => {
    const tab = entry.indexOf("\t");
    if (tab === -1) return [];
    const mode = entry.slice(0, entry.indexOf(" "));
    if (mode === "160000") return [];
    return [entry.slice(tab + 1)];
  })
  .sort();

if (files.length === 0) {
  console.error(`snapshot: no tracked files matched: ${paths.join(", ")}`);
  process.exit(2);
}

const gateResults = [];
for (const cmd of gates) {
  const res = spawnSync(cmd, {
    cwd: root,
    shell: true,
    encoding: "utf8",
    maxBuffer: 1 << 30,
  });
  const code = res.status ?? 1;
  gateResults.push({ cmd, code });
  if (res.error || code !== 0) {
    console.error(`snapshot: refused — gate failed (exit ${code}): ${cmd}`);
    if (res.error) console.error(res.error.message);
    const diag = [res.stderr?.trim(), res.stdout?.trim()].filter(Boolean).join("\n");
    if (diag) console.error(diag.slice(-1600));
    process.exit(1);
  }
  const afterGateDirty = dirtyStatus();
  if (afterGateDirty) {
    console.error(`snapshot: refused — gate mutated working tree: ${cmd}\n${afterGateDirty}`);
    process.exit(1);
  }
}

function fenceFor(content) {
  let maxRun = 2;
  for (const m of content.matchAll(/`+/g)) {
    if (m[0].length > maxRun) maxRun = m[0].length;
  }
  return "`".repeat(maxRun + 1);
}

let totalBytes = 0;
const sections = [];
const fileRows = [];

for (const file of files) {
  const buf = execFileSync("git", ["-C", root, "show", `${sha}:${file}`], {
    maxBuffer: 1 << 30,
  });
  if (buf.includes(0)) {
    fileRows.push(`| \`${file}\` | binary (skipped) |`);
    continue;
  }
  totalBytes += buf.length;
  const text = buf.toString("utf8").replace(/\r\n/g, "\n");
  const lines = text.endsWith("\n") ? text.slice(0, -1).split("\n") : text.split("\n");
  const numbered = lines
    .map((line, idx) => `${String(idx + 1).padStart(4, " ")} | ${line}`)
    .join("\n");
  const fence = fenceFor(numbered);
  sections.push(`## ${file}\n\n${fence}\n${numbered}\n${fence}\n`);
  fileRows.push(`| \`${file}\` | ${buf.length} bytes (~${Math.round(buf.length / 4)} tokens) |`);
}

const estTokens = Math.round(totalBytes / 4);
if (estTokens > maxTokens) {
  console.error(
    `snapshot: refused — scope is ~${estTokens} tokens (limit ${maxTokens}). Split into smaller scopes or raise --max-tokens.`,
  );
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
writeFileSync(resolve(outDir, "bundle.md"), `# Snapshot ${sha.slice(0, 12)}\n\n${sections.join("\n")}`);

const gateLines =
  gateResults.length > 0
    ? gateResults.map((g) => `- \`${g.cmd}\` — exit ${g.code}`).join("\n")
    : "- *(none configured)*";

const manifest = `# Snapshot Manifest

- **Commit:** \`${sha}\`
- **Paths:** ${paths.map((p) => `\`${p}\``).join(", ")}
- **Files:** ${files.length}
- **Estimated size:** ~${estTokens} tokens (${totalBytes} bytes, budget ${maxTokens})

## Gates
${gateLines}

## Files
| Path | Size |
|---|---|
${fileRows.join("\n")}
`;

writeFileSync(resolve(outDir, "manifest.md"), manifest);
console.log(
  `Snapshot written to ${outDir} (${files.length} files, ~${estTokens} tokens, commit ${sha.slice(0, 12)}).`,
);
