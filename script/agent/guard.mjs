#!/usr/bin/env node
/**
 * Cross-client PreToolUse guard for coding agents (Antigravity, Claude Code, Cursor).
 *
 * Enforces deterministic project safety rules before tool execution:
 * 1. Block reading real config files (.env*, .yml, .yaml, .toml, .ini, .conf, .json, *config*)
 *    while allowing *.example*, *.sample*, *.template*, and package.json.
 * 2. Block automatic package installation commands without explicit approval.
 * 3. Block blanket `git add .` / `git add -A` / `git add --all` and destructive commands.
 */

import path from "node:path";
import process from "node:process";

const CONFIG_EXTENSIONS = new Set([
  ".yml",
  ".yaml",
  ".toml",
  ".ini",
  ".properties",
  ".conf",
  ".json",
]);

const READ_TOOL_NAMES = new Set([
  "read_file",
  "view_file",
  "grep_search",
  "find_by_name",
  "list_dir",
  "read",
  "grep",
  "glob",
]);

const SHELL_TOOL_NAMES = new Set([
  "run_command",
  "bash",
  "shell",
]);

const SAMPLE_PATTERN = /\.(example|sample|template)(\.[^./\\]+)?$/i;
const ENV_FILE_PATTERN = /(^|[/\\])\.env(\.|$)/i;
const CONFIG_NAME_PATTERN = /(^|[/\\]).*config[^/\\]*$/i;
const SOURCE_CODE_EXT_PATTERN = /\.(ts|tsx|js|jsx|mjs|cjs|vue|svelte|py|go|rs|java|kt|cs|rb|php|sh|ps1)$/i;

const SHELL_FILE_READ_COMMANDS =
  /\b(cat|get-content|gc|type|head|tail|more|less|sed|awk|select-string|rg|grep|python|python3|node)\b/i;

const PACKAGE_INSTALL_PATTERNS = [
  /\bnpm\s+(install|i|add)\b/i,
  /\bpnpm\s+(add|install|i)\b/i,
  /\byarn\s+(add|install)\b/i,
  /\bbun\s+(add|install)\b/i,
  /\bpip3?\s+install\b/i,
  /\buv\s+(pip\s+install|add)\b/i,
  /\bpoetry\s+add\b/i,
  /\bcargo\s+add\b/i,
  /\bgo\s+get\b/i,
];

const BLANKET_GIT_ADD_PATTERN = /\bgit\s+add\s+(--all|-A|\.(?:\s|$)|\*)/i;
const DESTRUCTIVE_CMD_PATTERNS = [
  /\brm\s+-rf\s+[/\\](\s|$)/i,
  /\bgit\s+push\s+.*(--force|-f)\b/i,
];

/**
 * Parse CLI arguments for client mode.
 * @param {string[]} argv
 * @returns {{ client: "antigravity" | "claude" | "cursor" }}
 */
export function parseArgs(argv) {
  let client = "antigravity";

  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === "--client" && argv[i + 1]) {
      const val = argv[i + 1].toLowerCase();
      if (val === "antigravity" || val === "claude" || val === "cursor") {
        client = val;
      }
      i += 1;
    }
  }

  return { client };
}

/**
 * Normalize payloads from Antigravity, Claude Code, and Cursor into a uniform shape.
 * @param {Record<string, unknown>} payload
 * @returns {{ toolName: string, args: Record<string, unknown> }}
 */
export function normalizePayload(payload) {
  if (payload && typeof payload.toolCall === "object" && payload.toolCall !== null) {
    const tc = /** @type {Record<string, unknown>} */ (payload.toolCall);
    return {
      toolName: String(tc.name || "").toLowerCase(),
      args: (typeof tc.args === "object" && tc.args !== null)
        ? /** @type {Record<string, unknown>} */ (tc.args)
        : {},
    };
  }

  return {
    toolName: String(payload?.tool_name || "").toLowerCase(),
    args: (typeof payload?.tool_input === "object" && payload?.tool_input !== null)
      ? /** @type {Record<string, unknown>} */ (payload.tool_input)
      : {},
  };
}

/**
 * Check whether a file path is a restricted config file.
 * @param {string} targetPath
 * @returns {boolean}
 */
