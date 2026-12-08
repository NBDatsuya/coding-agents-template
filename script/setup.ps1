# Copy the template files into a target project directory (Windows PowerShell).
# Reads the file list (setup-files), strips the ".example" suffix, and drops the
# leading "templates/" segment so templates/ mirrors the real project layout.
# PERSONA.md is in the file list too, but is only copied with -Persona.
# Existing files are skipped unless -Force is given.
#
# Usage:
#   ./script/setup.ps1                                    # interactive
#   ./script/setup.ps1 -Target <dir> [-Persona] [-Force]  # one command

param(
    [string]$Target = "",
    [switch]$Persona,
    [switch]$Force
)

$ErrorActionPreference = "Stop"

$FileListName = "setup-files"
$PersonaFile = "PERSONA.md"
$TemplateDirPattern = "^templates/"
$TemplateSuffixPattern = "\.example$"

$repoRoot = (Split-Path -Parent $PSScriptRoot).TrimEnd('\', '/')

# Prompt for any value that was not given as a parameter.
if (-not $Target) {
    if ([Console]::IsInputRedirected) {
        Write-Error "-Target is required when input is not a terminal."
        exit 2
    }
    $Target = Read-Host "Target project directory"
    if (-not $Target) {
        Write-Error "Target directory is empty."
        exit 2
    }
    if (-not $PSBoundParameters.ContainsKey("Persona")) {
        $answer = Read-Host "Enable persona (copy $PersonaFile)? [y/N]"
        $Persona = [switch]($answer -match '^(y|yes)$')
    }
}

New-Item -ItemType Directory -Path $Target -Force | Out-Null
$targetRoot = (Resolve-Path -LiteralPath $Target).Path.TrimEnd('\', '/')

if ($targetRoot -eq $repoRoot) {
    Write-Error "Target must not be this repository."
    exit 1
}

$fileListPath = Join-Path $repoRoot $FileListName
if (-not (Test-Path -LiteralPath $fileListPath)) {
    Write-Error "$FileListName not found."
    exit 1
}

<#
.SYNOPSIS
Expands every entry of the file list into file objects; directories are walked recursively.
#>
function Get-SourceFiles {
    foreach ($line in Get-Content -LiteralPath $fileListPath) {
        $entry = $line.Trim()
        if (-not $entry -or $entry.StartsWith("#")) { continue }

        $pattern = Join-Path $repoRoot $entry.TrimStart('/', '\')
        foreach ($item in Get-ChildItem -Path $pattern -Force -ErrorAction SilentlyContinue) {
            if ($item.PSIsContainer) {
                Get-ChildItem -LiteralPath $item.FullName -Recurse -File -Force
            }
            else {
                $item
            }
        }
    }
}

<#
.SYNOPSIS
Returns the destination path (relative to the target) for a source file.
#>
function Get-DestPath([string]$FullName) {
    $relative = $FullName.Substring($repoRoot.Length).TrimStart('\', '/') -replace '\\', '/'
    return ($relative -replace $TemplateDirPattern, "") -replace $TemplateSuffixPattern, ""
}

$created = 0
$skipped = 0

foreach ($file in (Get-SourceFiles | Sort-Object FullName -Unique)) {
    $rel = Get-DestPath $file.FullName
    $dest = Join-Path $targetRoot $rel

    # The persona file is listed in the file list but only copied when enabled.
    if ($rel -eq $PersonaFile -and -not $Persona) { continue }

    if ((Test-Path -LiteralPath $dest) -and -not $Force) {
        Write-Host "skip     $rel (already exists, use -Force to overwrite)"
        $skipped++
        continue
    }

    New-Item -ItemType Directory -Path (Split-Path -Parent $dest) -Force | Out-Null
    Copy-Item -LiteralPath $file.FullName -Destination $dest -Force
    Write-Host "created  $rel"
    $created++
}

Write-Host "Done: $created created, $skipped skipped -> $targetRoot"
