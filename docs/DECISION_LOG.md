# DECISION_LOG

> Non-obvious trade-offs: dependency swaps, architecture changes, new tooling. Append a row per decision; never silently re-decide a past entry — raise it in chat first if a new approach contradicts one.

| Date | Decision | Why | Alternatives considered |
| ---- | -------- | --- | ------------------------ |
| 2026-12-08 | Implement Git hooks (`script/git/`) in POSIX `sh` and Agent runtime hooks (`script/agent/`) in zero-dependency Node.js (>= 18 ESM built-ins) | Keep the template repository runnable without `npm install` or Python while supporting cross-platform Windows/POSIX environments and multi-client hook adapters | Husky + commitlint (adds npm dependencies), Python `pre-commit` + `gitlint` (requires Python runtime) |
| 2026-12-08 | Move the commit approval prompt, option labels, and post-commit report out of `AGENTS.md` / `AGENTS.md.example` into the `ccc-commit` skill, and have them follow the user's language instead of fixed Chinese text | Keep the shipped template short and avoid forcing one language on downstream projects; the format has one owner (the skill) instead of three copies. No fallback is written for a missing skill, so a project without `ccc-commit` has no defined prompt format | Keep the inline template in each `AGENTS` file (three copies drift), keep fixed Chinese wording (wrong for non-Chinese users), add a "skill missing" fallback sentence (rejected to keep the template short) |
