#!/usr/bin/env node
// check-skills.mjs — validate every skill in this repository.
// A skill is any top-level directory containing SKILL.md.
//
//   node scripts/check-skills.mjs
//
// Checks:
// - SKILL.md has a YAML frontmatter block with `name` and `description`
// - `name` matches the directory name, is lowercase hyphenated, and <= 64 chars
// - `description` is non-empty and <= 1024 chars
// - `name` does not shadow a reserved bundled skill or alias
// - every skill is listed in the root README.md
// - every relative markdown link in README.md and all skills resolves
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

// Bundled Claude Code skills/aliases and common built-in names that would be
// shadowed or unreachable if reused.
const reserved = new Set([
  "code-review",
  "review",
  "security-review",
  "simplify",
  "init",
  "loop",
  "schedule",
  "run",
  "update-config",
  "keybindings-help",
  "claude-api",
  "fewer-permission-prompts",
  "workflow-authoring",
  "plugin-authoring",
]);

const problems = [];
const skills = readdirSync(root)
  .filter((d) => !d.startsWith(".") && existsSync(join(root, d, "SKILL.md")))
  .sort();

function parseFrontmatter(text) {
  const normalized = text.replace(/\r\n/g, "\n");
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n/);
  if (!match) return null;

  const fields = {};
  let key = null;
  for (const line of match[1].split("\n")) {
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (kv) {
      key = kv[1];
      const raw = kv[2].trim();
      fields[key] = /^([>|][-+]?)$/.test(raw)
        ? ""
        : raw.replace(/^["'](.*)["']$/, "$1");
    } else if (key && /^\s+\S/.test(line)) {
      fields[key] = `${fields[key]} ${line.trim()}`.trim();
    }
  }
  return fields;
}

function markdownFiles(dir) {
  return readdirSync(dir).flatMap((entry) => {
    const fullPath = join(dir, entry);
    if (statSync(fullPath).isDirectory()) {
      return entry === "node_modules" ? [] : markdownFiles(fullPath);
    }
    return entry.endsWith(".md") ? [fullPath] : [];
  });
}

function stripCode(markdown) {
  return markdown
    .replace(/\r\n/g, "\n")
    .replace(/^[ \t]*(`{3,}|~{3,}).*\n[\s\S]*?^[ \t]*\1[ \t]*$/gm, "")
    .replace(/(`+)[^`\n]*?\1/g, "");
}

for (const skill of skills) {
  const skillPath = join(root, skill, "SKILL.md");
  const fm = parseFrontmatter(readFileSync(skillPath, "utf8"));
  if (!fm) {
    problems.push(`${skill}/SKILL.md: missing YAML frontmatter block`);
    continue;
  }

  if (fm.name !== skill) {
    problems.push(
      `${skill}/SKILL.md: name "${fm.name ?? ""}" does not match directory "${skill}"`,
    );
  }
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(fm.name ?? "") || fm.name.length > 64) {
    problems.push(
      `${skill}/SKILL.md: name must be lowercase alphanumeric words joined by hyphens (max 64 chars)`,
    );
  }
  if (!fm.description) {
    problems.push(`${skill}/SKILL.md: missing description`);
  } else if (fm.description.length > 1024) {
    problems.push(
      `${skill}/SKILL.md: description is ${fm.description.length} characters (limit 1024)`,
    );
  }
  if (reserved.has(fm.name)) {
    problems.push(
      `${skill}/SKILL.md: "${fm.name}" collides with a reserved bundled skill or alias`,
    );
  }
}

const readmePath = join(root, "README.md");
if (existsSync(readmePath)) {
  const readmeText = stripCode(readFileSync(readmePath, "utf8"));
  for (const skill of skills) {
    const linked = new RegExp(
      `\\]\\((\\.\\/)?${skill}(\\/|\\/SKILL\\.md)?\\)`,
    ).test(readmeText);
    if (!linked) {
      problems.push(`README.md: missing link to skill "${skill}"`);
    }
  }
}

const allMarkdown = [
  readmePath,
  ...skills.flatMap((s) => markdownFiles(join(root, s))),
];

const linkPattern = /\]\(([^)\s]+)(?:\s+(?:"[^"]*"|'[^']*'))?\)/g;

for (const file of allMarkdown) {
  if (!existsSync(file)) continue;
  const text = stripCode(readFileSync(file, "utf8"));
  for (const [, target] of text.matchAll(linkPattern)) {
    if (/^(https?:|mailto:|#)/.test(target)) continue;
    let cleanTarget;
    try {
      cleanTarget = decodeURIComponent(target.split("#")[0]);
    } catch {
      problems.push(`${file.slice(root.length + 1)}: malformed link ${target}`);
      continue;
    }
    if (!cleanTarget) continue;
    const resolved = resolve(dirname(file), cleanTarget);
    if (!existsSync(resolved)) {
      problems.push(`${file.slice(root.length + 1)}: broken link ${target}`);
    }
  }
}

for (const problem of problems) console.error(problem);
console.log(`${skills.length} skill(s) checked, ${problems.length} problem(s).`);
process.exit(problems.length ? 1 : 0);
