#!/usr/bin/env sh
# Copy the template files into a target project directory (macOS / Linux / Git Bash).
# Reads the file list (setup-files), strips the ".example" suffix, and drops the
# leading "templates/" segment so templates/ mirrors the real project layout.
# PERSONA.md is in the file list too, but is only copied with --persona.
# Existing files are skipped unless --force is given.
#
# Usage:
#   sh script/setup.sh                                  # interactive
#   sh script/setup.sh --target <dir> [--persona] [--force]   # one command

set -eu

FILE_LIST="setup-files"
PERSONA_FILE="PERSONA.md"
TEMPLATE_DIR="templates"
TEMPLATE_SUFFIX=".example"

TARGET=""
PERSONA=""
FORCE=0

while [ "$#" -gt 0 ]; do
  case "$1" in
    --target)
      TARGET="${2:-}"
      if [ -z "$TARGET" ]; then
        echo "Error: --target requires a directory" >&2
        exit 2
      fi
      shift 2
      ;;
    --persona)
      PERSONA=1
      shift
      ;;
    --force)
      FORCE=1
      shift
      ;;
    -h|--help)
      echo "Usage: sh script/setup.sh [--target <dir>] [--persona] [--force]"
      echo "  --target   project directory to copy into (omit to be prompted)"
      echo "  --persona  also copy $PERSONA_FILE (skipped otherwise)"
      echo "  --force    overwrite files that already exist"
      exit 0
      ;;
    *)
      echo "Error: unknown option: $1" >&2
      exit 2
      ;;
  esac
done

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
REPO_ROOT="$(dirname "$SCRIPT_DIR")"

# Prompt for any value that was not given as a flag.
if [ -z "$TARGET" ]; then
  if [ ! -t 0 ]; then
    echo "Error: --target is required when input is not a terminal" >&2
    exit 2
  fi
  printf 'Target project directory: '
  read -r TARGET
  if [ -z "$TARGET" ]; then
    echo "Error: target directory is empty" >&2
    exit 2
  fi
  if [ -z "$PERSONA" ]; then
    printf 'Enable persona (copy %s)? [y/N] ' "$PERSONA_FILE"
    read -r ANSWER
    case "$ANSWER" in
      y|Y|yes|YES) PERSONA=1 ;;
      *) PERSONA=0 ;;
    esac
  fi
fi

mkdir -p "$TARGET"
TARGET="$(cd "$TARGET" && pwd)"

if [ "$TARGET" = "$REPO_ROOT" ]; then
  echo "Error: target must not be this repository." >&2
  exit 1
fi

cd "$REPO_ROOT"

if [ ! -f "$FILE_LIST" ]; then
  echo "Error: $FILE_LIST not found." >&2
  exit 1
fi

# Print the destination path (relative to the target) for a source path.
dest_path() {
  dest="${1#"$TEMPLATE_DIR"/}"
  printf '%s' "${dest%"$TEMPLATE_SUFFIX"}"
}

# Expand every entry of the file list into one file path per line.
collect_sources() {
  while IFS= read -r line || [ -n "$line" ]; do
    line="$(printf '%s' "$line" | tr -d '\r' | sed 's/^[[:space:]]*//;s/[[:space:]]*$//')"
    case "$line" in
      ''|'#'*) continue ;;
    esac
    pattern="${line#/}"
    # shellcheck disable=SC2086 # the entry is an intentional glob pattern
    for src in $pattern; do
      if [ -d "$src" ]; then
        find "$src" -type f
      elif [ -f "$src" ]; then
        printf '%s\n' "$src"
      fi
    done
  done < "$FILE_LIST"
}

CREATED=0
SKIPPED=0

# Copy one source file into the target, honoring --force.
copy_file() {
  rel="$(dest_path "$1")"
  dest="$TARGET/$rel"

  # The persona file is listed in the file list but only copied when enabled.
  if [ "$rel" = "$PERSONA_FILE" ] && [ "$PERSONA" != "1" ]; then
    return
  fi

  if [ -e "$dest" ] && [ "$FORCE" -ne 1 ]; then
    echo "skip     $rel (already exists, use --force to overwrite)"
    SKIPPED=$((SKIPPED + 1))
    return
  fi

  mkdir -p "$(dirname "$dest")"
  cp "$1" "$dest"
  echo "created  $rel"
  CREATED=$((CREATED + 1))
}

SOURCES="$(collect_sources | sort -u)"


while IFS= read -r source; do
  if [ -z "$source" ]; then
    continue
  fi
  copy_file "$source"
done <<EOF
$SOURCES
EOF

echo "Done: $CREATED created, $SKIPPED skipped -> $TARGET"
