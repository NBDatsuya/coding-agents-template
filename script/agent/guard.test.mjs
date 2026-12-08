import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { evaluateToolCall, isRestrictedConfigPath, normalizePayload } from "./guard.mjs";
import { installAgentHooks, parseArgs } from "./install.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const GUARD_PATH = path.join(__dirname, "guard.mjs");

test("isRestrictedConfigPath blocks real config files and allows samples/code", () => {
  assert.equal(isRestrictedConfigPath(".env"), true);
  assert.equal(isRestrictedConfigPath("config/.env.production"), true);
  assert.equal(isRestrictedConfigPath("docker-compose.yml"), true);
  assert.equal(isRestrictedConfigPath("ccc.toml"), true);
  assert.equal(isRestrictedConfigPath("tsconfig.json"), true);
  assert.equal(isRestrictedConfigPath("app.config.yaml"), true);

  assert.equal(isRestrictedConfigPath(".env.example"), false);
  assert.equal(isRestrictedConfigPath("ccc.example.toml"), false);
  assert.equal(isRestrictedConfigPath("settings.sample.json"), false);
  assert.equal(isRestrictedConfigPath("package.json"), false);
  assert.equal(isRestrictedConfigPath("shared/config.mjs"), false);
  assert.equal(isRestrictedConfigPath("AGENTS.md"), false);
  assert.equal(isRestrictedConfigPath("src/main.ts"), false);
});

test("evaluateToolCall blocks restricted reads, auto-installs, and blanket git add", () => {
  const readEnv = evaluateToolCall(
    normalizePayload({ toolCall: { name: "read_file", args: { Path: ".env" } } }),
  );
  assert.equal(readEnv.decision, "deny");

  const readSample = evaluateToolCall(
    normalizePayload({ tool_name: "Read", tool_input: { file_path: "ccc.example.toml" } }),
  );
  assert.equal(readSample.decision, "allow");

  const npmInstall = evaluateToolCall(
    normalizePayload({ toolCall: { name: "run_command", args: { CommandLine: "npm install lodash" } } }),
  );
  assert.equal(npmInstall.decision, "deny");

  const blanketAdd = evaluateToolCall(
    normalizePayload({ tool_name: "Bash", tool_input: { command: "git add -A" } }),
  );
  assert.equal(blanketAdd.decision, "deny");

  const explicitAdd = evaluateToolCall(
    normalizePayload({ tool_name: "Bash", tool_input: { command: "git add src/index.ts" } }),
  );
  assert.equal(explicitAdd.decision, "allow");

  const shellReadEnv = evaluateToolCall(
    normalizePayload({ toolCall: { name: "run_command", args: { CommandLine: "node -e \"fs.readFileSync('.env')\"" } } }),
  );
  assert.equal(shellReadEnv.decision, "deny");
});

test("CLI protocol works for antigravity, claude, and cursor", () => {
  const agyDeny = spawnSync(process.execPath, [GUARD_PATH, "--client", "antigravity"], {
    input: JSON.stringify({ toolCall: { name: "read_file", args: { Path: ".env" } } }),
    encoding: "utf8",
  });
  assert.equal(agyDeny.status, 0);
  const agyOut = JSON.parse(agyDeny.stdout);
  assert.equal(agyOut.decision, "deny");

  const claudeDeny = spawnSync(process.execPath, [GUARD_PATH, "--client", "claude"], {
    input: JSON.stringify({ tool_name: "Bash", tool_input: { command: "pnpm add zod" } }),
    encoding: "utf8",
  });
  assert.equal(claudeDeny.status, 2);
  assert.match(claudeDeny.stderr, /auto-installing packages/);

  const cursorAllow = spawnSync(process.execPath, [GUARD_PATH, "--client", "cursor"], {
    input: JSON.stringify({ tool_name: "Bash", tool_input: { command: "git status" } }),
    encoding: "utf8",
  });
  assert.equal(cursorAllow.status, 0);
});

test("installAgentHooks generates and idempotently merges configs in temp dir", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "agent-hooks-test-"));
  try {
    fs.mkdirSync(path.join(tmpDir, ".claude"), { recursive: true });
    fs.writeFileSync(
      path.join(tmpDir, ".claude", "settings.json"),
      JSON.stringify({ permissions: { allow: ["Bash(git status)"] } }, null, 2),
      "utf8",
    );

    const opts = parseArgs(["--agent", "all", "--dir", tmpDir]);
    const written = installAgentHooks(opts);
    assert.equal(written.length, 3);

    // Run a second time to verify idempotency
    installAgentHooks(opts);

    const claudeCfg = JSON.parse(fs.readFileSync(path.join(tmpDir, ".claude", "settings.json"), "utf8"));
    assert.deepEqual(claudeCfg.permissions, { allow: ["Bash(git status)"] });
    assert.equal(claudeCfg.hooks.PreToolUse.length, 1);
    assert.equal(claudeCfg.hooks.PostToolUse.length, 1);

    const agyCfg = JSON.parse(fs.readFileSync(path.join(tmpDir, ".agents", "hooks.json"), "utf8"));
    assert.equal(agyCfg["template-guard"].PreToolUse[0].hooks[0].command.includes("../script/agent/guard.mjs"), true);

    const cursorCfg = JSON.parse(fs.readFileSync(path.join(tmpDir, ".cursor", "hooks.json"), "utf8"));
    assert.equal(cursorCfg.version, 1);
    assert.equal(cursorCfg.hooks.preToolUse.length, 1);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
