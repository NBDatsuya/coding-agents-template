#!/usr/bin/env node
/**
 * Installs or merges project-level runtime hook configurations for supported agents:
 *   - antigravity -> .agents/hooks.json
 *   - claude      -> .claude/settings.json
 *   - cursor      -> .cursor/hooks.json
 *
 * Usage:
 *   node script/agent/install.mjs --agent <antigravity|claude|cursor|all> [--dir <repoRoot>]
 */

import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const SUPPORTED_AGENTS = ["antigravity", "claude", "cursor"];

/**
 * Parse CLI arguments.
 * @param {string[]} argv
 * @returns {{ agents: string[], rootDir: string }}
 */
export function parseArgs(argv) {
  let agentArg = "";
  let rootDir = process.cwd();

  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === "--agent" && argv[i + 1]) {
      agentArg = argv[i + 1].toLowerCase();
      i += 1;
    } else if (argv[i] === "--dir" && argv[i + 1]) {
      rootDir = path.resolve(argv[i + 1]);
      i += 1;
    } else if (argv[i] === "-h" || argv[i] === "--help") {
      console.log("Usage: install.mjs --agent <antigravity|claude|cursor|all> [--dir <repoRoot>]");
      process.exit(0);
    }
  }

  if (!agentArg) {
    throw new Error("Missing required flag: --agent <antigravity|claude|cursor|all>");
  }

  const agents = agentArg === "all"
    ? [...SUPPORTED_AGENTS]
    : agentArg.split(",").map((s) => s.trim()).filter(Boolean);

  for (const agent of agents) {
    if (!SUPPORTED_AGENTS.includes(agent)) {
      throw new Error(`Unsupported agent "${agent}". Choose from: ${SUPPORTED_AGENTS.join(", ")}, all`);
    }
  }

  return { agents, rootDir };
}

/**
 * Read and parse an existing JSON file, or return fallback if absent.
 * @param {string} filePath
 * @param {Record<string, unknown>} fallback
 * @returns {Record<string, unknown>}
 */
function readJsonOrDefault(filePath, fallback) {
  if (!fs.existsSync(filePath)) return { ...fallback };
  const raw = fs.readFileSync(filePath, "utf8").trim();
  if (!raw) return { ...fallback };
  const parsed = JSON.parse(raw);
  return (parsed && typeof parsed === "object" && !Array.isArray(parsed)) ? parsed : { ...fallback };
}

/**
 * Write JSON formatted with 2-space indent and trailing newline.
 * @param {string} filePath
 * @param {Record<string, unknown>} data
 */
function writeJson(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + "\n", "utf8");
}

/**
 * Append a hook entry only if no entry executes the same command string.
 * @param {Array<Record<string, unknown>>} list
 * @param {Record<string, unknown>} entry
 * @param {string} markerCommand
 * @returns {Array<Record<string, unknown>>}
 */
function upsertHookEntry(list, entry, markerCommand) {
  const filtered = list.filter((item) => {
    if (typeof item?.command === "string" && item.command === markerCommand) return false;
    if (Array.isArray(item?.hooks) && item.hooks.some((h) => h?.command === markerCommand)) return false;
    return true;
  });
  filtered.push(entry);
  return filtered;
}

/**
 * Install Antigravity workspace hooks into .agents/hooks.json.
 * @param {string} rootDir
 * @returns {string}
 */
export function installAntigravity(rootDir) {
  const targetPath = path.join(rootDir, ".agents", "hooks.json");
  const existing = readJsonOrDefault(targetPath, {});

  // Working directory for .agents/hooks.json commands is .agents/
  existing["template-guard"] = {
    PreToolUse: [
      {
        matcher: "read_file|view_file|grep_search|find_by_name|list_dir|run_command",
        hooks: [
          {
            type: "command",
            command: "node ../script/agent/guard.mjs --client antigravity",
            timeout: 5,
          },
        ],
      },
    ],
    PostToolUse: [
      {
        matcher: "edit_file|write_file|write_to_file|replace_file_content|multi_replace_file_content",
        hooks: [
          {
            type: "command",
            command: "node ../script/agent/post-edit.mjs --client antigravity",
            timeout: 10,
          },
        ],
      },
    ],
  };

  writeJson(targetPath, existing);
  return targetPath;
}

/**
 * Install Claude Code project hooks into .claude/settings.json.
 * @param {string} rootDir
 * @returns {string}
 */
export function installClaude(rootDir) {
  const targetPath = path.join(rootDir, ".claude", "settings.json");
  const existing = readJsonOrDefault(targetPath, {});
  const hooks = (typeof existing.hooks === "object" && existing.hooks !== null)
    ? /** @type {Record<string, unknown>} */ (existing.hooks)
    : {};

  const preCmd = "node script/agent/guard.mjs --client claude";
  const postCmd = "node script/agent/post-edit.mjs --client claude";

  const preList = Array.isArray(hooks.PreToolUse) ? hooks.PreToolUse : [];
  const postList = Array.isArray(hooks.PostToolUse) ? hooks.PostToolUse : [];

  hooks.PreToolUse = upsertHookEntry(
    preList,
    { matcher: "Read|Grep|Glob|Bash", hooks: [{ type: "command", command: preCmd }] },
    preCmd,
  );
  hooks.PostToolUse = upsertHookEntry(
    postList,
    { matcher: "Edit|MultiEdit|Write", hooks: [{ type: "command", command: postCmd }] },
    postCmd,
  );

  existing.hooks = hooks;
  writeJson(targetPath, existing);
  return targetPath;
}

/**
 * Install Cursor project hooks into .cursor/hooks.json.
 * @param {string} rootDir
 * @returns {string}
 */
export function installCursor(rootDir) {
  const targetPath = path.join(rootDir, ".cursor", "hooks.json");
  const existing = readJsonOrDefault(targetPath, { version: 1 });
  if (typeof existing.version !== "number") existing.version = 1;

  const hooks = (typeof existing.hooks === "object" && existing.hooks !== null)
    ? /** @type {Record<string, unknown>} */ (existing.hooks)
    : {};

  const preCmd = "node script/agent/guard.mjs --client cursor";
  const postCmd = "node script/agent/post-edit.mjs --client cursor";

  const preList = Array.isArray(hooks.preToolUse) ? hooks.preToolUse : [];
  const postList = Array.isArray(hooks.postToolUse) ? hooks.postToolUse : [];

  hooks.preToolUse = upsertHookEntry(
    preList,
    { matcher: "Read|Grep|Glob|Bash|Shell", command: preCmd, failClosed: true, timeout: 5 },
    preCmd,
  );
  hooks.postToolUse = upsertHookEntry(
    postList,
    { matcher: "Edit|Write", command: postCmd, timeout: 10 },
    postCmd,
  );

  existing.hooks = hooks;
  writeJson(targetPath, existing);
  return targetPath;
}

/**
 * Install requested agent hooks and return written file paths.
 * @param {{ agents: string[], rootDir: string }} opts
 * @returns {string[]}
 */
export function installAgentHooks({ agents, rootDir }) {
  const installers = {
    antigravity: installAntigravity,
    claude: installClaude,
    cursor: installCursor,
  };
  return agents.map((agent) => installers[agent](rootDir));
}

const isDirectRun =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));

if (isDirectRun) {
  try {
    const opts = parseArgs(process.argv.slice(2));
    const files = installAgentHooks(opts);
    for (const file of files) {
      console.log(`Agent runtime hooks configured -> ${path.relative(opts.rootDir, file)}`);
    }
  } catch (err) {
    console.error(`Error: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }
}
