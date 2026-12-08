# DECISION_LOG

> Non-obvious trade-offs: dependency swaps, architecture changes, new tooling. Append a row per decision; never silently re-decide a past entry — raise it in chat first if a new approach contradicts one.

| Date | Decision | Why | Alternatives considered |
| ---- | -------- | --- | ------------------------ |
| 2026-12-08 | Implement Git hooks (`script/git/`) in POSIX `sh` and Agent runtime hooks (`script/agent/`) in zero-dependency Node.js (>= 18 ESM built-ins) | Keep the template repository runnable without `npm install` or Python while supporting cross-platform Windows/POSIX environments and multi-client hook adapters | Husky + commitlint (adds npm dependencies), Python `pre-commit` + `gitlint` (requires Python runtime) |
