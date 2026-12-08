---
name: lang-shell
description: >-
  Portable, defensive Bash and POSIX shell scripting defaults and non-obvious
  footguns (errexit traps, quoting, Bash 3.2/macOS empty-array traps, temp-file
  cleanup, GNU-vs-BSD portability, and shellcheck hygiene). Use when writing,
  editing, or reviewing shell scripts, CI shell steps, or Makefile recipes, or
  as a language overlay during diff-review, review-loop, or council passes.
  Language overlay: for bug investigations (debug-root-cause), closeout loops
  (review-loop), CI/CD workflows (ci-pipelines), CLI UX contracts
  (sdk-cli-design), or Terraform/K8s infra ops (infra-design), lead with that
  skill and load this alongside.
---

# Shell Scripting Best Practices & Footguns

Shell scripts fail silently and destructively when variables expand unquoted or
OS flags diverge. Write scripts defensively, and switch to Python/Node/Go once
logic needs structured data or JSON parsing. When used as an overlay during a
review or `council` pass, the primary skill's action mode and gates govern.

## Toolchain & Verification

- **Syntax check under the actual target interpreter:** `bash -n <script>` (or
  `dash -n` / `sh -n` matching the script's shebang and deployment shell).
- **Static analysis & formatting:** `shellcheck <script>` and `shfmt -d
  <script>` (when installed), plus an isolated dry-run test covering paths with
  spaces, empty glob matches, and unknown flags.

## High-Signal Footguns & Idioms

1. **Choose the shell explicitly and know exact `set -euo pipefail` traps.**
   - Use `#!/usr/bin/env bash` with `set -euo pipefail` (or `#!/bin/sh` with
     `set -eu` for POSIX-only scripts).
   - **`errexit` traps:** `set -e` is disabled inside `if`/`while` conditions
     and on the left-hand side of `&&`/`||` chains (not the final command), and
     propagates disabled into functions called there. Also,
     `local x="$(failing_cmd)"` masks `failing_cmd`'s exit code because `local`
     exits `0` — declare `local x` first, then assign `x="$(...)"`.
2. **Quote every expansion and handle Bash 3.2/macOS empty arrays.**
   - Always quote `"$var"`, `"$@"`, and `"${arr[@]}"`. Store command flags in a
     Bash array, never a plain string.
   - Under `set -u` on macOS's default `/bin/bash` (Bash 3.2), expanding an
     empty array `"${arr[@]}"` throws `unbound variable` — guard with
     `${arr[@]+"${arr[@]}"}` (or check `(( ${#arr[@]} > 0 ))`).
   - Put `--` before variable paths/patterns (`rm -rf -- "$dir"`,
     `grep -- "$pat"`) so leading `-` values are never parsed as flags.
3. **Never parse `ls` or `eval` untrusted input.**
   - Iterate globs safely: `[ -e "$f" ] || [ -L "$f" ] || continue` (checking
     `-L` catches dangling symlinks; `shopt -s nullglob` is **Bash-only**).
   - Read lines with `while IFS= read -r line`.
   - Prefer `find ... -exec cmd {} +` (or `while IFS= read -r -d ''`) over
     `find ... -print0 | xargs -0` — on empty input, GNU `xargs` runs once with
     zero args unless `-r` is passed, while BSD/macOS `xargs` skips execution.
4. **Clean up temp files safely with `mktemp` + `trap`.** Create scratch dirs
   via `tmp="$(mktemp -d)"` in **global scope** (a `local` variable in a
   function triggers `unbound variable` under `set -u` when `EXIT` fires after
   the function returns) and register `trap 'rm -rf -- "${tmp:-}"' EXIT`.
5. **Avoid GNU vs. BSD (macOS) incompatibilities.**
   - `sed -i` requires `sed -i ''` on macOS vs. `sed -i` on GNU — write to a
     temp file and `mv`, or use `awk`/`python3`.
   - Avoid GNU-only `readlink -f` (older macOS), `date -d`, `grep -P`, and
     `find -printf` in cross-platform scripts; use `cd ... && pwd -P` for
     canonical directories.
6. **Keep secrets out of argv and `set -x` traces.** Command-line arguments
   appear in `ps`; pass secrets via env vars or stdin/files, and never enable
   `set -x` around tokens. For user-facing CLI flags, exit codes, and stream
   contracts, follow [`sdk-cli-design`](../sdk-cli-design/SKILL.md).
