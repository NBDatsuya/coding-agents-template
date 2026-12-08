# One-click Git hooks & Agent runtime hooks setup script (Windows PowerShell).
# Usage:
#   ./script/install-hooks.ps1 [-Agent <antigravity|claude|cursor|all>]

param(
    [string]$Agent = ""
)

$ErrorActionPreference = "Stop"

$repoRoot = git rev-parse --show-toplevel 2>$null
if (-not $repoRoot) {
    Write-Error "Not inside a Git repository. Run 'git init' first."
    exit 1
}

Push-Location $repoRoot
try {
    if (-not (Test-Path "script/git")) {
        Write-Error "script/git directory not found."
        exit 1
    }

    git config core.hooksPath script/git
    git update-index --chmod=+x script/git/pre-commit 2>$null
    git update-index --chmod=+x script/git/commit-msg 2>$null

    Write-Host "Git hooks enabled: core.hooksPath -> script/git"
    Write-Host "Active Git hooks: pre-commit, commit-msg"

    if ($Agent) {
        if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
            Write-Error "Node.js (>= 18) is required to configure agent runtime hooks."
            exit 1
        }
        node script/agent/install.mjs --agent $Agent --dir $repoRoot
    }
}
finally {
    Pop-Location
}
