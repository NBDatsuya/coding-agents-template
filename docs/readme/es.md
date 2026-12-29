# Coding Agents Template

<p align="center"><a href="../../README.md">English</a> | <a href="./zh.md">简体中文</a> | <a href="./ru.md">Русский</a> | <b>Español</b> | <a href="./sh.md">Srpskohrvatski</a></p>

> Conjunto de normas para agentes de programación con IA. Combina las reglas de `AGENTS.md` con la documentación del estado del proyecto, convenciones de código y comprobaciones automáticas para coordinar el desarrollo, la actualización de documentos y los commits.

## Índice

1. [Descripción del proyecto](#1-descripción-del-proyecto)
2. [Inicio rápido](#2-inicio-rápido)
3. [Personalización](#3-personalización)
4. [Flujo de trabajo diario](#4-flujo-de-trabajo-diario)
5. [Normas de código por tecnología](#5-normas-de-código-por-tecnología)
6. [Integración con herramientas](#6-integración-con-herramientas)
7. [Cómo contribuir](#7-cómo-contribuir)
8. [Preguntas frecuentes](#8-preguntas-frecuentes)
9. [Agradecimientos](#9-agradecimientos)
10. [Licencia](#10-licencia)

---

## 1. Descripción del proyecto

El repositorio incluye plantillas de comportamiento para agentes de programación, documentos sobre el estado del proyecto, normas por tecnología y scripts de instalación y validación sin dependencias externas. Los documentos y los scripts se pueden usar por separado. Puedes instalar todo el conjunto o copiar solo los archivos que necesites.

Salvo indicación contraria, `AGENTS.md` se refiere al archivo generado a partir de la plantilla en el proyecto de destino.

### 1.1 Contenido del repositorio

- **Plantillas** en `templates/`, con campos que debes completar para tu proyecto:
  - [templates/AGENTS.md.example](../../templates/AGENTS.md.example) genera `AGENTS.md`. Define el flujo de trabajo, la actualización de documentos, los commits, las normas de código, las prohibiciones y el comando `CCC` / `3C`.
  - [templates/CODEBASE_STATE.md.example](../../templates/CODEBASE_STATE.md.example) genera `CODEBASE_STATE.md`. Describe directorios, tecnologías, arquitectura, registros de rutas, componentes, servicios, almacenes de estado, permisos y tipos, y el uso de variables de entorno.
  - [templates/CHANGELOG.example](../../templates/CHANGELOG.example) genera `CHANGELOG` según Keep a Changelog 1.1.0.
- **Documentos de referencia** que copia el instalador. Puedes conservar los ejemplos, modificarlos o vaciar los archivos:
  - [docs/DECISION_LOG.md](../DECISION_LOG.md) recoge decisiones de arquitectura, cambios de dependencias y alternativas consideradas.
  - [docs/TROUBLESHOOTING.md](../TROUBLESHOOTING.md) recoge problemas conocidos y soluciones.
  - [docs/extras/SKILLS_RECOMMENDED.md](../extras/SKILLS_RECOMMENDED.md) recomienda habilidades opcionales para gestionar documentos y comprobar commits.
  - [PERSONA.md](../../PERSONA.md) define el estilo de conversación. Por defecto no se copia. Puedes activarlo, editarlo o eliminarlo.
- **Otros directorios y archivos**:
  - `docs/WIP.md` se crea cuando hace falta registrar tareas en curso o trabajo que continúa en otras sesiones.
  - [code-standards/](../../code-standards/) contiene normas por lenguaje o framework.
  - [script/](../../script/) contiene scripts de instalación, hooks de Git y hooks para las herramientas del agente, sin dependencias externas.

### 1.2 Características principales

- **Independencia tecnológica.** Las reglas generales (`§0`, `§1`, `§3`) sirven para cualquier lenguaje o framework. Los detalles del proyecto se añaden en `§2` y `code-standards/`.
- **Aprobación y alcance.** Los niveles de RFC 2119 indican cuándo declarar los cambios y pedir aprobación antes de editar. Durante el desarrollo se aplazan los cambios de documentación hasta ejecutar `CCC` / `3C` para actualizar los documentos y preparar los commits.
- **Comprobaciones automáticas.** Sin paquetes externos de npm ni Python, los hooks validan commits, bloquean la lectura de archivos sensibles y revisan cada archivo tras la edición.
- **Adopción gradual.** Puedes instalar el conjunto completo o usar documentos y scripts individuales.

---

## 2. Inicio rápido

Elige los archivos que necesites o usa el instalador para copiar todas las plantillas y referencias.

### 2.1 Script de instalación

Después de clonar el repositorio, ejecuta `script/setup.sh` o `script/setup.ps1`. El script copia los archivos de [setup-files](../../setup-files) a un proyecto nuevo o existente.

- Crea `AGENTS.md`, `CODEBASE_STATE.md`, `CHANGELOG` y los documentos relacionados.
- Omite los archivos existentes salvo que indiques que quieres sobrescribirlos.
- Solo copia `PERSONA.md` si lo solicitas con una opción o en el modo interactivo.

En modo interactivo se pregunta por el directorio de destino y si quieres copiar `PERSONA.md`:

```bash
sh script/setup.sh        # macOS / Linux / Git Bash
./script/setup.ps1        # Windows PowerShell
```

Con un solo comando:

```bash
sh script/setup.sh --target ../your-project --persona --force
./script/setup.ps1 -Target ..\your-project -Persona -Force
```

| Opción (sh / PowerShell) | Función |
| --- | --- |
| `--target` / `-Target` | Directorio de destino. Si lo omites, el script te lo pregunta. |
| `--persona` / `-Persona` | Copia también `PERSONA.md`. |
| `--force` / `-Force` | Sobrescribe los archivos existentes en el destino. |

[setup-files](../../setup-files) admite una ruta o patrón glob por línea y comentarios con `#`. Incluye `/templates/*.example`, `/docs/*.md`, `/docs/extras` y `PERSONA.md`.

### 2.2 Activar los hooks de Git y del agente

> Por defecto, `setup-files` solo incluye plantillas y documentos. Copia el directorio `script/` de este repositorio a la raíz del proyecto de destino. Allí, después de ejecutar `git init`, usa los comandos siguientes.

macOS / Linux / Git Bash:

```bash
# Activar solo los hooks de Git
sh script/install-hooks.sh

# Activar también los hooks de herramientas de los clientes elegidos
# Opciones: antigravity | claude | cursor | all (separa varios con comas)
sh script/install-hooks.sh --agent all
```

Windows PowerShell:

```powershell
# Activar solo los hooks de Git
./script/install-hooks.ps1

# Activar también los hooks de herramientas del agente
./script/install-hooks.ps1 -Agent all
```

#### Hooks de Git sin dependencias externas

El instalador asigna `script/git` a `core.hooksPath` y activa dos hooks.

- **`script/git/pre-commit`**
  - Impide incluir en un mismo commit cambios de código o scripts y actualizaciones de `AGENTS.md`, `CODEBASE_STATE.md`, `CHANGELOG`, `PERSONA.md` o `docs/*`.
  - Bloquea archivos `.env` y `.env.*` añadidos al índice por error. Permite `*.example`, `*.sample` y `*.template`.
  - Exige la fecha y hora `YYYY-MM-DD HH:MM` en las entradas nuevas de `CHANGELOG` y rechaza las que empiezan directamente por tipos como `feat:` o `fix:`.
  - Ejecuta `./node_modules/.bin/lint-staged` si está instalado.
- **`script/git/commit-msg`**
  - Exige mensajes en inglés y rechaza caracteres chinos, japoneses y coreanos (CJK).
  - Prohíbe la línea final `Co-authored-by:`.
  - Verifica el formato `<type>(<scope>): <lowercase description>` de Conventional Commits. Admite `feat`, `fix`, `refactor`, `style`, `docs`, `chore`, `perf`, `test` y `build`, además de los asuntos que genera Git con `Merge`, `Revert`, `fixup!` o `squash!`.
  - Rechaza el punto final `.` en el asunto y avisa si supera los 72 caracteres.

#### Hooks de herramientas del agente (PreToolUse / PostToolUse)

Solo requieren los módulos integrados de Node.js >= 18. Con `--agent` / `-Agent`, el instalador llama a `script/agent/install.mjs` para crear la configuración de cada cliente o combinarla con la existente.

| Cliente | Archivo de configuración |
| --- | --- |
| `antigravity` | `.agents/hooks.json` |
| `claude` | `.claude/settings.json` |
| `cursor` | `.cursor/hooks.json` |

- **`script/agent/guard.mjs` (PreToolUse)**
  - Impide leer mediante herramientas o comandos de shell los archivos de configuración reales (`.env*`, `.yml`, `.yaml`, `.toml`, `.ini`, `.properties`, `.conf`, `.json` y archivos `*config*` que no sean código fuente). Permite `*.example*`, `*.sample*`, `*.template*` y `package.json`.
  - Bloquea instalaciones de paquetes sin confirmar mediante `npm`, `pnpm`, `yarn`, `bun`, `pip`, `uv`, `poetry`, `cargo`, `go get`, etc. Para permitirlas expresamente, usa `CCC_ALLOW_INSTALL=1`.
  - Bloquea la preparación indiscriminada de archivos (`git add .`, `git add -A`, `git add --all`, `git add *`) y comandos destructivos (`rm -rf /`, `git push --force` / `-f`).
- **`script/agent/post-edit.mjs` (PostToolUse)** ejecuta `eslint --quiet` sobre el archivo modificado y devuelve los diagnósticos si existe `./node_modules/.bin/eslint`. Se aplica al editar o escribir archivos `.ts`, `.tsx`, `.js`, `.jsx`, `.mjs`, `.cjs`, `.vue` o `.svelte`.
- **`script/agent/guard.test.mjs` (pruebas unitarias)** permite comprobar `guard.mjs` e `install.mjs` con `node --test script/agent/guard.test.mjs`.

### 2.3 Después de la instalación

1. Completa los campos `TODO` de `§2` de `AGENTS.md` según el [apartado 3](#3-personalización) e incorpora las normas del [apartado 5](#5-normas-de-código-por-tecnología).
2. En `CODEBASE_STATE.md`, completa el mapa de directorios, la tabla de tecnologías, la arquitectura y las convenciones.
3. Registra los problemas conocidos en `docs/TROUBLESHOOTING.md` y las decisiones técnicas en `docs/DECISION_LOG.md`.
4. Si lo deseas, instala habilidades de [docs/extras/SKILLS_RECOMMENDED.md](../extras/SKILLS_RECOMMENDED.md), como el conjunto `ccc`, `changelog-principle` y `humanizer-zh`.

---

## 3. Personalización

### 3.1 Configurar AGENTS.md

`AGENTS.md` consta de siete secciones (`§0`–`§6`).

| Sección | Contenido | Qué adaptar |
| --- | --- | --- |
| `§0 General Rules` | Ciclo de trabajo, cuándo aplazar o actualizar documentos, commits, diagramas y carga de habilidades | Suele conservarse |
| `§1 Language-Agnostic, General Coding Rules` | Alcance, enlaces inmutables, responsabilidad única, bucles y API de módulos con archivos de reexportación | Ampliar o sustituir según el lenguaje |
| `§2 Project and Stack-Specific Rules` | Función y tecnologías del proyecto (2.1), integración del framework (2.2) y nombres (2.3) | **Obligatorio** completar los campos `TODO` |
| `§3 Forbidden` | Seguridad de edición, documentación, Git y restricciones de código, arquitectura y comandos | Ampliar si hace falta |
| `§4 Quick Commands` | `CCC` / `3C` para sincronizar documentos y hacer commits | Suele conservarse |
| `§5 Documentation Map` | Índice de `CODEBASE_STATE.md`, `docs/*` y `CHANGELOG` | Ajustar rutas |
| `§6 Agent Persona` | Importación opcional de `@PERSONA.md` | Eliminar si no se usa |

Empieza sustituyendo los tres campos `TODO` de `§2`:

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

Puedes integrar las reglas del [apartado 5](#5-normas-de-código-por-tecnología) de `code-standards/` en `§1` o `§2` de `AGENTS.md`, o sustituir las actuales por las que correspondan a tus lenguajes.

> Por defecto, `AGENTS.md` se redacta en inglés para ahorrar tokens y reducir diferencias de interpretación entre modelos. Si el equipo prefiere el chino, ajusta la instrucción inicial.

### 3.2 Configurar CODEBASE_STATE.md

Completa las secciones `§1`–`§13` según tu proyecto. Elimina las que no uses y los bloques de ejemplo (`Eg.`).

- **`§1 Directory Map`** recoge la jerarquía de directorios principales sin enumerar cada archivo.
- **`§2 Tech Stack`** describe las tecnologías en una tabla como esta:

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

- **`§3 Architecture Overview`** describe la arquitectura. Puedes incluir diagramas en bloques Mermaid.
- **Registros de `§4` a `§9`**. Anota, en este orden, rutas, componentes, servicios, almacenes de estado, permisos y tipos. Así el agente puede comprobar los nombres antes de programar y evitar conflictos. Elimina los registros que no uses.
- **Convenciones de `§10` a `§13`**. Describe CSS, rutas y solicitudes de API, qué estado es global y cuál pertenece al componente, y cómo se cargan los archivos de variables de entorno.

### 3.3 Estilo de conversación

[PERSONA.md](../../PERSONA.md) es opcional. Para copiarlo con el instalador, usa `--persona` / `-Persona`. La sección `§6` de `AGENTS.md` lo incluye mediante `@PERSONA.md`.

Adapta el tono y los límites del agente a tu equipo. Si no necesitas esta configuración, elimina `§6` de `AGENTS.md` y el archivo `PERSONA.md` del proyecto de destino.

---

## 4. Flujo de trabajo diario

Este flujo corresponde a `§0`, `§1`, `§3` y `§4` de `AGENTS.md`. Según RFC 2119, **MUST** y **MUST NOT** expresan obligaciones y prohibiciones. **SHOULD** y **SHOULD NOT** indican recomendaciones firmes y exigen justificar las excepciones. El texto ordinario y **MAY** dan indicaciones opcionales.

### 4.1 Comprobaciones y aprobación antes de editar

- **Ciclo ReAct (`§0.1.7`).** El agente razona, actúa y observa. Ajusta sus acciones al código, los resultados de las herramientas y los comentarios del usuario. Si dos intentos por la misma vía fallan, debe detenerse y explicar el problema.
- **Declaración y confirmación (`§1.1.1`, `§1.1.2`).** Los modos permitidos son `confirming` (aclarar requisitos), `coding` (implementar o corregir), `boilerplating` (crear estructuras y plantillas) y `first-glimpse review` (revisión inicial de solo lectura).
  - Antes de crear o modificar archivos, debe leer los existentes que correspondan, presentar `MODE`, `FILES` y el plan concreto, y esperar por defecto la aprobación expresa.
  - Puede omitir la espera si el usuario indica los archivos y cambios exactos sin dejar decisiones pendientes, o pide expresamente proceder de inmediato. Debe respetar el alcance autorizado.
- **Lista previa a la escritura (`§0.1.6`).** Antes de programar, el agente copia la lista en el plan y comprueba cada punto:
  - Ha declarado el modo y los archivos (`§1.1.1`, `§1.1.2`), y el usuario ha aprobado el plan o se cumple una excepción de `§1.1.2`.
  - Ha consultado `docs/WIP.md` y `CODEBASE_STATE.md` para localizar el trabajo en curso y los directorios.
  - Ha comprobado en el código las claves, rutas, almacenes y servicios para evitar nombres duplicados. Si hay discrepancias, prevalece el código.
  - Ha consultado las decisiones de arquitectura y dependencias de `docs/DECISION_LOG.md` y ha señalado los conflictos antes de cambiar de rumbo.
  - Ha leído los archivos que va a modificar (`§3.1.3`).
  - Solo modifica los archivos aprobados dentro del alcance acordado (`§3.1.1`). Durante el desarrollo deja intactos `CODEBASE_STATE.md`, `CHANGELOG`, `docs/*` y `AGENTS.md` (`§3.2.1`).
- **Subagentes (`§0.1.8`).** Se permiten, aunque conviene evitar los que heredan la conversación. Si el trabajo los requiere y el usuario no los ha pedido, hay que solicitar permiso antes de crearlos.

### 4.2 Límites durante el desarrollo

- **Alcance (`§1.1.1`, `§3.1`).** No modifiques ni refactorices código ajeno a la tarea por iniciativa propia. Las consultas de investigación o explicación no autorizan cambios.
- **Dependencias y configuración (`§1.1.4`, `§3.1.4`, `§3.4.2`).** Enumera los paquetes, espera la confirmación y documenta el motivo en `docs/DECISION_LOG.md`. Evita leer configuraciones reales como `.env`, `.yaml` o `.yml`. Solo se permiten `*.example`, `package.json` y la configuración del framework.
- **Registros (`§1.1.3`, `§3.3.5`).** Al sincronizar la documentación, mueve al final de la tabla las rutas, almacenes o servicios retirados y táchalos. No cambies sin aviso los nombres exportados ni las rutas de API.

### 4.3 Actualización de documentos y commits con CCC / 3C

Durante el desarrollo se aplazan las ediciones de la documentación. Al terminar, el agente propone ejecutar `CCC` / `3C`. El usuario también puede pedirlo con `"sync the docs"`, `"prep for commit"` o `"fill in the changelog"`. El orden es fijo:

1. **Historial de cambios.** Actualiza `CHANGELOG` según Keep a Changelog 1.1.0. Carga primero `ccc-changelog` / `changelog-principle` y sigue su lista. Omite este paso si solo cambió la documentación o la refactorización no afecta al usuario.
2. **Estado del código.** Actualiza `CODEBASE_STATE.md`, `docs/DECISION_LOG.md` y `docs/WIP.md` solo si cambiaron los directorios, los módulos, las API públicas o las decisiones de arquitectura.
3. **Commit.** Sigue Conventional Commits 1.0.0 en inglés, en imperativo, con minúscula inicial y sin punto final. Separa los cambios por objetivo y **haz commits distintos para código y documentación**, primero el código y después `docs:`. Usa rutas explícitas con `git add`. No uses `git add .`, `git add -A` ni `Co-authored-by:`. Confirma los mensajes en bloque mediante la herramienta de preguntas antes del commit.

### 4.4 Habilidades y diagramas

- **Habilidades (`§0.5`).** Edita únicamente el original `.agents/skills/<name>/SKILL.md` y carga las habilidades mediante el mecanismo nativo del agente. No leas `SKILL.md` directamente con herramientas de archivos ni edites las copias desplegadas. [docs/extras/SKILLS_RECOMMENDED.md](../extras/SKILLS_RECOMMENDED.md) incluye `ccc`, `ccc-commit`, `ccc-changelog`, `ccc-codebase`, `changelog-principle`, `humanizer`, `humanizer-zh` y `qu-ai-wei`.
- **Diagramas (`§0.4`).** Usa Mermaid para diagramas de flujo, arquitectura y secuencia. Reserva ASCII para árboles de directorios. Guarda los demás gráficos en archivos SVG independientes y enlázalos desde la documentación.

---

## 5. Normas de código por tecnología

### 5.1 Normas por lenguaje

En `code-standards/` hay fragmentos independientes por lenguaje o framework para [configurar AGENTS.md](#31-configurar-agentsmd).

| Tecnología | Archivo | Estado | Contenido |
| --- | --- | --- | --- |
| TypeScript | [code-standards/typescript.md](../../code-standards/typescript.md) | Disponible | Prohíbe `var` y `any`. Props/Emits tipados, funciones con una responsabilidad, líneas en blanco entre etapas, comentarios de documentación, referencias a normas, `LiteralUnion<T>` e iteración sobre arreglos y objetos y con `for`. |
| Java | [code-standards/java.md](../../code-standards/java.md) | Disponible | Preferencia por `final`, tipos públicos explícitos, tratamiento de nulos con `Optional`, métodos con una responsabilidad, separación de etapas con líneas en blanco, Javadoc, referencias a normas, Stream, `entrySet()`, `for`, límites y nombres de paquetes. |
| Spring Boot | [code-standards/spring-boot.md](../../code-standards/spring-boot.md) | Disponible | Capas `Controller → Manager → Service → DAO`, formato común de respuesta, parámetros con `@RequestParam` y `@RequestBody`, distinción Entity/DTO, versiones de API, verificación del servidor y lectura de configuración. |
| Vue 3 | [code-standards/vue3.md](../../code-standards/vue3.md) | Pendiente | El archivo existe, faltan las normas. |

1. Elige el archivo adecuado e integra sus reglas en `§1` (generales) o `§2` (específicas) de `AGENTS.md`, o sustituye allí las reglas anteriores.
2. Para otro lenguaje, crea un archivo en `code-standards/` con nombre en `kebab-case`, como `python.md` o `go.md`.

### 5.2 Plantillas por tecnología

Las plantillas de [templates/](../../templates/) son genéricas. Estos son los conjuntos previstos:

| Tecnología | Ubicación | Estado | Detalles |
| --- | --- | --- | --- |
| Genérica | [templates/](../../templates/) | Disponible | `AGENTS.md.example`, `CODEBASE_STATE.md.example`, `CHANGELOG.example` |
| Vue 3 | `templates/vue3/` | Prevista | Vue 3 + TypeScript + Vite + Pinia |
| React | `templates/react/` | Prevista | Por definir |
| Svelte | `templates/svelte/` | Prevista | Por definir |
| Node.js | `templates/nodejs/` | Prevista | Por definir |

Mientras tanto, copia las plantillas genéricas con el [script de instalación](#21-script-de-instalación) y añade las normas de `code-standards/`.

---

## 6. Integración con herramientas

`AGENTS.md` sigue el formato abierto [AGENTS.md](https://agents.md/). La mayoría de los clientes lo leen directamente con la configuración general. Algunos necesitan ajustes adicionales.

### 6.1 Configuración general

Coloca `AGENTS.md` en la raíz del repositorio. En un monorepo, puedes añadir uno por paquete. Prevalece el más cercano al archivo que se edita.

### 6.2 Claude Code

Las versiones recientes de Claude Code leen `AGENTS.md` si el proyecto no tiene `CLAUDE.md`. Las antiguas solo leen `CLAUDE.md`. Crea `.claude/CLAUDE.md` con una sola línea:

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

### 6.5 Clientes compatibles con hooks de herramientas

En Antigravity, Claude Code y Cursor, el [instalador del apartado 2.2](#22-activar-los-hooks-de-git-y-del-agente) crea la configuración de hooks o la combina con la existente.

---

## 7. Cómo contribuir

Aceptamos incidencias y pull requests.

### 7.1 Áreas de colaboración

- Amplía las normas existentes o añade lenguajes.
- Crea plantillas para combinaciones concretas de tecnologías.
- Mejora las plantillas generales, la lista de habilidades y las traducciones.
- Mejora la compatibilidad entre plataformas, las validaciones y las pruebas del instalador, los hooks de Git y los del agente.

### 7.2 Requisitos del repositorio y los commits

- **Dependencias.** En `script/git/` y `script/agent/` usa solo módulos ESM integrados de Node.js >= 18 donde corresponda, sin paquetes externos de npm o Python. Conserva LF y el tratamiento preventivo de `\r` en los scripts de shell. Para nuevas instalaciones proporciona, si es posible, versiones para `sh` y PowerShell.
- **Plantillas.** Mantén las reglas comunes sincronizadas entre el proyecto y las plantillas genéricas, sin vincularlas a una tecnología concreta.
- **Idioma y nombres.** Redacta `AGENTS.md` y las plantillas en inglés. Usa `UPPER_SNAKE_CASE` para archivos de protocolo en la raíz y `kebab-case` para normas y scripts.
- **Commits.** Usa Conventional Commits 1.0.0 en inglés, sin punto final ni `Co-authored-by:`. Separa el código y los scripts de las actualizaciones de `AGENTS.md`, `CODEBASE_STATE.md`, `CHANGELOG` y `docs/*`.
- **Verificación local.** Antes del commit, activa los hooks con `sh script/install-hooks.sh` o `./script/install-hooks.ps1`. Si modificas `script/agent/`, ejecuta `node --test script/agent/guard.test.mjs`.

---

## 8. Preguntas frecuentes

### 8.1 ¿Debo completar todas las secciones de AGENTS.md?

No. Conserva las reglas generales y completa los campos `TODO` de `§2` según tu proyecto. Puedes eliminar los módulos opcionales que no uses.

### 8.2 ¿Basta con AGENTS.md para impedir la lectura de .env o el envío de archivos sensibles en un commit?

Por sí solas, las instrucciones al modelo no garantizan el bloqueo. Activa también los [hooks del apartado 2.2](#22-activar-los-hooks-de-git-y-del-agente) para restringir la lectura de configuraciones sensibles, instalaciones sin confirmar, el uso indiscriminado de `git add` y la inclusión accidental de `.env` en commits.

### 8.3 ¿Por qué se exige inglés en AGENTS.md y en los mensajes de commit?

El inglés puede expresar el mismo contenido con menos tokens que el chino y reducir las diferencias de interpretación entre modelos y herramientas. También cumple las comprobaciones de `script/git/commit-msg`. Si tu proyecto necesita reglas o commits en chino, adapta `AGENTS.md` y los hooks correspondientes.

### 8.4 ¿Son obligatorias las habilidades de docs/extras/SKILLS_RECOMMENDED.md?

No. El agente sigue las reglas de `AGENTS.md` aunque no instales esas habilidades opcionales. Para comprobar todos los formatos de commits y del historial de cambios con `CCC` / `3C`, se recomienda instalar el conjunto `ccc` y `changelog-principle`.

---

## 9. Agradecimientos

La plantilla utiliza el formato abierto [AGENTS.md](https://agents.md/). Los mensajes de commit siguen [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/) y el historial de cambios sigue [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/).

---

## 10. Licencia

[MIT + NO CLAUDE License (MITNC-1.0)](../../LICENSE)
