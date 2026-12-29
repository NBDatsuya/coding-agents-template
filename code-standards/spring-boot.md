# Spring Boot Code Standards

> A Spring Boot + MyBatis-Plus ruleset for `AGENTS.md` §2 (Project and Stack-Specific Rules) and §3 (Forbidden). Adapt response wrapper names, package layout, and API prefixes to match your backend.

## Layered Architecture

Dependencies point one way: `Controller → Manager → Service → DAO`, with `Controller → Service` allowed for single-entity calls. Never point upward or sideways between Managers.

| Layer | Owns | Must not |
| --- | --- | --- |
| Controller (`controller/**`) | Request binding, `@Valid`, wrapping results in the unified response envelope, delegating to one `Service` or `Manager` | Hold business logic, inject a `Mapper`, or compose multiple `Service`s |
| Manager (`manager/`) | Multi-service workflows (import/export, cascade ops, auth/token flows, permission checks, multi-entity `@Transactional` boundaries) | Inject a `Mapper` (talks to data only through `Service`s) |
| Service (`service/impl`, `ServiceImpl<Mapper, Entity>`) | Single-entity (or view) CRUD and entity-level rules (uniqueness/conflict checks) | Depend on a `Manager` or orchestrate multi-entity workflows |
| DAO (`dao/`) | MyBatis-Plus `Mapper` interfaces and custom SQL | Contain business rules |

- A `Service` **MAY** call another `Service` only to validate its own entity; anything broader belongs in a `Manager`.
- If a `Controller` method needs two `Service`s, create or extend a `Manager` instead of composing them in the `Controller`.

## API, Response & Data Modeling

- **Unified response wrapper.** Always wrap controller outputs in the project's unified response envelope (e.g., `HTTPResponse<T>` / `ApiResponse<T>`); never return raw responses.
- **Parameter binding convention.** When avoiding path variables, bind GET parameters with `@RequestParam` and POST payloads with `@RequestBody` instead of `@PathVariable`.
- **Entity & DTO classification.** Group entities by persistence/transfer role (`pojo`, `excel`, `redis`, `view`) and DTOs by boundary (`param`, `request`, `response`).
- **API paths & versioning.** Use `kebab-case` paths grouped under explicit version or role prefixes (e.g., `/api/v1/*`, `/api/v2/*`, `/api/admin/*`), and keep public auth/whitelist routes documented.

## Verification & Forbidden

- **Compile & test verification.** Run compile/build and relevant tests to verify backend changes; list new dependencies and wait for user confirmation plus a `DECISION_LOG.md` entry before adding them.
- **Forbidden:**
  - Bypassing layered boundaries (e.g., calling `Mapper` from `Controller` or `Manager`).
  - Returning unwrapped responses from controllers.
  - Silent renames of API endpoints, services, or mappers.
  - Reading real config files (`*.yml`, `*.yaml`, `*.properties`, `.env`) except `*.example` samples; reading `pom.xml` is allowed.
