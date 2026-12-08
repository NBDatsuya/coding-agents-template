#!/usr/bin/env sh
# One-click Git hooks & Agent runtime hooks setup script (macOS / Linux / Git Bash).
# Usage:
#   sh script/install-hooks.sh [--agent <antigravity|claude|cursor|all>]

set -eu

AGENT_TARGET=""
while [ "$#" -gt 0 ]; do
  case "$1" in
    --agent)
      AGENT_TARGET="${2:-}"
      if [ -z "$AGENT_TARGET" ]; then
        echo "Error: --agent requires a value (antigravity|claude|cursor|all)" >&2
        exit 2
      fi
      shift 2
      ;;
    -h|--help)
      echo "Usage: sh script/install-hooks.sh [--agent <antigravity|claude|cursor|all>]"
      exit 0
      ;;
    *)
      echo "Error: unknown option: $1" >&2
      exit 2
      ;;
  esac
done

REPO_ROOT="$(git rev-parse --show-toplevel 2>/dev/null || true)"
if [ -z "$REPO_ROOT" ]; then
  echo "Error: not inside a Git repository. Run 'git init' first." >&2
  exit 1
fi

cd "$REPO_ROOT"

if [ ! -d "script/git" ]; then
  echo "Error: script/git directory not found." >&2
  exit 1
fi

chmod +x script/git/pre-commit script/git/commit-msg
git config core.hooksPath script/git

echo "Git hooks enabled: core.hooksPath -> script/git"
echo "Active Git hooks: pre-commit, commit-msg"

if [ -n "$AGENT_TARGET" ]; then
  if ! command -v node >/dev/null 2>&1; then
    echo "Error: Node.js (>= 18) is required to configure agent runtime hooks." >&2
    exit 1
  fi
  node script/agent/install.mjs --agent "$AGENT_TARGET" --dir "$REPO_ROOT"
fi