export function isRestrictedConfigPath(targetPath) {
  if (!targetPath) return false;
  const normalized = targetPath.trim().replace(/^["']|["']$/g, "");
  if (!normalized) return false;

  const baseName = path.basename(normalized);
  if (baseName.toLowerCase() === "package.json") return false;
  if (SAMPLE_PATTERN.test(baseName)) return false;

  if (ENV_FILE_PATTERN.test(normalized)) return true;

  const ext = path.extname(baseName).toLowerCase();
  if (CONFIG_EXTENSIONS.has(ext)) return true;

  if (CONFIG_NAME_PATTERN.test(baseName) && !SOURCE_CODE_EXT_PATTERN.test(baseName)) {
    return true;
  }

  return false;
}

/**
 * Extract candidate file paths from tool arguments.
 * @param {Record<string, unknown>} args
 * @returns {string[]}
 */
function extractPathsFromArgs(args) {
  const keys = [
    "Path",
    "path",
    "file_path",
    "filePath",
    "SearchPath",
    "SearchDirectory",
    "DirectoryPath",
    "TargetFile",
  ];
  const found = [];

  for (const key of keys) {
    const val = args[key];
    if (typeof val === "string" && val.trim()) {
      found.push(val);
    }
  }

  return found;
}

/**
 * Extract shell command text from tool arguments.
 * @param {Record<string, unknown>} args
 * @returns {string}
 */
function extractCommand(args) {
  const raw = args.CommandLine ?? args.command ?? args.cmd ?? "";
  return typeof raw === "string" ? raw : "";
}

/**
 * Evaluate a normalized tool call and return an allow/deny decision.
 * @param {{ toolName: string, args: Record<string, unknown> }} call
 * @returns {{ decision: "allow" | "deny", reason?: string }}
 */
export function evaluateToolCall({ toolName, args }) {
  if (READ_TOOL_NAMES.has(toolName)) {
    const paths = extractPathsFromArgs(args);
    for (const p of paths) {
      if (isRestrictedConfigPath(p)) {
        return {
          decision: "deny",
          reason: `Blocked by project policy: reading config file "${p}" is forbidden. Read *.example templates or source references instead.`,
        };
      }
    }
  }

  if (SHELL_TOOL_NAMES.has(toolName)) {
    const command = extractCommand(args);

    if (process.env.CCC_ALLOW_INSTALL !== "1") {
      for (const pattern of PACKAGE_INSTALL_PATTERNS) {
        if (pattern.test(command)) {
          return {
            decision: "deny",
            reason: "Blocked by project policy: auto-installing packages is forbidden without user confirmation. List required packages and ask first.",
          };
        }
      }
    }

    if (BLANKET_GIT_ADD_PATTERN.test(command)) {
      return {
        decision: "deny",
        reason: "Blocked by project policy: blanket `git add .` / `git add -A` is forbidden. Stage files by explicit path.",
      };
    }

    for (const pattern of DESTRUCTIVE_CMD_PATTERNS) {
      if (pattern.test(command)) {
        return {
          decision: "deny",
          reason: "Blocked by project safety policy: destructive command detected.",
        };
      }
    }

    if (SHELL_FILE_READ_COMMANDS.test(command)) {
      const candidates = new Set(command.split(/\s+/));
      for (const match of command.matchAll(/'([^']+)'/g)) {
        candidates.add(match[1]);
      }
      for (const match of command.matchAll(/"([^"]+)"/g)) {
        candidates.add(match[1]);
      }
      for (const token of candidates) {
        if (isRestrictedConfigPath(token)) {
          return {
            decision: "deny",
            reason: `Blocked by project policy: reading config file "${token}" via shell is forbidden.`,
          };
        }
      }
    }
  }

  return { decision: "allow" };
}

/**
 * Emit client-appropriate response and exit.
 * @param {"antigravity" | "claude" | "cursor"} client
 * @param {{ decision: "allow" | "deny", reason?: string }} result
 */
function respondAndExit(client, result) {
  if (client === "antigravity") {
    if (result.decision === "deny") {
      process.stdout.write(JSON.stringify({ decision: "deny", reason: result.reason }) + "\n");
    } else {
      process.stdout.write(JSON.stringify({ decision: "allow" }) + "\n");
    }
    process.exit(0);
  }

  if (result.decision === "deny") {
    process.stderr.write((result.reason || "Blocked by project guard.") + "\n");
    process.exit(2);
  }

  process.exit(0);
}

async function main() {
  const { client } = parseArgs(process.argv.slice(2));

  let raw = "";
  for await (const chunk of process.stdin) {
    raw += chunk;
  }

  if (!raw.trim()) {
    respondAndExit(client, { decision: "allow" });
    return;
  }

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    respondAndExit(client, { decision: "allow" });
    return;
  }

  const normalized = normalizePayload(payload);
  const result = evaluateToolCall(normalized);
  respondAndExit(client, result);
}

const isDirectRun =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));

if (isDirectRun) {
  main();
}
