# TypeScript Code Standards

> A complete, self-contained TypeScript ruleset for AGENTS.md §3 (Code Standards). When you clone this template for a TypeScript project, adapt or drop these into §3 in place of the language-agnostic defaults. Add your own language files under `code-standards/` as needed.

## Basics

- **No `var`.** `const` by default, `let` only when reassignment is real.
- **No `any`.** Use `unknown` + narrowing, or a real type. (Existing `any` in early scaffold code is tech debt to tighten, not a license to add more.)
- **Typed props and emits.** All props typed; all events typed. Non-trivial payloads get a named type used at both ends.
- **Single Responsibility Principle.** Functions should do one thing; when a function grows multiple distinct stages, split it rather than letting it accrete.
- **Blank lines between stages.** Within a function body, separate distinct logical stages with a blank line so each phase reads as one visual block.
- **Doc comments on functions.** Every function carries a documentation comment (`/** ... */`) describing its purpose; use single-line `//` comments only for necessary clarifications inside the body.
- **Inline spec references.** When a comment describes behavior governed by a spec or design doc, put the reference at the end of the relevant sentence or block — never mid-sentence. Pattern: `…detail. See <doc> <section>.` Do not interrupt the description with a parenthetical citation at the front.
- **Public types survive autocomplete.** Prefer `LiteralUnion<T>` over `T | string` for open string unions.

## Iteration Conventions

- **Array iteration.** Prefer chainable methods (`forEach`, `map`, `filter`, `reduce`, `some`, `every`, etc.) over raw `for` loops unless performance is critical in hot paths. Chainable methods express intent more clearly and reduce mutative side effects.
- **Object iteration.** Prefer `Object.entries()` combined with array methods over `for...in` loops. Avoid `for...in` due to prototype chain pitfalls; use `Object.keys()` or `Object.entries()` with explicit type guards when needed.
- **Plain `for` loops.** Only use when you need to break early, need index arithmetic, or are in a performance-sensitive section. Document the reason if it's not obvious.
