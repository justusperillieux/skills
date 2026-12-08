---
name: lang-python
description: >-
  Modern Python coding defaults and non-obvious footguns (uv, ruff, ty/pyright,
  pytest, FastAPI/PyTorch/notebooks, typing, asyncio, subprocess & encoding
  safety). Use when writing, editing, or reviewing Python code, or as a
  language overlay during diff-review, review-loop, or council passes. Language
  overlay: for bug investigations (debug-root-cause), closeout loops
  (review-loop), or architecture (backend-design), lead with that skill and
  load this alongside.
---

# Python Best Practices & Footguns

Lean modern Python craft focused on toolchain defaults and recurring agent
footguns. Respect the target repo's pinned tools and Python version first
(`pyproject.toml`, `.python-version`, lockfile). When used as an overlay during
a review or `council` pass, the primary skill's action mode and gates govern
(run non-mutating checks only in `review-only` mode).

## Modern Toolchain & Verification

- **Greenfield defaults:** `uv` (`pyproject.toml` + `uv.lock`, `uv run ...` —
  avoid bare `pip install` into global interpreters or legacy `setup.py`),
  `ruff`, `ty` or `pyright` (`mypy` if already standardized), and `pytest`.
- **Verification gate *(standalone edits)*:** run the repo's pinned checks —
  e.g. `ruff check`, `ruff format --check`, type checker (`ty`/`pyright`/`mypy`),
  and `pytest` (never run mutating `ruff format` or environment-mutating
  installs during read-only reviews).

## High-Signal Footguns & Idioms

1. **No mutable function defaults or plain class attributes.** Never write
   `def f(xs=[])` or a mutable list/dict on a plain class body; use `None` +
   guard (or `dataclasses.field(default_factory=list)` on dataclasses).
2. **Keep `asyncio` safe and leak-free.**
   - Never call blocking I/O (`requests`, `time.sleep`, sync DB/file loops) on
     the event loop — use async clients or `asyncio.to_thread`.
   - Hold strong references to background `asyncio.create_task(...)` handles
     (unreferenced tasks can be garbage-collected mid-flight), or prefer
     `asyncio.TaskGroup` *(Python 3.11+)*.
   - On Python 3.8+, `asyncio.CancelledError` inherits from `BaseException`
     (not `Exception`): never swallow it inside bare `except:` or
     `except BaseException:` — use `try/finally` for cleanup or explicitly
     re-raise `CancelledError`.
3. **Validate untrusted payloads at runtime.** Standard `@dataclass` does
   **not** validate field types at runtime — validate external I/O with
   Pydantic or explicit checks before constructing domain objects instead of
   passing loose `dict[str, Any]`. Use `collections.abc` (`Sequence`,
   `Mapping`) for read-only parameter types.
4. **Preserve exception chains.** Re-raise domain errors with
   `raise DomainError(...) from err` so original tracebacks stay intact.
5. **Subprocess & cross-platform encoding hygiene.**
   - Pass argument lists to `subprocess.run([...], check=True, timeout=...)` —
     never `shell=True` with interpolated strings.
   - Always specify `encoding="utf-8"` on text file I/O (Windows defaults to
     locale codepages, not UTF-8).
6. **Avoid import-time side effects & late-binding loop closures.** Do not open
   connections, load weights/models, or mutate global state on module import.
   Bind loop variables explicitly inside closures (`lambda x=x: ...`).
