# Coding Agents Template

<p align="center"><b>English</b> | <a href="./docs/readme/zh.md">简体中文</a> | <a href="./docs/readme/ru.md">Русский</a> | <a href="./docs/readme/es.md">Español</a> | <a href="./docs/readme/sh.md">Srpskohrvatski</a></p>

> An engineering standards suite for AI coding agents: `AGENTS.md` defines the core rules, combined with project state documentation, tech stack code standards, and automated validation scripts to standardize coding, documentation maintenance, and commit workflows.

## Catalogue

1. [Project Overview](#1-project-overview)
2. [Quick Start](#2-quick-start)
3. [Customization](#3-customization)
4. [Daily Workflow](#4-daily-workflow)
5. [Tech Stack Code Standards](#5-tech-stack-code-standards)
6. [Tool Integrations](#6-tool-integrations)
7. [Contributing](#7-contributing)
8. [FAQ](#8-faq)
9. [Acknowledgments](#9-acknowledgments)
10. [License](#10-license)

---

## 1. Project Overview

This repository provides a specification suite for AI coding agents, including behavior rule templates, project state documentation, stack-specific code standards, and zero-dependency setup and validation scripts. The documents and scripts have no dependencies on one another, so you can initialize the full suite with the setup script or take individual files as needed.

Unless otherwise noted, `AGENTS.md` refers to the `AGENTS.md` instance applied from the template in the target project.

### 1.1 Repository Contents

- **Template files** (under `templates/`, with placeholders for downstream projects to fill in):
  - [templates/AGENTS.md.example](./templates/AGENTS.md.example): Agent behavior rules template (workflow, doc sync, commit conventions, coding rules, forbidden actions, and the `CCC` / `3C` command); initializes as `AGENTS.md`
  - [templates/CODEBASE_STATE.md.example](./templates/CODEBASE_STATE.md.example): Project state template for recording directory structure, tech stack, architecture notes, registries (routes, components, services, stores, permissions, types), and environment variable conventions; initializes as `CODEBASE_STATE.md`
  - [templates/CHANGELOG.example](./templates/CHANGELOG.example): Changelog template following Keep a Changelog 1.1.0; initializes as `CHANGELOG`
- **Bundled reference docs** (synced automatically to the target project by the setup script; keep as reference, or modify or clear their contents as needed):
  - [docs/DECISION_LOG.md](./docs/DECISION_LOG.md): Records architecture choices, dependency changes, and trade-offs
  - [docs/TROUBLESHOOTING.md](./docs/TROUBLESHOOTING.md): Records known issues and their fixes
  - [docs/extras/SKILLS_RECOMMENDED.md](./docs/extras/SKILLS_RECOMMENDED.md): Optional list of Agent Skills for doc handling and commit checks
  - [PERSONA.md](./PERSONA.md): Optional agent conversation style configuration; not copied by default, and can be enabled, edited, or deleted as needed
- **Other directories and on-demand files**:
  - `docs/WIP.md`: Created on demand to record active tasks and cross-session iterative work
  - [code-standards/](./code-standards/): Code standard files split by language or framework
  - [script/](./script/): Zero-dependency setup scripts, Git Hooks, and Agent tool-use hooks

### 1.2 Core Features

- **Stack agnostic**: General rules (`§0`, `§1`, `§3`) are not tied to any language or framework; project and language details are added via `§2` and `code-standards/`.
- **Explicit confirmation and workflow boundaries**: Uses RFC 2119 rule levels to require pre-edit declarations and user confirmation before modifying existing files, defer doc edits during feature work, and handle doc sync and commits through the `CCC` / `3C` workflow.
- **Zero-dependency automated checks**: Git Hooks and Agent tool-use hooks use no third-party npm or Python packages, providing commit validation, blocks on reading sensitive files, and single-file post-edit linting.
- **Low coupling, selective adoption**: Documents and scripts do not depend on one another; you can adopt the whole set via the setup script or copy individual files on demand.

---

## 2. Quick Start

The documents and scripts in this repository have no dependencies on one another. You can set up the full suite with the setup script or take individual files as needed.

### 2.1 Setup Script

After cloning this repository, run `script/setup.sh` or `script/setup.ps1` to copy the template and reference files listed in [setup-files](./setup-files) into your target project directory (works for both new and existing projects):

- Generates `AGENTS.md`, `CODEBASE_STATE.md`, `CHANGELOG`, and related files in the target project;
- Skips files that already exist in the target project by default, overwriting only when the force flag is passed;
- Does not copy `PERSONA.md` by default; enable it via a flag or interactive prompt.

Interactive mode (prompts for the target directory and whether to copy `PERSONA.md`):

```bash
sh script/setup.sh        # macOS / Linux / Git Bash
./script/setup.ps1        # Windows PowerShell
```

Single-command mode:

```bash
sh script/setup.sh --target ../your-project --persona --force
./script/setup.ps1 -Target ..\your-project -Persona -Force
```

| Flag (sh / PowerShell) | Purpose |
| ---------------------- | ------- |
| `--target` / `-Target` | Target project directory to copy into; prompts interactively if omitted. |
| `--persona` / `-Persona` | Also copy `PERSONA.md`. |
| `--force` / `-Force` | Overwrite files that already exist in the target directory. |

[setup-files](./setup-files) lists one path or glob per line, with `#` for comments. It currently includes `/templates/*.example`, `/docs/*.md`, `/docs/extras`, and `PERSONA.md`.

### 2.2 Enabling Git Hooks and Agent Tool-Use Hooks

> Note: `setup-files` copies only template and doc files by default and excludes `script/`. To enable hook checks in your target project, first copy the `script/` directory from this repository to your target project root, then run the commands below inside the target project (after running `git init`).

macOS / Linux / Git Bash:

```bash
# Enable Git Hooks only
sh script/install-hooks.sh

# Enable Git Hooks and configure Agent tool-use hooks for specified clients
# Options: antigravity | claude | cursor | all (comma-separated for multiple clients)
sh script/install-hooks.sh --agent all
```

Windows PowerShell:

```powershell
# Enable Git Hooks only
./script/install-hooks.ps1

# Enable Git Hooks and configure Agent tool-use hooks
./script/install-hooks.ps1 -Agent all
```

#### Git Hooks (Zero External Dependencies)

The install script sets `core.hooksPath` to `script/git`, enabling two hooks:

- **`script/git/pre-commit`**:
  - Blocks mixing doc sync files (`AGENTS.md`, `CODEBASE_STATE.md`, `CHANGELOG`, `PERSONA.md`, `docs/*`) with code or script changes in the same commit;
  - Blocks accidentally staged `.env` / `.env.*` files (allows `*.example`, `*.sample`, `*.template`);
  - Checks that new `CHANGELOG` entries include a `YYYY-MM-DD HH:MM` timestamp and rejects entries prefixed directly with commit types such as `feat:` or `fix:`;
  - Runs `./node_modules/.bin/lint-staged` automatically if installed.
- **`script/git/commit-msg`**:
  - Requires commit messages in English (rejects CJK characters);
  - Forbids `Co-authored-by:` trailers;
  - Validates the Conventional Commits subject format `<type>(<scope>): <lowercase description>` (supports `feat`, `fix`, `refactor`, `style`, `docs`, `chore`, `perf`, `test`, `build`; allows Git-generated `Merge`, `Revert`, `fixup!`, `squash!` subjects);
  - Rejects a trailing period `.` on the subject line and prints a warning if the subject exceeds 72 characters.

#### Agent Tool-Use Hooks (PreToolUse / PostToolUse)

Uses Node.js >= 18 built-in modules only, with no extra dependencies. When `--agent` / `-Agent` is passed, the install script invokes `script/agent/install.mjs` to write or merge hook configurations for the target clients:

| Client | Target Config File |
| ------ | ------------------ |
| `antigravity` | `.agents/hooks.json` |
| `claude` | `.claude/settings.json` |
| `cursor` | `.cursor/hooks.json` |

Includes two tool-use hook scripts and unit tests:

- **`script/agent/guard.mjs`** (PreToolUse check):
  - Blocks reading real config files (`.env*`, `.yml`, `.yaml`, `.toml`, `.ini`, `.properties`, `.conf`, `.json`, and non-source `*config*` files) via file-read tools or shell commands; allows `*.example*`, `*.sample*`, `*.template*`, and `package.json`;
  - Blocks unconfirmed package install commands (`npm`, `pnpm`, `yarn`, `bun`, `pip`, `uv`, `poetry`, `cargo`, `go get`, etc.; set `CCC_ALLOW_INSTALL=1` to allow explicitly);
  - Blocks blanket staging commands (`git add .`, `git add -A`, `git add --all`, `git add *`) and destructive commands (`rm -rf /`, `git push --force` / `-f`).
- **`script/agent/post-edit.mjs`** (PostToolUse check):
  - After editing or writing `.ts`, `.tsx`, `.js`, `.jsx`, `.mjs`, `.cjs`, `.vue`, or `.svelte` files, runs `eslint --quiet` on the modified file and returns diagnostics if `./node_modules/.bin/eslint` exists.
- **`script/agent/guard.test.mjs`** (unit tests):
  - Run `node --test script/agent/guard.test.mjs` to verify the behavior of `guard.mjs` and `install.mjs`.

### 2.3 Post-Setup Configuration

1. Fill in the `TODO` placeholders in `§2` of `AGENTS.md` per [§3 Customization](#3-customization), and import matching language rules from [§5 Tech Stack Code Standards](#5-tech-stack-code-standards).
2. Fill in the directory map, tech stack table, architecture notes, and conventions in `CODEBASE_STATE.md`.
3. Add any known issues or existing technical decisions to `docs/TROUBLESHOOTING.md` and `docs/DECISION_LOG.md`.
4. Optionally install recommended skills from [docs/extras/SKILLS_RECOMMENDED.md](./docs/extras/SKILLS_RECOMMENDED.md) (such as the `ccc` suite, `changelog-principle`, and `humanizer-zh`).

---

## 3. Customization

### 3.1 Configuring AGENTS.md

`AGENTS.md` has seven sections (`§0`–`§6`):

| Section | Contents | Project Customization |
| ------- | -------- | --------------------- |
| `§0 General Rules` | Work loop, deferred doc edits and sync triggers, commit rules, diagram format, skill loading rules | Usually kept as-is |
| `§1 Language-Agnostic, General Coding Rules` | Coding scope, immutable bindings, single responsibility, loop conventions, barrel module APIs | Extend or replace per language |
| `§2 Project and Stack-Specific Rules` | Project role and stack (`2.1`), framework integration rules (`2.2`), naming conventions (`2.3`) | **Required** (template has `TODO` placeholders) |
| `§3 Forbidden` | Edit safety, doc and Git constraints, code/architecture and command execution bans | Add rules as needed |
| `§4 Quick Commands` | `CCC` / `3C` doc sync and commit command | Usually kept as-is |
| `§5 Documentation Map` | File index for `CODEBASE_STATE.md`, `docs/*`, and `CHANGELOG` | Adjust paths if needed |
| `§6 Agent Persona` | Optional `@PERSONA.md` import | Delete if unused |

Start by replacing the three `TODO` placeholders in `§2`:

```markdown
## §2. Project and Stack-Specific Rules

### 2.1 Role and Context

You are an AI coding assistant maintaining [project_name] — a Vue 3 + TypeScript web application.

### 2.2 Framework Integration Rules

- **2.2.1 Strict UI separation:** Components render UI only; keep business logic out of component files except component-local state.
- **2.2.2 Services and stores:** Route all API calls through `src/services/`; store cross-component state in Pinia stores under `src/store/`.

### 2.3 Naming Conventions

- **2.3.1 Files:** `kebab-case` (e.g., `user-profile.vue`, `api-service.ts`).
- **2.3.2 Components:** `PascalCase` (e.g., `UserProfile`, `BaseButton`).
- **2.3.3 Routes:** `kebab-case` paths (`/user/profile-detail`); `PascalCase` route names (`UserProfile`).
- **2.3.4 Composables and stores:** `camelCase` with `use` prefix (`useUserStore`), source files in `kebab-case` without prefix (`user-store.ts`).
- **2.3.5 Services and constants:** Services in `kebab-case` (`user-api.ts`); constants in `UPPER_SNAKE_CASE`.
```

You do not need to write language-specific coding rules from scratch. Refer to the files under `code-standards/` in [§5 Tech Stack Code Standards](#5-tech-stack-code-standards), and merge or replace them into `§1` / `§2` of `AGENTS.md` according to your project's languages.

> By default, `AGENTS.md` is written in English to reduce parsing differences across models and save context tokens. If your team prefers Chinese, adjust the first-line instruction in the file accordingly.

### 3.2 Configuring CODEBASE_STATE.md

`CODEBASE_STATE.md` contains `§1`–`§13`. Fill them in based on your project and remove unused sections and template examples (`Eg.` blocks):

- **`§1 Directory Map`**: Top-level directory layout (keep folder hierarchy only; do not list every file).
- **`§2 Tech Stack`**: Tech stack table, for example:

```markdown
## 2. Tech Stack

| Layer        | Choice | Notes |
| ------------ | ------ | ----- |
| UI framework | Vue 3  | SFC + `<script setup lang="ts">` |
| Language     | TypeScript | Strict mode, no `any` |
| Bundler      | Vite 5 | `@` → `./src` |
| Styling      | Tailwind CSS | Utility-first |
| State        | Pinia  | `src/store/` |
| HTTP Client  | Axios  | `src/services/` |
```

- **`§3 Architecture Overview`**: System architecture description; use Mermaid code blocks for diagrams if needed.
- **`§4`–`§9` Registries**: Record `Routes`, `Components`, `Services`, `Stores`, `Permissions`, and `Types` in order so agents can check existing names before coding and avoid collisions; remove unused registries.
- **`§10`–`§13` Engineering Conventions**: CSS conventions, API path and request conventions, state management boundaries (global state vs. component-local state), and environment variable files and loading behavior.

### 3.3 Conversation Style Template

[PERSONA.md](./PERSONA.md) is an optional agent conversation style template. It is copied to the target project only when `--persona` / `-Persona` is passed to the setup script, and is included via `§6` (`@PERSONA.md`) of `AGENTS.md`.

Edit its tone and boundary rules to fit your team. If you do not want conversation style configuration, delete `§6` from `AGENTS.md` (and `PERSONA.md` from the target project).

---

## 4. Daily Workflow

The workflow below maps to `§0`, `§1`, `§3`, and `§4` in `AGENTS.md`. Rules follow RFC 2119 levels: **MUST** / **MUST NOT** are mandatory; **SHOULD** / **SHOULD NOT** are strong defaults (explain any deviation); plain prose / **MAY** are optional guidance.

### 4.1 Pre-Edit Checks, Declarations, and Confirmation

- **ReAct loop and blocker stop (`§0.1.7`)**: The agent works in a ReAct loop (reason, act, observe), adjusting based on actual source code, tool output, and user feedback. If blocked after 2 attempts in the same direction, it must stop and explain the situation.
- **Pre-edit declaration and user confirmation (`§1.1.1`, `§1.1.2`)**:
  - Allowed work modes are limited to `confirming` (clarifying requirements), `coding` (feature implementation and fixes), `boilerplating` (scaffolding and templates), and `first-glimpse review` (read-only initial review);
  - Before modifying or creating any file, the agent must read relevant existing files first, output the `MODE` and `FILES` declaration block along with the concrete modification plan, and stop to wait for explicit user approval by default;
  - Waiting may be skipped only when the user explicitly specified both the exact target file(s) and exact change with no design choices, or explicitly instructed immediate execution without waiting; edits must stay strictly within the approved or instructed scope.
- **Pre-write checklist (`§0.1.6`)**: Copy the checklist into the plan before writing code and verify each item:
  - Concrete modification plan presented and approved (or narrow exemption in `§1.1.2` objectively met), with work mode declared and target files listed (`§1.1.1`, `§1.1.2`);
  - `docs/WIP.md` and `CODEBASE_STATE.md` checked for active feature areas and directory structure;
  - Existing keys, routes, stores, and services checked in source code to avoid naming collisions (code wins over docs);
  - `docs/DECISION_LOG.md` checked for existing architecture or dependency decisions, raising conflicts before changing course;
  - Existing target files read before editing (`§3.1.3`);
  - Edits strictly restricted to approved files and scope (`§3.1.1`), leaving `CODEBASE_STATE.md`, `CHANGELOG`, `docs/*`, and `AGENTS.md` untouched during feature work (`§3.2.1`).
- **Subagent rules (`§0.1.8`)**: Subagents are allowed, though fork-style subagents should be avoided when possible. If the workload calls for subagents when the user has not asked for them, ask the user before spawning any.

### 4.2 Development and Change Constraints

- **Work scope (`§1.1.1`, `§3.1`)**: Do not refactor or edit unrelated code unprompted; do not edit any files during research-only or explanation-only turns.
- **Dependency and config safety (`§1.1.4`, `§3.1.4`, `§3.4.2`)**: List package names and wait for confirmation before adding dependencies, and record the rationale in `docs/DECISION_LOG.md`; do not read real config files (such as `.env`, `.yaml`, `.yml`; only `*.example`, `package.json`, and framework config files are allowed).
- **Registry changes (`§1.1.3`, `§3.3.5`)**: When removing registered items such as routes, stores, or services, move them to the end of the corresponding table with strikethrough formatting during doc sync instead of deleting them silently; do not silently rename exported symbols or API paths.

### 4.3 Doc Sync and Commits: CCC / 3C

Defer project doc edits during feature development. After a task finishes, the agent prompts to run `CCC` / `3C` (or the user can trigger it with `"sync the docs"`, `"prep for commit"`, or `"fill in the changelog"`), executing three steps in fixed order:

1. **Changelog**: Update `CHANGELOG` following Keep a Changelog 1.1.0 (load `ccc-changelog` / `changelog-principle` first and run its checklist; skip for doc-only edits or refactors invisible to users).
2. **Codebase**: Update `CODEBASE_STATE.md`, `docs/DECISION_LOG.md`, and `docs/WIP.md` only when directory structure, module layout, public APIs, or architecture decisions changed (skip if no structural changes occurred).
3. **Commit**: Follow Conventional Commits 1.0.0 (English, imperative mood, lowercase, no trailing period); split atomic commits by independent intent, and **keep code changes and doc syncs in separate commits** (code first, then `docs:`); stage with explicit paths via `git add` (never `git add .` / `git add -A` and no `Co-authored-by:` trailers); confirm commit messages in batch via the question tool before committing.

### 4.4 Skills and Diagram Conventions

- **Skill management (`§0.5`)**: Keep `.agents/skills/<name>/SKILL.md` as the sole editable source and load skills through the agent's native skill mechanism; do not read `SKILL.md` directly with file-read tools or edit deployed copies. See [docs/extras/SKILLS_RECOMMENDED.md](./docs/extras/SKILLS_RECOMMENDED.md) for recommended skills (including `ccc`, `ccc-commit`, `ccc-changelog`, `ccc-codebase`, `changelog-principle`, `humanizer`, `humanizer-zh`, and `qu-ai-wei`).
- **Diagram formats (`§0.4`)**: Use Mermaid for box-and-line diagrams (flowcharts, architecture diagrams, sequence diagrams); use ASCII only for directory trees; render other diagrams as standalone SVG files referenced from docs.

---

## 5. Tech Stack Code Standards

### 5.1 Language Code Standards

`code-standards/` contains standalone code standard snippets organized by language or framework for importing into [§3.1 Configuring AGENTS.md](#31-configuring-agentsmd).

| Language / Framework | File Path | Status | Coverage |
| -------------------- | --------- | ------ | -------- |
| TypeScript | [code-standards/typescript.md](./code-standards/typescript.md) | Available | Bans `var` and `any`, typed Props/Emits, single-responsibility functions with blank lines between logical stages, doc comments and inline spec references, `LiteralUnion<T>`, array/object/plain `for` loop conventions |
| Java | [code-standards/java.md](./code-standards/java.md) | Available | Prefers `final` bindings, explicit public types and null safety (`Optional`), single-responsibility methods with blank lines between stages, Javadoc and inline spec references, Stream/`entrySet()`/plain `for` conventions, package boundaries and naming |
| Spring Boot | [code-standards/spring-boot.md](./code-standards/spring-boot.md) | Available | `Controller → Manager → Service → DAO` layering, unified response envelope, `@RequestParam`/`@RequestBody` binding, Entity/DTO classification, API versioning, backend verification and config-read rules |
| Vue 3 | [code-standards/vue3.md](./code-standards/vue3.md) | Placeholder (TBD) | File created; rules to be added |

Usage:

1. Pick the file matching your project language from `code-standards/`, and merge or replace its rules into `§1` (general coding rules) or `§2` (project and stack rules) of your project's `AGENTS.md`.
2. For other languages, add a `kebab-case` file (such as `python.md` or `go.md`) under `code-standards/`.

### 5.2 Tech Stack Templates

This repository currently provides generic base templates under [templates/](./templates/) with no stack lock-in. Stack-specific preset templates are planned as follows:

| Stack | Location | Status | Notes |
| ----- | -------- | ------ | ----- |
| Generic template | [templates/](./templates/) | Available | Stack-agnostic base templates (`AGENTS.md.example`, `CODEBASE_STATE.md.example`, `CHANGELOG.example`) |
| Vue 3 | `templates/vue3/` | Planned | Preset rules for Vue 3 + TypeScript + Vite + Pinia |
| React | `templates/react/` | Planned | To be added |
| Svelte | `templates/svelte/` | Planned | To be added |
| Node.js | `templates/nodejs/` | Planned | To be added |

Before stack-specific templates are ready, copy the generic templates via [§2.1 Setup Script](#21-setup-script) and combine them with language rules from `code-standards/`.

---

## 6. Tool Integrations

`AGENTS.md` follows the [AGENTS.md](https://agents.md/) open format. Most Agent clients read it directly using the generic setup below; clients that need extra configuration are listed after it.

### 6.1 Generic Setup

Place `AGENTS.md` at the repository root. In a monorepo, you can place another `AGENTS.md` inside each package directory; the file closest to the edited file takes precedence.

### 6.2 Claude Code

Recent versions of Claude Code read `AGENTS.md` directly when the project has no `CLAUDE.md`, while older versions only read `CLAUDE.md`. Create `.claude/CLAUDE.md` with a single line:

```markdown
@AGENTS.md
```

### 6.3 Gemini CLI

`.gemini/settings.json`:

```json
{ "context": { "fileName": "AGENTS.md" } }
```

### 6.4 Aider

`.aider.conf.yml`:

```yaml
read: AGENTS.md
```

### 6.5 Client Support for Tool-Use Hooks

Antigravity, Claude Code, and Cursor can generate or merge tool-use hook configurations automatically using the install script in [§2.2 Enabling Git Hooks and Agent Tool-Use Hooks](#22-enabling-git-hooks-and-agent-tool-use-hooks).

---

## 7. Contributing

Issues and Pull Requests are welcome.

### 7.1 Contribution Areas

- **Language standard files**: Expand existing language standards or add rules for additional languages.
- **Tech stack templates**: Add preset templates for specific tech stacks.
- **Generic templates and docs**: Improve generic templates, the recommended skills list, and multilingual documentation.
- **Scripts and hooks**: Improve cross-platform compatibility, validation checks, and test coverage for setup scripts, Git Hooks, and Agent tool-use hooks.

### 7.2 Repository Constraints and Commit Requirements

- **Zero external dependencies in scripts**: `script/git/` and `script/agent/` (Node.js >= 18 built-in ESM modules only) must not introduce third-party npm or Python packages. Shell scripts must keep LF line endings with defensive `\r` stripping, and new setup or install scripts should provide both `sh` and PowerShell entrypoints.
- **Template consistency**: Changes to shared workflow rules must match between the project rules and the generic templates, and templates must remain stack agnostic.
- **Language and naming conventions**: Write `AGENTS.md` and template prose in English; use `UPPER_SNAKE_CASE` for root protocol files and `kebab-case` for standard and script files.
- **Commit conventions**: Write commit messages in English following Conventional Commits 1.0.0 (no trailing period, no `Co-authored-by:` trailers); keep code/script changes and doc syncs (`AGENTS.md`, `CHANGELOG`, `docs/*`, etc.) in separate commits.
- **Local verification**: Run `sh script/install-hooks.sh` (or `./script/install-hooks.ps1`) to enable local Git Hooks before committing; if you modify `script/agent/`, run `node --test script/agent/guard.test.mjs` to confirm tests pass.

---

## 8. FAQ

### 8.1 Do all sections in AGENTS.md need to be filled in?

No. Keep the general rules and fill in the `TODO` placeholders in `§2` based on your project. Unused optional modules can be removed directly.

### 8.2 Can AGENTS.md alone stop agents from reading .env or committing sensitive files?

Not reliably on its own. `AGENTS.md` operates at the prompt level and cannot replace deterministic enforcement. To block reading sensitive config files, unconfirmed dependency installs, blanket `git add`, and accidental `.env` commits, also enable the Git Hooks and Agent tool-use hooks in [§2.2](#22-enabling-git-hooks-and-agent-tool-use-hooks).

### 8.3 Why does the template require English for AGENTS.md and commit messages?

Using English in `AGENTS.md` saves context tokens, since the same meaning takes fewer tokens in English than in Chinese, and reduces instruction-parsing differences across models and toolchains.

Using English in commit messages matches the validation rules in `script/git/commit-msg`.

If your project needs Chinese rules or Chinese commits, edit `AGENTS.md` and the corresponding hook scripts as needed.

### 8.4 Are the skills in docs/extras/SKILLS_RECOMMENDED.md required?

No. The recommended skills are optional enhancements; without them, agents still follow the rules in `AGENTS.md`. To run the full `CCC` / `3C` commit and changelog format checks, installing the `ccc` suite and `changelog-principle` is recommended.

---

## 9. Acknowledgments

This template is built on the [AGENTS.md](https://agents.md/) open format. Commit message and changelog formats follow [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/) and [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/).

---

## 10. License

[MIT + NO CLAUDE License (MITNC-1.0)](./LICENSE)
