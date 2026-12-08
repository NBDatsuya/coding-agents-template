#!/usr/bin/env node
/**
 * Cross-client PostToolUse lint hook for coding agents.
 *
 * Runs a fast single-file ESLint check when available in `./node_modules/.bin/eslint`
 * after a source file is edited or written, returning diagnostics cleanly to the agent.
 */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const SOURCE_LINT_EXTS = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".vue", ".svelte"]);
const EDIT_TOOL_NAMES = new Set([
  "edit_file",
  "write_file",
  "write_to_file",
  "replace_file_content",
  "multi_replace_file_content",
  "edit",
  "multiedit",
  "write",
]);

/**
 * Parse CLI arguments for client mode.
 * @param {string[]} argv
 * @returns {{ client: "antigravity" | "claude" | "cursor" }}
 */
function parseArgs(argv) {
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
 * Resolve edited target file and workspace cwd from client payload.
 * @param {Record<string, unknown>} payload
 * @returns {{ toolName: string, filePath: string, projectDir: string }}
 */
function extractTarget(payload) {
  const projectDir =
    typeof payload.cwd === "string" && payload.cwd
      ? payload.cwd
      : Array.isArray(payload.workspacePaths) && typeof payload.workspacePaths[0] === "string"
        ? payload.workspacePaths[0]
        : process.cwd();

  let toolName = "";
  let args = {};

  if (payload && typeof payload.toolCall === "object" && payload.toolCall !== null) {
    const tc = /** @type {Record<string, unknown>} */ (payload.toolCall);
    toolName = String(tc.name || "").toLowerCase();
    args = (typeof tc.args === "object" && tc.args !== null)
      ? /** @type {Record<string, unknown>} */ (tc.args)
      : {};
  } else {
    toolName = String(payload?.tool_name || "").toLowerCase();
    args = (typeof payload?.tool_input === "object" && payload?.tool_input !== null)
      ? /** @type {Record<string, unknown>} */ (payload.tool_input)
      : {};
  }

  const filePath = String(args.Path ?? args.path ?? args.file_path ?? args.filePath ?? args.TargetFile ?? "");
  return { toolName, filePath, projectDir };
}

async function main() {
  const { client } = parseArgs(process.argv.slice(2));

  let raw = "";
  for await (const chunk of process.stdin) {
    raw += chunk;
  }

  if (!raw.trim()) {
    if (client === "antigravity") process.stdout.write("{}\n");
    process.exit(0);
  }

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    if (client === "antigravity") process.stdout.write("{}\n");
    process.exit(0);
  }

  const { toolName, filePath, projectDir } = extractTarget(payload);
  if (!EDIT_TOOL_NAMES.has(toolName) || !filePath) {
    if (client === "antigravity") process.stdout.write("{}\n");
    process.exit(0);
  }

  const ext = path.extname(filePath).toLowerCase();
  if (!SOURCE_LINT_EXTS.has(ext)) {
    if (client === "antigravity") process.stdout.write("{}\n");
    process.exit(0);
  }

  const binName = process.platform === "win32" ? "eslint.cmd" : "eslint";
  const eslintBin = path.join(projectDir, "node_modules", ".bin", binName);
  if (!fs.existsSync(eslintBin)) {
    if (client === "antigravity") process.stdout.write("{}\n");
    process.exit(0);
  }

  const absFile = path.isAbsolute(filePath) ? filePath : path.resolve(projectDir, filePath);
  const run = spawnSync(eslintBin, ["--quiet", absFile], {
    cwd: projectDir,
    encoding: "utf8",
    timeout: 8000,
    shell: process.platform === "win32",
  });

  if (run.status !== 0) {
    const output = [run.stdout, run.stderr].filter(Boolean).join("\n").trim();
    if (client === "antigravity") {
      process.stdout.write(
        JSON.stringify({
          overwriteResult: `File updated (${filePath}), ESLint reported issues:\n${output}`,
        }) + "\n",
      );
      process.exit(0);
    }
    process.stderr.write(`ESLint diagnostics for ${filePath}:\n${output}\n`);
    process.exit(0);
  }

  if (client === "antigravity") process.stdout.write("{}\n");
  process.exit(0);
}

main();
