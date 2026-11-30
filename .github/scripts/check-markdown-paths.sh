#!/usr/bin/env bash
set -euo pipefail

base=$(git merge-base "$1" "$2")
shopt -s nocasematch

git diff --no-ext-diff --no-renames --diff-filter=A --name-only -z "$base" "$2" -- |
  (
    rejected=0
    while IFS= read -r -d '' path; do
      case "$path" in
        *.md | *.markdown | *.mdx)
          printf 'New Markdown path: %q\n' "$path" >&2
          rejected=1
          ;;
      esac
    done
    exit "$rejected"
  )
