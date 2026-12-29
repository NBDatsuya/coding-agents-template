# Java Code Standards

> A complete, self-contained Java ruleset for `AGENTS.md` §1 (Code Structure, Iteration Conventions, and Package Boundaries) and §2.3 (Naming Conventions). When you use this template for a Java project, adapt or drop these into your `AGENTS.md` in place of the generic defaults.

## Basics

- **Prefer immutable bindings.** Default to `final` for variables, fields, and parameters; introduce mutable variables only when reassignment is real.
- **Explicit public types and null safety.** Give public method signatures and non-trivial payloads explicit types, and handle nullable values safely (`Optional` or explicit guards) rather than passing bare nulls.
- **Single Responsibility Principle.** Keep each method focused on one task; split multi-stage methods rather than letting them accrete.
- **Blank lines between stages.** Within a method body, separate distinct logical stages with a blank line so each phase reads as one visual block.
- **Doc comments on public methods.** Give each public method a Javadoc comment (`/** ... */`) describing its purpose; use single-line `//` comments only for necessary clarifications inside the body.
- **Inline spec references.** When a comment describes behavior governed by a spec or design doc, put the reference at the end of the relevant sentence (`...detail. See <doc> <section>.`).
- **No magic numbers.** Define named `static final` constants in dedicated constant classes or interfaces rather than scattering unnamed literals.
- **Loop hygiene.** Avoid heavy operations (such as repeated DB/cache queries, regex compilation, or heavy object allocation) inside tight loops; pre-compute loop-invariant values outside the loop.

## Iteration Conventions

- **Declarative collection operations.** Prefer Java Stream operations (`map`, `filter`, `collect`, `anyMatch`, `allMatch`) over manual loops when expressing collection transforms clearly with minimal side effects.
- **Safe map and collection iteration.** Iterate maps via `entrySet()` or `keySet()` cleanly; never mutate a collection structurally while iterating (use `Iterator.remove()` or `removeIf()`).
- **Plain `for` loops.** Use a plain `for` loop when early exit, index arithmetic, checked exceptions, or a hot path requires it, and document non-obvious reasons.

## Package Boundaries & Naming

- **Explicit package boundaries.** Keep domain and layer packages modular with one-way dependencies so callers rely only on each package's public contract.
- **Naming conventions:**
  - **Packages:** `lowercase` (e.g., `controller`, `service`, `manager`, `dao`)
  - **Classes / Interfaces / Records / Enums:** `PascalCase` (e.g., `AuthController`, `DictService`)
  - **Methods & variables:** `camelCase` (e.g., `getById`, `pageSize`)
  - **Constants:** `UPPER_SNAKE_CASE` (e.g., `MAX_PAGE_SIZE`)
