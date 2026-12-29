# Coding Agents Template

<p align="center"><a href="../../README.md">English</a> | <b>简体中文</b> | <a href="./ru.md">Русский</a> | <a href="./es.md">Español</a> | <a href="./sh.md">Srpskohrvatski</a></p>

> 面向 AI 编程智能体的工程规范套件：以 `AGENTS.md` 为核心规则，结合项目状态文档、技术栈代码规范与自动化校验脚本，统一约束编码、文档维护与提交流程。

## 目录

1. [项目简介](#1-项目简介)
2. [快速开始](#2-快速开始)
3. [自定义配置](#3-自定义配置)
4. [日常工作流](#4-日常工作流)
5. [技术栈代码规范](#5-技术栈代码规范)
6. [工具集成](#6-工具集成)
7. [参与贡献](#7-参与贡献)
8. [常见问题](#8-常见问题)
9. [致谢](#9-致谢)
10. [许可证](#10-许可证)

---

## 1. 项目简介

本仓库提供面向 AI 编程智能体的规范套件，包含行为规范模板、项目状态文档、技术栈代码规范以及零外部依赖的初始化与校验脚本。各文档与脚本之间没有互相依赖关系，既可通过脚本整套初始化，也可按需单独取用。

除特殊说明，提到的AGENTS.md均为应用了模板且位于目标项目的AGENTS.md 实例。

### 1.1 仓库内容

- **模板文件**（位于 `templates/`，带占位符供下游项目填写）：
  - [templates/AGENTS.md.example](../../templates/AGENTS.md.example)：智能体行为规范模板（工作流、文档同步、提交规范、编码规则、禁止事项与 `CCC` / `3C` 命令），初始化后生成 `AGENTS.md`
  - [templates/CODEBASE_STATE.md.example](../../templates/CODEBASE_STATE.md.example)：项目状态模板，用于记录目录结构、技术栈、架构说明、路由/组件/服务/状态/权限/类型注册表与环境变量约定，初始化后生成 `CODEBASE_STATE.md`
  - [templates/CHANGELOG.example](../../templates/CHANGELOG.example)：遵循 Keep a Changelog 1.1.0 的变更日志模板，初始化后生成 `CHANGELOG`
- **配套参考文档**（初始化脚本自动同步到目标项目，可保留作参考，也可按需修改或清空内容）：
  - [docs/DECISION_LOG.md](../DECISION_LOG.md)：记录架构选型、依赖变更等权衡与决策
  - [docs/TROUBLESHOOTING.md](../TROUBLESHOOTING.md)：记录已知问题及其修复方案
  - [docs/extras/SKILLS_RECOMMENDED.md](../extras/SKILLS_RECOMMENDED.md)：配套文档处理与提交校验的可选 Agent Skills 清单
  - [PERSONA.md](../../PERSONA.md)：可选的智能体对话风格配置，默认不复制，可按需启用、修改或删除
- **其他目录与按需文件**：
  - `docs/WIP.md`：按需创建，记录进行中任务与跨会话迭代需求
  - [code-standards/](../../code-standards/)：按语言或框架拆分的技术栈代码规范文件
  - [script/](../../script/)：零外部依赖的初始化脚本、Git Hooks 与 Agent 工具调用 Hooks

### 1.2 核心特性

- **技术栈无关**：通用规则（`§0`、`§1`、`§3`）不绑定特定语言或框架，项目与语言细节通过 `§2` 和 `code-standards/` 按需引入。
- **明确的确认与工作流边界**：采用 RFC 2119 规则等级，约定修改现有文件前的声明与用户确认、开发期间延迟修改文档，以及通过 `CCC` / `3C` 流程统一同步文档与提交。
- **零外部依赖的自动化校验**：Git Hooks 与 Agent 工具调用 Hooks 均不依赖第三方 npm 或 Python 包，可直接启用提交校验、敏感文件读取拦截与编辑后单文件 lint。
- **低耦合、按需取用**：各文档与脚本之间没有互相依赖关系，支持通过初始化脚本整套接入，也支持单独取用部分文件。

---

## 2. 快速开始

仓库内各文档与脚本之间没有互相依赖的关系，可通过初始化脚本整套接入，也可随意单独取用所需文件。

### 2.1 初始化脚本

克隆本仓库后，运行 `script/setup.sh` 或 `script/setup.ps1`，将 [setup-files](../../setup-files) 中列出的模板与参考文件复制到目标项目目录（适用于新项目和已有项目）：

- 自动在目标项目生成 `AGENTS.md`、`CODEBASE_STATE.md`、`CHANGELOG` 等文件；
- 目标项目中已存在的文件默认跳过，传入强制参数才会覆盖；
- `PERSONA.md` 默认不复制，需通过参数或在交互提示中确认启用。

交互式运行（询问目标目录以及是否复制 `PERSONA.md`）：

```bash
sh script/setup.sh        # macOS / Linux / Git Bash
./script/setup.ps1        # Windows PowerShell
```

单行命令运行：

```bash
sh script/setup.sh --target ../your-project --persona --force
./script/setup.ps1 -Target ..\your-project -Persona -Force
```

| 参数（sh / PowerShell） | 作用 |
| ------------------------ | ---------------------------------- |
| `--target` / `-Target` | 要复制到的项目目录，省略时会交互询问。 |
| `--persona` / `-Persona` | 同时复制 `PERSONA.md`。 |
| `--force` / `-Force` | 覆盖目标目录中已存在的文件。 |

[setup-files](../../setup-files) 每行写一个路径或通配符，`#` 开头为注释，当前包含 `/templates/*.example`、`/docs/*.md`、`/docs/extras` 和 `PERSONA.md`。

### 2.2 启用 Git Hooks 与 Agent 工具调用 Hooks

> 注意：`setup-files` 默认仅复制模板与文档文件，不包含 `script/` 目录。如需在目标项目启用钩子检查，请先将本仓库的 `script/` 目录复制到目标项目根目录，并在目标项目（需已执行 `git init`）中运行以下脚本。

macOS / Linux / Git Bash：

```bash
# 仅启用 Git Hooks
sh script/install-hooks.sh

# 启用 Git Hooks 并为指定客户端配置 Agent 工具调用 Hooks
# 可选值：antigravity | claude | cursor | all（支持逗号分隔多个客户端）
sh script/install-hooks.sh --agent all
```

Windows PowerShell：

```powershell
# 仅启用 Git Hooks
./script/install-hooks.ps1

# 启用 Git Hooks 并配置 Agent 工具调用 Hooks
./script/install-hooks.ps1 -Agent all
```

#### Git Hooks（零外部依赖）

安装脚本会将仓库的 `core.hooksPath` 指向 `script/git`，启用以下两个钩子：

- **`script/git/pre-commit`**：
  - 禁止将文档同步文件（`AGENTS.md`、`CODEBASE_STATE.md`、`CHANGELOG`、`PERSONA.md`、`docs/*`）与代码或脚本改动混入同一次提交；
  - 拦截意外暂存的 `.env` / `.env.*` 文件（放行 `*.example`、`*.sample`、`*.template`）；
  - 校验新增的 `CHANGELOG` 条目是否包含 `YYYY-MM-DD HH:MM` 时间戳，并拦截直接使用 `feat:`、`fix:` 等提交信息前缀的写法；
  - 若项目已安装 `./node_modules/.bin/lint-staged`，自动执行它。
- **`script/git/commit-msg`**：
  - 要求提交信息使用英文（拦截中日韩字符）；
  - 禁止 `Co-authored-by:` trailer；
  - 校验 Conventional Commits 主题格式 `<type>(<scope>): <lowercase description>`（支持 `feat`、`fix`、`refactor`、`style`、`docs`、`chore`、`perf`、`test`、`build`，放行 Git 自动生成的 `Merge`、`Revert`、`fixup!`、`squash!` 主题）；
  - 禁止主题行以句点 `.` 结尾；主题超过 72 字符时输出警告。

#### Agent 工具调用 Hooks（PreToolUse / PostToolUse）

仅使用 Node.js >= 18 内置模块，无需安装额外依赖。传入 `--agent` / `-Agent` 时，安装脚本会调用 `script/agent/install.mjs` 为目标客户端写入或合并钩子配置：

| 客户端 | 目标配置文件 |
| -------- | ------ |
| `antigravity` | `.agents/hooks.json` |
| `claude` | `.claude/settings.json` |
| `cursor` | `.cursor/hooks.json` |

包含两个工具调用钩子脚本与配套单元测试：

- **`script/agent/guard.mjs`**（PreToolUse 检查）：
  - 拦截通过读文件工具或 Shell 命令读取真实配置文件（`.env*`、`.yml`、`.yaml`、`.toml`、`.ini`、`.properties`、`.conf`、`.json` 及非源码 `*config*` 文件），放行 `*.example*`、`*.sample*`、`*.template*` 与 `package.json`；
  - 拦截未经确认的包安装命令（`npm`、`pnpm`、`yarn`、`bun`、`pip`、`uv`、`poetry`、`cargo`、`go get` 等；需明确放行时可设置环境变量 `CCC_ALLOW_INSTALL=1`）；
  - 拦截 `git add .`、`git add -A`、`git add --all`、`git add *` 等全量暂存命令，以及 `rm -rf /`、`git push --force` / `-f` 等破坏性命令。
- **`script/agent/post-edit.mjs`**（PostToolUse 检查）：
  - 编辑或写入 `.ts`、`.tsx`、`.js`、`.jsx`、`.mjs`、`.cjs`、`.vue`、`.svelte` 文件后，若存在 `./node_modules/.bin/eslint`，自动对修改文件执行 `eslint --quiet` 并返回诊断信息。
- **`script/agent/guard.test.mjs`**（单元测试）：
  - 可运行 `node --test script/agent/guard.test.mjs` 验证 `guard.mjs` 与 `install.mjs` 的行为。

### 2.3 初始化后的配置步骤

1. 按[§3 自定义配置](#3-自定义配置)填写 `AGENTS.md` 中 `§2` 的 `TODO` 占位项，并根据项目语言引入[§5 技术栈代码规范](#5-技术栈代码规范)中的对应规则。
2. 在 `CODEBASE_STATE.md` 中填写目录结构、技术栈表格、架构说明及相关约定。
3. 如有已知问题或既有技术选型，补充到 `docs/TROUBLESHOOTING.md` 与 `docs/DECISION_LOG.md`。
4. 按需参考 [docs/extras/SKILLS_RECOMMENDED.md](../extras/SKILLS_RECOMMENDED.md) 安装配套技能（例如 `ccc` 套件、`changelog-principle`、`humanizer-zh`）。

---

## 3. 自定义配置

### 3.1 配置 AGENTS.md

`AGENTS.md` 分为 `§0`–`§6` 七个部分：

| 章节 | 内容 | 是否需要按项目修改 |
| ------ | ------ | ------ |
| `§0 General Rules` | 工作循环、文档延迟修改与同步触发词、提交规范、图表格式、技能加载规则 | 通常直接保留 |
| `§1 Language-Agnostic, General Coding Rules` | 通用编码范围、不可变绑定、单一职责、循环约定、模块入口（Barrel API） | 可按语言补充或替换 |
| `§2 Project and Stack-Specific Rules` | 项目定位与技术栈（`2.1`）、框架集成规则（`2.2`）、命名规范（`2.3`） | **必须填写**（模板内含 `TODO` 占位） |
| `§3 Forbidden` | 编辑安全、文档与 Git 约束、代码架构与命令执行禁止事项 | 按需增补 |
| `§4 Quick Commands` | `CCC` / `3C` 文档同步与提交快捷命令 | 通常直接保留 |
| `§5 Documentation Map` | `CODEBASE_STATE.md`、`docs/*`、`CHANGELOG` 文档路径索引 | 按实际路径调整 |
| `§6 Agent Persona` | 可选的 `@PERSONA.md` 引用 | 不使用时直接删除 |

接入后优先替换 `§2` 中的三处 `TODO`：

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

语言特定的编码规则无需从零编写，请直接参考[§5 技术栈代码规范](#5-技术栈代码规范)中 `code-standards/` 下的规则文件，按项目所用语言合并或替换到 `AGENTS.md` 的 `§1` / `§2` 中。

> 默认约定 `AGENTS.md` 正文使用英文编写，以减少多模型解析差异并节省上下文 Token；如团队希望使用中文编写，可自行调整文件首行说明。

### 3.2 配置 CODEBASE_STATE.md

`CODEBASE_STATE.md` 包含 `§1`–`§13`，按项目实际情况填写并删除不需要的章节与模板示例（`Eg.` 块）：

- **`§1 Directory Map`**：顶层目录结构说明（仅保留目录层级，不逐个列举文件）。
- **`§2 Tech Stack`**：技术栈表格，例如：

```markdown
## 2. Tech Stack

| Layer        | Choice | Notes |
| ------------ | ------ | ----- |
| UI framework | Vue 3  | SFC + `<script setup lang="ts">` |
| Language     | TypeScript | 严格模式，禁止 `any` |
| Bundler      | Vite 5 | `@` → `./src` |
| Styling      | Tailwind CSS | 原子类优先 |
| State        | Pinia  | `src/store/` |
| HTTP Client  | Axios  | `src/services/` |
```

- **`§3 Architecture Overview`**：系统架构说明，如需图示使用 Mermaid 代码块。
- **`§4`–`§9` 注册表**：依次记录 `Routes`、`Components`、`Services`、`Stores`、`Permissions`、`Types`，供智能体编码前核对现有命名、避免冲突；不涉及的注册表可直接删去。
- **`§10`–`§13` 工程约定**：CSS 规范、API 路径与调用约定、状态管理边界（全局状态与组件局部状态划分）、环境变量文件与加载方式。

### 3.3 对话风格模板

[PERSONA.md](../../PERSONA.md) 是可选的智能体对话风格配置模板，仅在初始化脚本传入 `--persona` / `-Persona` 时复制到目标项目，并通过 `AGENTS.md` 的 `§6`（`@PERSONA.md`）引入。

可按团队习惯直接修改其中的语气与边界规则；不需要对话风格配置时，删除 `AGENTS.md` 的 `§6`（以及目标项目中的 `PERSONA.md`）即可。

---

## 4. 日常工作流

以下流程对应 `AGENTS.md` 中的 `§0`、`§1`、`§3` 与 `§4`。规则遵循 RFC 2119 等级：**MUST** / **MUST NOT** 为强制要求；**SHOULD** / **SHOULD NOT** 为强默认（偏离时需说明理由）；普通陈述 / **MAY** 为可选建议。

### 4.1 编码前检查、声明与确认

- **ReAct 循环与受阻停止（`§0.1.7`）**：智能体以 ReAct 循环（推理 → 执行 → 观察）执行任务，依据实际源码、工具输出和用户反馈调整方案；同一方向尝试 2 次仍受阻时必须停止并说明情况。
- **修改前声明与用户确认（`§1.1.1`、`§1.1.2`）**：
  - 允许的工作模式仅限 `confirming`（澄清需求）、`coding`（功能实现与修复）、`boilerplating`（脚手架与模板代码）与 `first-glimpse review`（只读初审）；
  - 修改已有文件或新建文件前，必须先读取相关文件，输出 `MODE` 与 `FILES` 声明块并附带具体改动方案，默认停下来等待用户明确批准；
  - 仅当用户已同时给出精确目标文件与无需设计选择的精确改动，或明确要求不等待直接修改时，才可跳过等待；执行阶段不得改动清单以外的文件。
- **写前检查清单（`§0.1.6`）**：编写代码前必须将检查清单复制到计划中，依次核对：
  - 已提交具体改动方案并获用户明确批准（或客观满足 `§1.1.2` 的窄例外），并声明工作模式与目标文件（`§1.1.1`、`§1.1.2`）；
  - 查看 `docs/WIP.md` 与 `CODEBASE_STATE.md`，确认进行中的功能区域与目录结构；
  - 在源码中核对现有键名、路由、状态库与服务名，避免命名冲突（代码优先于文档）；
  - 查看 `docs/DECISION_LOG.md`，确认既有架构或依赖决策，存在冲突时先沟通再调整；
  - 修改已有文件前已读取文件内容（`§3.1.3`）；
  - 改动严格限定在已批准的文件与范围内（`§3.1.1`），功能开发期间不改动 `CODEBASE_STATE.md`、`CHANGELOG`、`docs/*` 与 `AGENTS.md`（`§3.2.1`）。
- **子智能体规则（`§0.1.8`）**：允许使用子智能体，但应尽量避免 fork 型子智能体；用户未要求使用而工作量需要时，必须先询问用户再启动。

### 4.2 开发与变更约束

- **工作范围（`§1.1.1`、`§3.1`）**：不主动重构或修改无关代码；纯调研或解释型对话不修改任何文件。
- **依赖与配置安全（`§1.1.4`、`§3.1.4`、`§3.4.2`）**：新增依赖前必须列出包名等待确认，并在 `docs/DECISION_LOG.md` 记录决策原因；禁止读取真实配置文件（`.env`、`.yaml`、`.yml` 等，仅允许 `*.example`、`package.json` 及框架配置文件）。
- **注册项变更（`§1.1.3`、`§3.3.5`）**：移除路由、状态库或服务等注册项时，在文档同步阶段将其移至对应表格末尾并加删除线，不直接静默删除；禁止静默重命名导出符号或接口路径。

### 4.3 文档同步与提交：CCC / 3C

开发过程中延迟修改项目文档。任务完成后，智能体主动提示是否执行 `CCC` / `3C`（也可由用户通过 `"sync the docs"`、`"prep for commit"`、`"fill in the changelog"` 等指令触发），按固定顺序完成三步：

1. **Changelog**：按 Keep a Changelog 1.1.0 更新 `CHANGELOG`（优先加载 `ccc-changelog` / `changelog-principle` 技能并执行检查清单；纯文档修改或对用户不可见的重构可跳过）。
2. **Codebase**：仅在目录结构、模块布局、公共接口或架构决策发生变化时同步更新 `CODEBASE_STATE.md`、`docs/DECISION_LOG.md`、`docs/WIP.md`（未涉及结构变更时跳过）。
3. **Commit**：遵循 Conventional Commits 1.0.0（英文，祈使语气、小写、无句末句点）；按独立意图拆分原子提交，**代码改动与文档同步必须分开提交**（先提交代码，再提交 `docs:`）；按显式路径执行 `git add`，禁止 `git add .` / `git add -A` 与 `Co-authored-by:` trailer；提交前通过提问工具批量确认提交信息。

### 4.4 技能与图表规范

- **技能管理（`§0.5`）**：以 `.agents/skills/<name>/SKILL.md` 作为唯一编辑源，通过智能体原生技能机制加载，禁止直接用读文件工具读取 `SKILL.md` 或修改部署后的副本。推荐技能见 [docs/extras/SKILLS_RECOMMENDED.md](../extras/SKILLS_RECOMMENDED.md)（包含 `ccc`、`ccc-commit`、`ccc-changelog`、`ccc-codebase`、`changelog-principle`、`humanizer`、`humanizer-zh`、`qu-ai-wei`）。
- **图表格式（`§0.4`）**：流程图、架构图、时序图等框线图使用 Mermaid；ASCII 图仅用于目录树；其余图形输出独立 SVG 文件并从文档引用。

---

## 5. 技术栈代码规范

### 5.1 语言代码规范

`code-standards/` 目录存放按语言或框架拆分的独立代码规范片段，供[§3.1 配置 AGENTS.md](#31-配置-agentsmd)按需引入。

| 语言 / 框架 | 文件路径 | 状态 | 覆盖内容 |
| ------ | ------ | ------ | ------ |
| TypeScript | [code-standards/typescript.md](../../code-standards/typescript.md) | 可用 | 禁止 `var` 与 `any`、Props/Emits 类型化、函数单一职责与逻辑分段空行、文档注释与行内规范引用格式、`LiteralUnion<T>`、数组/对象/普通 `for` 循环约定 |
| Vue 3 | [code-standards/vue3.md](../../code-standards/vue3.md) | 占位（待补充） | 已创建文件，规则内容待补充 |

使用方式：

1. 从 `code-standards/` 选取匹配项目语言的文件，将其中条款合并或替换到项目 `AGENTS.md` 的 `§1`（通用编码规则）或 `§2`（项目与技术栈规则）。
2. 如项目使用其他语言，可按 `kebab-case` 命名（如 `python.md`、`go.md`）在 `code-standards/` 下新增对应规范文件。

### 5.2 技术栈模板

本仓库当前提供位于 [templates/](../../templates/) 下的通用基础模板，不绑定特定技术栈；面向具体技术栈的预置模板规划如下：

| 技术栈 | 位置 | 状态 | 说明 |
| -------- | ------ | ------ | ------ |
| 通用模板 | [templates/](../../templates/) | 可用 | 技术栈无关基础模板（`AGENTS.md.example`、`CODEBASE_STATE.md.example`、`CHANGELOG.example`） |
| Vue 3 | `templates/vue3/` | 计划中 | 预置 Vue 3 + TypeScript + Vite + Pinia 相关规范 |
| React | `templates/react/` | 计划中 | 待补充 |
| Svelte | `templates/svelte/` | 计划中 | 待补充 |
| Node.js | `templates/nodejs/` | 计划中 | 待补充 |

在具体技术栈模板补充完成前，建议先通过[§2.1 初始化脚本](#21-初始化脚本)复制通用模板，再结合 `code-standards/` 中的语言规范组合使用。

---

## 6. 工具集成

`AGENTS.md` 遵循 [AGENTS.md](https://agents.md/) 开放格式。大部分 Agent 客户端可直接读取，按通用方案放置即可；需要额外配置的客户端见下文。

### 6.1 通用方案

将 `AGENTS.md` 放在仓库根目录。monorepo 中可在各个子包目录再放置一份 `AGENTS.md`，距当前编辑文件最近的那份优先生效。

### 6.2 Claude Code

Claude Code 新版本在项目没有 `CLAUDE.md` 时会直接读取 `AGENTS.md`，旧版只会读取 `CLAUDE.md`。你需要创建 `.claude/CLAUDE.md`，写一行：

```markdown
@AGENTS.md
```

### 6.3 Gemini CLI

`.gemini/settings.json`：

```json
{ "context": { "fileName": "AGENTS.md" } }
```

### 6.4 Aider

`.aider.conf.yml`：

```yaml
read: AGENTS.md
```

### 6.5 工具调用 Hooks 客户端支持

Antigravity、Claude Code、Cursor 可通过[§2.2 启用 Git Hooks 与 Agent 工具调用 Hooks](#22-启用-git-hooks-与-agent-工具调用-hooks)中的安装脚本自动生成或合并工具调用钩子配置。

---

## 7. 参与贡献

欢迎通过 Issue 或 Pull Request 完善本仓库。

### 7.1 贡献方向

- **语言规范文件**：完善现有语言规范文件或新增其他语言的规范文件。
- **技术栈模板**：补充针对特定技术栈的预置模板。
- **通用模板与文档**：改进通用模板、推荐技能清单及多语言说明文档。
- **脚本与钩子**：完善初始化脚本、Git Hooks 与 Agent 工具调用 Hooks 的跨平台兼容性、检查规则与测试覆盖。

### 7.2 仓库约束与提交要求

- **脚本零外部依赖**：`script/git/` 与 `script/agent/`（仅使用 Node.js >= 18 内置 ESM 模块）均不引入第三方 npm 或 Python 依赖；Shell 脚本保持 LF 行尾并做 `\r` 防御处理，新增初始化或安装脚本时同时提供 `sh` 与 PowerShell 入口。
- **模板一致性**：涉及公共工作流规则的改动需保持项目规范与通用模板对齐，模板保持技术栈无关。
- **语言与命名规范**：`AGENTS.md` 与对应模板正文使用英文；根目录协议文件采用 `UPPER_SNAKE_CASE`，规范与脚本文件采用 `kebab-case`。
- **提交规范**：提交信息使用英文并遵循 Conventional Commits 1.0.0（无句末句点、禁止 `Co-authored-by:`）；代码/脚本改动与文档同步（`AGENTS.md`、`CHANGELOG`、`docs/*` 等）必须拆分为独立提交。
- **本地验证**：提交前建议先执行 `sh script/install-hooks.sh`（或 `./script/install-hooks.ps1`）启用本地 Git Hooks；如修改了 `script/agent/`，运行 `node --test script/agent/guard.test.mjs` 确认测试通过。

---

## 8. 常见问题

### 8.1 AGENTS.md 中的所有章节都需要填写吗？

不需要。保留通用规则，按项目实际情况填写 `§2` 中的 `TODO` 占位项即可；不需要的可选模块可直接删除。

### 8.2 仅靠 AGENTS.md 能保证智能体不读取 .env 或不误提交敏感文件吗？

不能完全保证。`AGENTS.md` 属于提示词层面的约束，无法替代确定性拦截。对于敏感配置文件读取、自动安装依赖、全量 `git add` 与 `.env` 误提交等边界，建议同时启用[§2.2](#22-启用-git-hooks-与-agent-工具调用-hooks)中的 Git Hooks 与 Agent 工具调用 Hooks。

### 8.3 为什么模板要求 AGENTS.md 与提交信息使用英文？

`AGENTS.md` 使用英文可节省 Token，因为同等语义下英文比中文消耗更少上下文 Token，同时能减少不同模型与工具链的指令解析差异；

提交信息使用英文则是为了与 `script/git/commit-msg` 的校验规则对齐。

如果项目需要中文规范或中文提交，可按需修改 `AGENTS.md` 与对应钩子脚本。

### 8.4 是否必须安装 docs/extras/SKILLS_RECOMMENDED.md 中的技能？

不强制。推荐技能均为可选增强，未安装时智能体仍会按 `AGENTS.md` 的规则执行；需要完整的 `CCC` / `3C` 提交与变更日志格式检查时，建议安装对应的 `ccc` 套件与 `changelog-principle`。

---

## 9. 致谢

本模板基于 [AGENTS.md](https://agents.md/) 开放格式构建。提交信息与变更日志格式分别遵循 [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/) 与 [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/)。

---

## 10. 许可证

[MIT + NO CLAUDE License (MITNC-1.0)](../../LICENSE)
